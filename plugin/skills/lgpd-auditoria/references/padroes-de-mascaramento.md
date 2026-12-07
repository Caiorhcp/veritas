# Padrões de mascaramento: log, erro, URL, exportação, backup, analytics

Parte da `veritas:lgpd-auditoria`, Fase 3. Sempre as duas camadas:

1. **Na chamada**: logue o identificador interno e o evento, não a pessoa
   (`pedido.pago user_id=812 pedido_id=5531`). Esta é a correção de verdade.
2. **No logger**: uma rede de mascaramento que pega o que escapar (campo novo,
   biblioteca que loga a requisição). É rede de segurança, nunca a única correção.

Todo mascaramento ganha teste: entra um valor fictício conhecido, o teste afirma
que ele não aparece na saída.

## Node: pino (Next.js, NestJS, Hono, Node puro)

```ts
// src/lib/logger.ts
import pino from "pino";

export const logger = pino({
  level: process.env.LOG_LEVEL ?? "info",
  redact: {
    paths: [
      "req.headers.authorization", "req.headers.cookie", 'res.headers["set-cookie"]',
      "*.password", "*.senha", "*.token", "*.cpf", "*.email", "*.telefone", "*.nascimento", "*.endereco",
      "body", "req.body", // corpo de requisição não entra em log
    ],
    censor: "[removido]",
  },
});
```

`*.campo` pega um nível de profundidade. Para objetos mais fundos, liste o caminho
ou logue um recorte: `logger.info({ userId: user.id, plano: user.plano }, "plano.alterado")`.

**NestJS** com `nestjs-pino`:

```ts
LoggerModule.forRoot({
  pinoHttp: {
    redact: ["req.headers.authorization", "req.headers.cookie", "req.body"],
    customProps: (req) => ({ userId: (req as any).user?.id }), // o id, não o usuário
  },
});
```

O `Logger` nativo do Nest não mascara nada: troque por `nestjs-pino` ou garanta
que só ids cheguem a ele. Interceptor que loga `request.body` ou a resposta é
vazamento frequente: logue rota, status e duração.

**Hono**: o `hono/logger` imprime método e path. Se o path pode carregar dado
pessoal (`/usuarios/por-email/...`), corrija a rota (valor no corpo de um POST),
não o logger.

**Next.js**: `console.*` em Server Component, Route Handler e Server Action vai
para o log da plataforma (e para qualquer integração de log ligada a ela). Passe
tudo pelo `logger` do projeto; procure `console.log(` em `src/app/**` na auditoria.

### Máscara para mensagens que precisam citar um contato

```ts
export const mascararEmail = (e: string) => e.replace(/^(.).*(@.*)$/, "$1***$2");
export const mascararCpf = (c: string) => c.replace(/\D/g, "").replace(/^\d{9}/, "***.***.***-");
```

Máscara é para mensagem de suporte; log carrega id.

### Teste (Vitest/Jest)

```ts
import { Writable } from "node:stream";
import pino from "pino";

it("não escreve CPF nem e-mail", () => {
  let saida = "";
  const destino = new Writable({ write(c, _e, cb) { saida += c; cb(); } });
  const log = pino({ redact: { paths: ["*.cpf", "*.email"], censor: "[removido]" } }, destino);
  log.info({ cliente: { cpf: "000.000.000-00", email: "ficticio@example.test" } }, "x");
  expect(saida).not.toContain("000.000.000-00");
  expect(saida).not.toContain("ficticio@example.test");
});
```

Melhor ainda: importe a configuração real do `logger` no teste, para ele quebrar
quando alguém tirar um caminho.

## Python: Django

```python
# core/logging.py
import logging, re

PADROES = [
    re.compile(r"\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b"),          # CPF
    re.compile(r"[\w.+-]+@[\w-]+(\.[\w-]+)+"),                 # e-mail
    re.compile(r"\(?\b\d{2}\)?\s?9?\d{4}-?\d{4}\b"),           # telefone BR
]

class MascararDadoPessoal(logging.Filter):
    def filter(self, record: logging.LogRecord) -> bool:
        mensagem = record.getMessage()
        for p in PADROES:
            mensagem = p.sub("[removido]", mensagem)
        record.msg, record.args = mensagem, ()
        return True
```

```python
# settings.py
LOGGING = {
    "version": 1,
    "filters": {"mascarar": {"()": "core.logging.MascararDadoPessoal"}},
    "handlers": {"console": {"class": "logging.StreamHandler", "filters": ["mascarar"]}},
    "root": {"handlers": ["console"], "level": "INFO"},
}
```

