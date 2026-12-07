# Arquitetura

## Onde cada coisa mora

| Preciso… | Vai em | Nunca em |
| -------- | ------ | -------- |
| autenticar, autorizar, escolher template ou status | view / view da API | service |
| conferir o formato da entrada (tipo, tamanho, obrigatório) | form / serializer | só no service |
| conferir regra que depende do que está gravado ("nome já usado") | service | `clean_*` do form, `validate_*` do serializer |
| abrir transação | service (`@transaction.atomic`) | view |
| mandar e-mail, chamar webhook, enfileirar tarefa | `transaction.on_commit` dentro do service | `save()`, signals, views |
| ler dados para uma tela ou endpoint | selector que devolve queryset | view montando o próprio `filter()` |
| valor derivado de uma linha (`is_archived`) | `@property` do model | lógica no template |
| fluxo que envolve várias linhas ou models | service | método de model, `save()` sobrescrito, `save_model` do admin |

## Selectors

- O selector recebe primeiro quem age (`user` ou `tenant`) e devolve um `QuerySet`, para quem
  chama ainda poder usar `select_related`, fatiar ou paginar.
- Toda URL de objeto carrega por um selector: `get_object_or_404(projects_for(request.user), pk=pk)`.
  Um id alheio vira 404, não 403, e nada vaza.
- Nomeie pelo que devolvem: `projects_for(user)`, `open_invoices_for(tenant)`.

## Services

- Funções simples com argumentos só nomeados: `create_project(*, owner, name)`. Classe só se
  houver estado para guardar.
- Devolvem instâncias de model ou valores simples, e levantam subclasses de `DomainError` com
  um `code` estável (`project_name_taken`). As views HTML põem a mensagem no form; o handler
  do DRF transforma em `{"error": {"code", "message"}}` com o `status` da classe.
- Service nunca recebe `request`. Passe o que ele precisa (usuário, ip) de forma explícita.
- Comece com um `services.py` por app; quebre num pacote `services/` por subdomínio quando
  passar de algumas centenas de linhas. A regra (nada importado de views ou `api/`) não muda.

## Models

- Constraint é do banco: `UniqueConstraint` (com `Lower()` para ignorar maiúsculas),
  `CheckConstraint`, `on_delete` escolhido de propósito. O service confere antes para dar
  uma mensagem amigável; a constraint é a garantia sob concorrência.
- `TextChoices` para campos de status; `created_at`/`updated_at` em toda tabela.
- Nada de fluxo de negócio no `save()` nem signals para os seus próprios models: os dois
  escondem efeitos colaterais de quem lê. Signal serve para reagir a models de terceiros.
- Busque relacionados de propósito: `select_related`/`prefetch_related` no selector. O
  Django 6.1 trouxe `QuerySet.fetch_mode()`; `FETCH_PEERS` agrupa carregamentos tardios e
  `FETCH_RAISE` transforma um N+1 acidental em erro, útil nos testes.

## Tarefas

- `apps/<x>/tasks.py`, decoradas com `@task` de `django.tasks`. Os argumentos são ids e
  valores simples (são serializados); a tarefa carrega as linhas atualizadas ela mesma.
- Tarefa é idempotente: rodar duas vezes não pode emitir duas faturas. Guarde uma marca ou
  confira o estado antes.

## Apps

- Um app Django por parte delimitada do domínio (`accounts`, `billing`, `projects`), dentro
  de `apps/`. Um app chama outro pelos services ou selectors dele, nunca pelas views ou
  helpers privados.
- `apps/core` guarda só o que atravessa tudo (erros, health, classes base). Se ganhar um
  conceito de domínio, esse conceito quer um app próprio.

## Nomes

- URLs: com namespace (`app_name = "projects"`), nomes são verbos ou substantivos da tela
  (`projects:list`, `projects:archive`). Templates espelham os apps: `templates/projects/list.html`.
- Partials e componentes começam com `_`. Partials definidos dentro de uma página usam
  kebab-case (`project-section`).
