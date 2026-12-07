# Retenção e eliminação

Parte da `veritas:lgpd-auditoria`, Fase 4. O art. 15 diz quando o tratamento termina; o
art. 16 manda eliminar, salvo onde a guarda é permitida (obrigação legal,
pesquisa, transferência a terceiro nos termos da lei, uso exclusivo do controlador
depois de anonimizado). O controlador fixa os prazos; o código os torna reais.

## Decida a ação por tabela

| Ação | Quando | O que o código faz |
|---|---|---|
| **Eliminar** | nada justifica guardar após a finalidade | apaga linhas e arquivos de verdade |
| **Anonimizar** | resta valor agregado (métricas, histórico) | sobrescreve colunas identificadoras; corta o vínculo com a pessoa |
| **Guardar e depois eliminar** | obrigação legal (fiscal, trabalhista, prontuário, consumidor) | guarda até o fim do prazo legal com acesso restrito; depois elimina |
| **Bloquear** | disputa ou pedido pendente | marca que tira o registro do uso normal |

Pseudonimizar (trocar o CPF por um hash ainda ligável) não é anonimizar: se dá
para reidentificar com meios razoáveis, continua sendo dado pessoal (art. 5º, III,
e art. 12).

## Tabela de retenção (vai para o relatório)

| Dado | Tabela/bucket | Hoje | Regra (o controlador decide) | Mecanismo | Situação |
|---|---|---|---|---|---|
| Cadastro nunca confirmado | `cadastros_pendentes` | para sempre | 7 dias (sugerida) | job noturno | falta |
| Perfil de conta encerrada | `usuarios` | soft delete | eliminar 30 dias após o encerramento (sugerida) | job + registro_exclusao | falta |
| Notas fiscais | `notas` | para sempre | prazo legal (perguntar ao jurídico) | guarda com papel restrito | parcial |
| Logs da aplicação | drenagem de log | padrão do provedor | 30 dias (sugerida) | configuração do provedor | desconhecida |

## Regras setoriais que vencem o "apague tudo"

Alguns registros têm guarda mínima por lei. Exemplos para levar ao jurídico (lista
incompleta):

- **Prontuário do paciente**: Lei 13.787/2018, art. 6º, só permite eliminar depois
  de no mínimo **20 anos do último registro**
  (https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13787.htm).
  Numa clínica, "excluir minha conta" remove login, marketing e dados do app, e o
  prontuário fica trancado para os papéis clínicos até o prazo acabar.
- **Registros fiscais e contábeis, trabalhistas, disputas de consumo**: o prazo
  vem da lei tributária, trabalhista e do consumidor; pergunte ao jurídico do
  controlador.

No código: o fluxo de exclusão separa cada tabela em "eliminar agora",
"anonimizar" e "guardar até <data>, papel restrito", e conta ao titular o que
ficou e por quê (art. 16, I; art. 18, § 4º).

## Padrões que valem em qualquer stack

- **Soft delete não é eliminação.** `deleted_at` / `is_active=False` esconde da
  tela e guarda tudo. Junte com um job que apaga de vez depois de uma carência.
- **Leve os arquivos junto.** Apagar a linha deixa o upload no S3/Blob/Storage.
  Apague os objetos no mesmo job, ou tenha uma varredura de órfãos.
- **Terceiros também** (art. 18, § 6º): ao eliminar ou corrigir, chame as APIs dos
  fornecedores que têm cópia (lista de e-mail marketing, CRM, pessoa no analytics,
  cliente no gateway quando o contrato permite). Liste as chamadas no job.
- **Lotes e retomada.** Apague em lotes com limite, para não travar tabela e para
  retomar depois de uma falha.
- **Logue a execução, não as pessoas**: nome do job, linhas afetadas, duração.
- **Logs, caches, índices de busca, data warehouse**: guardam cópia; cada um
  precisa de prazo ou caminho de expurgo.

## Django

