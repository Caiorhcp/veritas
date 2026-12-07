# Direitos do titular (art. 18) e registro de consentimento

Parte da `veritas:lgpd-auditoria`, Fase 5. Objetivo: o produto atende cada direito
(autoatendimento ou ação de admin) e deixa rastro, sem desenvolvedor rodando SQL
na mão.

## Checklist dos direitos (marque cada um no relatório)

| Direito (art. 18) | Mecanismo no produto | Situação |
|---|---|---|
| I. Confirmação de que há tratamento | página da conta ou resposta do suporte a partir do mapa | existe / parcial / falta |
| II. Acesso | "Baixar meus dados" (JSON) + resumo legível | |
| III. Correção | editar perfil; ação de admin para o que o usuário não edita | |
| IV. Anonimização, bloqueio ou eliminação do desnecessário ou ilícito | ação de admin por registro/campo | |
| V. Portabilidade | a mesma exportação do acesso, em formato legível por máquina (JSON/CSV), com campos documentados | |
| VI. Eliminação do tratado com consentimento | fluxo de exclusão de conta + expurgo ao revogar consentimento | |
| VII. Com quem o dado foi compartilhado | lista gerada da coluna de terceiros do mapa | |
| VIII. Informação sobre não consentir | texto junto de cada opção de consentimento | |
| IX. Revogação do consentimento | opção nas configurações, tão fácil quanto dar (art. 8º, § 5º) | |
| Art. 20. Revisão de decisão automatizada | caminho de revisão humana para score/marcação que afeta o usuário | |

Prazos (art. 19): acesso em formato simplificado imediatamente, ou declaração
completa (origem, critérios, finalidade) em até **15 dias** do pedido. O pedido é
gratuito (art. 18, § 5º). Se o controlador não puder atender na hora, responde com
o motivo ou indicando o agente certo (art. 18, § 4º).

## Regras de desenho

- **Identidade primeiro.** Autoatendimento só para o dono logado. Pedido por
  e-mail ou suporte passa por nova autenticação ou conferência de identidade
  antes de qualquer dado sair; exportar para a pessoa errada já é incidente.
- **Um registro dos pedidos** (sem dado pessoal além do id interno):

```sql
create table pedidos_titular (
  id uuid primary key,
  titular_id uuid not null,                 -- id interno
  tipo text not null check (tipo in ('confirmacao','acesso','correcao','eliminacao','portabilidade','compartilhamento','revogacao','revisao_decisao')),
  situacao text not null default 'aberto' check (situacao in ('aberto','atendido','negado','parcial')),
  recebido_em timestamptz not null default now(),
  prazo_em timestamptz not null,            -- recebido_em + 15 dias para a declaração completa
  encerrado_em timestamptz,
  atendido_por text,                        -- id do funcionário, não o nome
  observacao text                           -- motivo de negativa/parcial (art. 18, § 4º), sem dado pessoal
);
```

- **A exportação nasce do mapa de dados**, não de "tudo que está na linha do
  usuário": cada tabela mapeada vira uma seção; arquivos vão como URLs assinadas
  que expiram. Mantenha o montador da exportação perto do mapa e com um teste que
  quebra quando surge tabela com coluna `user_id` fora da exportação.
- **Excluir é um fluxo**, não um `DELETE`: (1) confirmar identidade e intenção,
  (2) cancelar assinatura e cobrança recorrente, (3) eliminar ou anonimizar
  conforme a tabela de retenção, guardando o que a lei manda (art. 16, I),
  (4) apagar arquivos, (5) chamar os terceiros que têm cópia (art. 18, § 6º),
  (6) gravar o registro de exclusão, (7) contar ao titular o que ficou e por quê.

## Next.js (App Router): exportação para acesso e portabilidade