Confira também: `DEBUG = False` em produção (a página de debug despeja dados da
requisição e configurações), logger `django.db.backends` fora de `DEBUG` em
produção, e exception handler do DRF que devolve `request.data`.

Teste:

```python
def test_mascara_cpf(caplog):
    logger = logging.getLogger("t"); logger.addFilter(MascararDadoPessoal())
    with caplog.at_level(logging.INFO):
        logger.info("cliente %s", "000.000.000-00")
    assert "000.000.000-00" not in caplog.text
```

## Rastreadores de erro (Sentry e afins)

- Deixe `send_default_pii=False` (Python) / `sendDefaultPii: false` (JS) escrito
  explicitamente, para que uma mudança futura apareça na revisão.
- Limpe no `before_send` / `beforeSend`: tire `request.data`, cookies, cabeçalhos
  de autenticação, e deixe `user` só com `{ id }`.

```ts
Sentry.init({
  dsn: process.env.SENTRY_DSN,
  sendDefaultPii: false,
  beforeSend(event) {
    if (event.request) { delete event.request.data; delete event.request.cookies; }
    if (event.user) event.user = { id: event.user.id };
    return event;
  },
});
```

```python
def before_send(event, hint):
    req = event.get("request", {})
    req.pop("data", None); req.pop("cookies", None)
    if "user" in event: event["user"] = {"id": event["user"].get("id")}
    return event

sentry_sdk.init(dsn=..., send_default_pii=False, before_send=before_send)
```

- Gravação de sessão em ferramenta de erro: máscara de texto e de campos ligada.
- Registre o fornecedor e a região na tabela de terceiros.

## React Native

- Tire `console.*` do build de produção (por exemplo,
  `babel-plugin-transform-remove-console` no ambiente de produção do
  `babel.config.js`); log do aparelho é legível em aparelho com root e por
  ferramentas de crash.
- Token e dado pessoal em SecureStore/Keychain, não em AsyncStorage/MMKV.
- Token de push e id de aparelho são dado pessoal: entram no mapa e saem no logout
  e na exclusão da conta.

## URLs

Dado pessoal em path ou query string é copiado para log de acesso, log de CDN,
histórico do navegador, cabeçalho `Referer` e page view de analytics. Corrija na
rota: busca por CPF ou e-mail vira `POST` com o valor no corpo; link público usa
id opaco (UUID), nunca e-mail ou CPF.

## Exportações (CSV, XLSX, PDF)

Por endpoint de exportação:

- [ ] Exige login e papel autorizado; filtra por dono/tenant.
- [ ] Lista de colunas escrita no código (nada de "todas as colunas do model").
- [ ] Registro de trilha: quem, quando, qual filtro, quantas linhas (sem conteúdo).
- [ ] Enviada direto a quem pediu; se o arquivo for guardado, URL assinada de vida
      curta e job de expurgo.
- [ ] Proteção contra fórmula em toda célula:

```ts
const celulaSegura = (v: unknown) => {
  const s = String(v ?? "");
  return /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
};
```

```python
def celula_segura(v):
    s = "" if v is None else str(v)
    return "'" + s if s[:1] in ("=", "+", "-", "@", "\t", "\r") else s
```

## Backups e dumps

- Criptografados, acesso restrito a papéis nomeados, prazo de guarda escrito (por
  exemplo, 30 dias) e aplicado pela regra de ciclo de vida do provedor.
- **A exclusão precisa sobreviver à restauração.** Mantenha um registro de
  exclusões (id interno + data, sem dado pessoal) e reaplique após restaurar:

```sql
create table registro_exclusao (titular_id uuid primary key, excluido_em timestamptz not null default now());
-- depois de restaurar:
delete from clientes where id in (select titular_id from registro_exclusao);
```

- Dump para depurar na máquina ou popular staging é caminho de vazamento por si
  só: a auditoria registra onde existem e quem tem, como achado.

## Analytics, pixel, gravação de sessão, chat

- `identify` com o id interno, nunca e-mail, CPF ou telefone como identificador.
- Propriedades de evento em lista fechada; nada de texto livre digitado pelo
  usuário (termo de busca e conteúdo de formulário trazem nome e documento).
- Rastreador não essencial carrega **depois** do consentimento quando a base é
  consentimento (a maioria dos SDKs tem opção de começar desligado ou de iniciar
  depois; use e inicie no aceite).
- Gravação de sessão: máscara de campos e de texto ligada; páginas com dado
  sensível fora da gravação.
- Dado sensível (saúde, criança) nunca vira propriedade de analytics nem público
  de anúncio.