```python
# contas/management/commands/expurgar_contas_encerradas.py
from datetime import timedelta
from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils import timezone
from contas.models import Usuario, RegistroExclusao

CARENCIA = timedelta(days=30)  # decisão do controlador

class Command(BaseCommand):
    help = "Elimina de vez contas encerradas há mais de CARENCIA."

    def handle(self, *args, **opts):
        corte = timezone.now() - CARENCIA
        total = 0
        while True:
            ids = list(Usuario.objects.filter(encerrada_em__lt=corte).values_list("id", flat=True)[:500])
            if not ids:
                break
            with transaction.atomic():
                for u in Usuario.objects.filter(id__in=ids):
                    u.avatar.delete(save=False)            # arquivos primeiro
                RegistroExclusao.objects.bulk_create([RegistroExclusao(titular_id=i) for i in ids], ignore_conflicts=True)
                Usuario.objects.filter(id__in=ids).delete()  # o on_delete das FKs decide os filhos
            total += len(ids)
        self.stdout.write(f"eliminadas={total}")
```

Agende com cron, Celery beat ou o agendador da plataforma. Revise o `on_delete` de
cada FK: `PROTECT` barra o expurgo (às vezes de propósito, por causa do fiscal);
`SET_NULL` mantém a linha filha (anonimize as colunas pessoais dela também).

## NestJS (Prisma ou TypeORM)

```ts
// retencao.service.ts
import { Injectable, Logger } from "@nestjs/common";
import { Cron, CronExpression } from "@nestjs/schedule";
import { PrismaService } from "../prisma.service";

@Injectable()
export class RetencaoService {
  private readonly log = new Logger(RetencaoService.name);
  constructor(private readonly prisma: PrismaService) {}

  @Cron(CronExpression.EVERY_DAY_AT_3AM)
  async expurgarCadastrosPendentes() {
    const corte = new Date(Date.now() - 7 * 864e5); // regra do controlador
    const { count } = await this.prisma.cadastroPendente.deleteMany({ where: { criadoEm: { lt: corte } } });
    this.log.log(`expurgarCadastrosPendentes apagados=${count}`);
  }
}
```

Exige `ScheduleModule.forRoot()`. Com várias instâncias no ar, proteja o job com
advisory lock do banco ou rode-o num único worker, para não executar em paralelo.
No TypeORM: `repo.delete({ criadoEm: LessThan(corte) })`.

## Next.js (serverless)

Não há processo contínuo: exponha um Route Handler protegido e chame pelo
agendador da plataforma (por exemplo, Vercel Cron Jobs no `vercel.json`).

```ts
// src/app/api/jobs/retencao/route.ts
import { NextResponse } from "next/server";
import { expurgarVencidos } from "@/server/retencao";

export async function GET(req: Request) {
  if (req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ erro: "não autorizado" }, { status: 401 });
  }
  const resultado = await expurgarVencidos({ lote: 500 });
  return NextResponse.json(resultado);
}
```

Cada execução cabe no tempo limite da função: lotes pequenos, e a próxima
execução continua de onde parou.

## Bun + Hono + Drizzle

```ts
// src/jobs/retencao.ts
import { and, inArray, isNotNull, lt } from "drizzle-orm";
import { db } from "../db";
import { usuarios, registroExclusao } from "../db/schema";

export async function expurgarContasEncerradas(agora = new Date()) {
  const corte = new Date(agora.getTime() - 30 * 864e5);
  const linhas = await db.select({ id: usuarios.id }).from(usuarios)
    .where(and(isNotNull(usuarios.encerradaEm), lt(usuarios.encerradaEm, corte))).limit(500);
  if (linhas.length === 0) return 0;
  const ids = linhas.map((l) => l.id);
  await db.transaction(async (tx) => {
    await tx.insert(registroExclusao).values(ids.map((id) => ({ titularId: id }))).onConflictDoNothing();
    await tx.delete(usuarios).where(inArray(usuarios.id, ids));
  });
  return ids.length;
}
```

Rode pelo agendador que o host oferece (cron do sistema chamando rota protegida,
worker, ou gatilho agendado da plataforma) e teste com `bun test` passando um
`agora` fixo.

## React Native e Vite (cliente)

- Logout limpa armazenamento local, armazenamento seguro, caches e o registro do
  token de push.
- Excluir a conta no app chama o fluxo do servidor; limpar só o aparelho não é
  excluir.
- As lojas de aplicativo exigem exclusão de conta dentro do app quando o app
  permite criar conta; confira as diretrizes atuais da loja.

## Testes a escrever

- O job apaga o que passou do corte e mantém o que não passou (relógio fixo).
- O job apaga os arquivos ligados (storage simulado, confere a chamada).
- O registro de exclusão recebe os ids; rodar o job de novo não muda nada.