```ts
// src/app/api/eu/exportar/route.ts
import { NextResponse } from "next/server";
import { auth } from "@/server/auth";            // seu helper de sessão
import { montarExportacao } from "@/server/privacidade/exportacao";
import { registrarPedido } from "@/server/privacidade/pedidos";

export async function GET() {
  const sessao = await auth();
  if (!sessao?.user?.id) return NextResponse.json({ erro: "não autorizado" }, { status: 401 });

  const dados = await montarExportacao(sessao.user.id); // uma seção por tabela do mapa
  await registrarPedido(sessao.user.id, "acesso", "atendido");
  return new NextResponse(JSON.stringify(dados, null, 2), {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "content-disposition": 'attachment; filename="meus-dados.json"',
      "cache-control": "no-store",
    },
  });
}
```

## Django REST: pedido de exclusão

```python
class ExcluirContaView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        s = ConfirmarExclusaoSerializer(data=request.data, context={"usuario": request.user})
        s.is_valid(raise_exception=True)          # nova autenticação: senha ou código
        privacidade.pedir_exclusao(request.user)  # service: cancela cobrança, marca encerrada_em, enfileira
        return Response({"situacao": "agendada"}, status=202)
```

O service marca `encerrada_em`, bloqueia o login, e o job de retenção faz a
eliminação definitiva depois da carência (ver `retencao-e-eliminacao.md`).

## NestJS: correção feita pelo admin, com trilha

```ts
@Patch("admin/titulares/:id")
@Roles("encarregado")
async corrigir(@Param("id") id: string, @Body() dto: CorrigirTitularDto, @Req() req) {
  await this.titulares.corrigir(id, dto);                        // o DTO limita os campos editáveis
  await this.pedidos.registrar({ titularId: id, tipo: "correcao", situacao: "atendido", atendidoPor: req.user.id });
  await this.fornecedores.propagarCorrecao(id, Object.keys(dto)); // art. 18, § 6º
}
```

## Hono: informação sobre compartilhamento (art. 18, VII)

Sirva a lista a partir de um arquivo versionado gerado do mapa, para o texto
jurídico e o código não se desencontrarem:

```ts
app.get("/eu/compartilhamento", exigirLogin, (c) => c.json(listaCompartilhamento)); // [{ fornecedor, finalidade, pais }]
```

## React Native e Vite

O cliente precisa de: tela de configurações com "baixar meus dados", "excluir
minha conta" (com nova autenticação e explicação do que fica guardado), opções de
consentimento e link para o aviso de privacidade. A lógica mora no servidor; o
cliente chama.

## Registro de consentimento

Necessário quando a base é consentimento (art. 7º, I; art. 11, I para sensível;
art. 14 para criança). O controlador precisa provar que o consentimento foi obtido
conforme a lei (art. 8º, § 2º).

```sql
create table consentimentos (
  id uuid primary key,
  titular_id uuid not null,
  finalidade text not null,           -- 'email_marketing', 'analytics_produto', ...
  versao_texto text not null,         -- versão do texto exibido
  concedido boolean not null,
  origem text not null,               -- 'cadastro', 'configuracoes', 'banner_cookies'
  criado_em timestamptz not null default now()
);
create index on consentimentos (titular_id, finalidade, criado_em desc);
```

- Só se acrescenta: revogar é uma linha nova com `concedido = false`; o estado
  atual é a linha mais recente por finalidade.
- Todo componente que depende de consentimento lê o estado atual na hora de usar
  (início do analytics, sincronização da lista de marketing), e a revogação
  dispara o expurgo ou o descadastro no fornecedor.
- O texto exibido é versionado e guardado (ou fica no git com a tag da versão).
- Caixa já marcada ou consentimento embutido nos termos de uso são achados: o
  consentimento é para finalidade determinada, e autorização genérica é nula
  (art. 8º, § 4º).

## Testes a escrever

- A exportação contém toda tabela mapeada (quebra quando surge tabela com
  `user_id` sem entrar no exportador).
- O endpoint de exportação devolve 401 sem sessão e nunca devolve dado de outro
  usuário.
- O fluxo de exclusão cancela a cobrança, apaga arquivos, grava o registro e
  mantém o que a lei exige.
- Revogar o consentimento desliga o SDK/sincronização ligados a ele no próximo uso.
