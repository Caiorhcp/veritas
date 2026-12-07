# Mapa de dados pessoais — <produto> — <AAAA-MM-DD>

> Feito por um agente de IA a partir do código e da configuração. Não é parecer
> jurídico. Bases legais e prazos marcados *(sugerida)* precisam de revisão do
> jurídico ou do encarregado (DPO) do controlador.

Controlador: <empresa> · Operador(es): <se houver> · Escopo: <repositórios/caminhos>

## Mapa

| # | Dado | Classe | Onde (arquivo:linha / tabela.coluna) | Finalidade | Base legal *(sugerida)* | Retenção hoje → proposta | Quem acessa | Terceiro (país) | Observações |
|---|---|---|---|---|---|---|---|---|---|
| 1 | E-mail | pessoal | `prisma/schema.prisma:18` `Usuario.email` | login, recibos | art. 7º, V — contrato *(sugerida)* | para sempre → vida da conta + 30 dias *(sugerida)* | app, papel suporte | e-mail transacional (não conferido) | também vai ao analytics como id (A-02) |
| 2 | CPF | pessoal | `Cliente.cpf` | emissão de nota | art. 7º, II — obrigação legal *(sugerida)* | para sempre → prazo fiscal *(perguntar ao jurídico)* | papel financeiro | gateway de pagamento (EUA) | logado no erro do checkout (A-01) |
| 3 | Anotação clínica | **sensível** | `Consulta.anotacoes` (texto livre) | atendimento | art. 11, II, f *(sugerida)* | para sempre → 20 anos do último registro (Lei 13.787/2018) *(confirmar)* | profissionais de saúde | nenhum achado | criptografar; trilha de acesso |

Classes: pessoal · sensível (art. 5º, II) · criança/adolescente (art. 14) ·
alto risco (financeiro, credencial, sigilo, grande volume).

## Perguntas ao controlador

1. <finalidade do campo X é desconhecida — manter, remover ou documentar?>
2. <prazo de guarda da tabela Y?>
