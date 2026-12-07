# Migração e refatoração

Toda migração aqui é incremental: a main continua publicável depois de cada passo, caminho
antigo e novo convivem até a linha do acompanhamento fechar. Copie
`templates/migration-tracker.md` antes de tudo.

## Linha de base

1. Versões (`python -m django --version`, `pip list` ou `uv pip list`), versão do Python.
2. Uma rodada de testes verde, por menor que seja. Sem testes: escreva testes de
   caracterização primeiro, para as telas e endpoints que você vai mexer: status, conteúdo
   principal, efeitos (linhas criadas, e-mails em `mail.outbox`). Eles fixam o comportamento
   de hoje, bugs incluídos.
3. A saída do `check --deploy` com ambiente de produção, guardada no acompanhamento.
4. Taxa de erro e endpoints mais lentos dos logs ou do APM, se existirem.

## Views e models gordos → services

Uma view por vez:

1. Teste de caracterização da view (caminhos GET e POST).
2. Extraia as leituras para um selector (`things_for(user)`); a view chama ele. Teste passa.
3. Extraia o caminho de escrita para um service com argumentos só nomeados; leve junto o
   `transaction.atomic` e os efeitos colaterais, com os efeitos dentro de `on_commit`.
   Levante `DomainError` em vez de devolver string de erro ou `HttpResponse`.
4. A view encolhe para: auth, form, chamada, render ou redirect. Teste passa; deploy.
5. Métodos de model que orquestram vários models ou mandam e-mail vão para services do mesmo
   jeito; o método antigo chama o service até os chamadores migrarem, depois sai.
6. Signals dos seus próprios models: troque por chamadas explícitas no service, um signal
   por PR.

## Settings bagunçados → um módulo guiado pelo ambiente

1. Liste todo setting que muda entre ambientes (compare os arquivos, procure `os.environ`).
2. Crie a variável de ambiente de cada um, com o valor de produção como default só quando
   for seguro (`DEBUG=False`), obrigatória nos outros casos.
3. Faça o `settings/prod.py` ler do ambiente; deploy. Depois junte `base/dev/prod` num módulo
   só, mantendo os nomes antigos como imports de uma linha até todo `DJANGO_SETTINGS_MODULE`
   (CI, Docker, PaaS, cron, IDE) ser trocado.
4. Rode o `check --deploy` com ambiente de produção depois de cada passo e compare com a
   linha de base.

## Atualizar o Django

- Uma versão de funcionalidades por vez no caminho suportado (por exemplo 4.2 LTS → 5.0 →
  5.1 → 5.2 LTS → 6.0 → 6.1). Antes de cada salto: rode os testes com `python -Wd` (ou
  `-W error::DeprecationWarning` no pytest para os avisos do Django) na versão atual e
  corrija toda descontinuação, depois suba.
- Leia nas notas de versão do alvo as seções "Backwards incompatible changes" e "Features
  removed". Confira antes se cada pacote de terceiro suporta o alvo.
- Destaques do 6.x: exige Python 3.12+; partials de template, CSP e Tasks nativos (6.0);
  `MAILERS` no lugar dos settings `EMAIL_*`, fetch modes nos campos de model (6.1).
- Rode `makemigrations` depois de cada salto: versões novas às vezes geram migrations para
  models que não mudaram (choices, defaults); faça commit delas separado.

## User model customizado, com o projeto já rodando

A troca contra a qual o Django avisa. Escolha o caminho mais barato que atende:

1. **Só precisa de campos a mais**: um model `Profile` com `OneToOneField(User)`. Sem troca.
2. **Precisa da troca** (login por e-mail, outra tabela): o caminho conhecido é
   - criar `accounts.User(AbstractUser)` com `Meta.db_table = "auth_user"` para adotar a
     tabela existente, depois `makemigrations accounts` e comparar o `sqlmigrate` com as
     tabelas reais (as tabelas de junção de groups e permissions têm nomes padrão
     diferentes: renomeie ou mapeie);
   - definir `AUTH_USER_MODEL = "accounts.User"`; trocar todo
     `from django.contrib.auth.models import User` por `get_user_model()` ou
     `settings.AUTH_USER_MODEL`;
   - em cada banco existente, registrar a migration nova como aplicada sem rodá-la
     (`migrate accounts --fake`), e atualizar o `django_content_type` para que a linha
     `auth.user` vire `accounts.user` (preserva permissões e o log do admin);
   - depois, mudar campos (e-mail único, tirar username) em passos normais de
     expandir/contrair.
   Ensaie numa cópia dos dados de produção; faça backup; planeje uma janela de manutenção.
   Não tente sem uma restauração que você já testou.

## Mudança de schema com o banco em uso

Expandir → migrar dados → contrair, em deploys separados (veja data-and-tasks.md).
Preenchimentos rodam em lotes a partir de um management command ou tarefa, com progresso
registrado e possibilidade de retomar.

## De templates para HTMX, ou de templates para uma API

- HTMX numa tela: envolva o fragmento num `{% partialdef %}`, ponha `hx-*` no form, desvie
  por `request.htmx` na view. O caminho sem JS continua funcionando.
- Expor uma API: views DRF sobre os services que você extraiu. Se os services ainda não
  existem, extraia antes; nunca monte a API chamando as views HTML.

## Pronto

Acompanhamento sem linha aberta; caminhos antigos apagados; testes de caracterização ainda
verdes; `check --deploy` não pior que a linha de base.
