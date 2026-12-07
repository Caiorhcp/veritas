# Dados e tarefas em segundo plano

## Postgres

- `DATABASE_URL` → `env.db()`; `CONN_MAX_AGE=60` com `CONN_HEALTH_CHECKS=True` para conexões
  persistentes com workers síncronos do gunicorn. O pool de conexões do psycopg no Django
  (`OPTIONS: {"pool": True}`) é a alternativa; não combina com `CONN_MAX_AGE`. Atrás de
  PgBouncer em modo transação, não use nenhum dos dois e defina
  `DISABLE_SERVER_SIDE_CURSORS=True`.
- Constraints no schema (`UniqueConstraint`, `CheckConstraint`, chaves estrangeiras).
  Índices para todo filtro que um selector aplica numa tabela grande (`Meta.indexes`).
- Dinheiro em `DecimalField`; tempo em UTC (`USE_TZ=True`); ids `BigAutoField`, ou `UUIDField`
  quando os ids aparecem para fora e não podem ser adivinháveis.

## Migrations

- Gere, leia (`sqlmigrate app 0007`), faça commit. A CI roda
  `makemigrations --check --dry-run`, então mudança de model sem migration quebra o build.
- Ordem do release: o `migrate` roda antes do código novo receber tráfego, então toda
  migration precisa ser compatível também com o código **anterior**:
  - adicione coluna aceitando nulo ou com default no banco (`db_default=`), preencha, e só
    torne obrigatória num release seguinte;
  - renomear = criar a nova, escrever nas duas, preencher, trocar as leituras, remover a
    antiga (quatro deploys);
  - remova uma coluna só depois de um release em que nenhum código a lê.
- Tabelas grandes: `AddIndexConcurrently` (de `django.contrib.postgres.operations`) numa
  migration com `atomic = False`; preenchimento de dados em lotes numa tarefa ou comando, não
  numa migration que trava a tabela.
- Faça squash só quando o tempo de inicialização incomodar; nunca edite uma migration que já
  rodou em produção.

## Tarefas em segundo plano

O Django 6.0 trouxe o framework de Tasks (`django.tasks`): `@task` define, `.enqueue()`
enfileira. O Django traz só o backend **imediato** (roda na hora, para dev e testes) e o
**dummy** (guarda, nunca roda). Produção precisa de um backend que persista e de um worker.
O starter usa o `django-tasks-db` (`django_tasks_db.DatabaseBackend`, worker
`manage.py db_worker`), então a fila é uma tabela no Postgres: nenhum broker para operar.

```python
@transaction.atomic
def register_user(*, email, password):
    user = User.objects.create_user(email=email, password=password)
    transaction.on_commit(lambda: send_welcome_email.enqueue(user_id=user.pk))
    return user
```

- Enfileire sempre em `on_commit`: uma tarefa enfileirada dentro de uma transação que sofre
  rollback rodaria contra linhas que não existem.
- Teste com `django_capture_on_commit_callbacks(execute=True)` e o backend imediato.
- Rode pelo menos um processo worker por fila; acompanhe o atraso. Apague resultados antigos
  com o comando `prune_db_task_results` do pacote, de forma agendada.

| Necessidade | Escolha |
| ----------- | ------- |
| e-mails, webhooks, miniaturas, alguns milhares de jobs por dia | Django Tasks + `django-tasks-db` |
| jobs periódicos (tipo cron) | cron da plataforma chamando um management command; ou agendamentos do Celery beat / Django-Q2 |
| alto volume, prioridades em muitas filas, chords e chains, Redis já em uso | Celery (+ `django-celery-beat`) |
| cron simples + fila no ORM, com tela no admin | Django-Q2 |

Escreva as tarefas sobre `django.tasks` mesmo se for trocar depois: as chamadas
(`task.enqueue()`) ficam; só o `TASKS["default"]["BACKEND"]` e o comando do worker mudam,
desde que exista um backend para a sua fila. O Celery tem decorator próprio, então migrar
para ele significa mexer em toda definição de tarefa.

## Upload e media

- `STORAGES["default"]` em storage compatível com S3 em produção (`django-storages`, extra
  `s3`): nenhum arquivo no disco do container, que some no próximo deploy.
- `file_overwrite=False`, bucket privado, `querystring_auth=True` (URLs assinadas) para
  arquivos de usuário; um bucket ou prefixo público separado para assets públicos.
- Valide tamanho e tipo no form ou serializer (confira o conteúdo, não só a extensão); gere
  os nomes no servidor (`upload_to` com uuid).
- Arquivos grandes vindos do navegador: POST pré-assinado direto para o bucket, depois um
  service registra a chave. Processe imagens numa tarefa.

## Busca

Comece pelo Postgres: `icontains` para tabelas pequenas, `django.contrib.postgres.search`
(`SearchVector`, `SearchRank`, `GinIndex` sobre um vetor armazenado) para texto completo,
`pg_trgm` para tolerar erro de digitação. Vá para um motor de busca quando ajuste de
relevância, facetas em escala ou busca entre entidades virarem produto. Registre como ADR.
