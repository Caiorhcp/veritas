# Páginas de unidade

## Quais páginas criar

| Formato do negócio | Páginas |
|---|---|
| Uma loja, uma cidade | A home mira "serviço + cidade"; uma seção de contato com NAP completo, link de rota e horário. Nada de páginas extras de cidade, a não ser que o negócio atenda essas cidades de verdade. |
| Várias unidades físicas | Uma página por unidade (`/unidades/<cidade>-<bairro>` ou o padrão que o projeto já usa) e um índice que linka todas. |
| Negócio que vai até o cliente (área de atendimento) | Uma página por área realmente atendida, cada uma com fatos que só valem lá (prazo de atendimento, limites de cobertura, serviços feitos na região, regras locais). Sem endereço se o Perfil o esconde. |
| Unidade física que também atende em casa (híbrido, ex.: coleta domiciliar) | Uma página por unidade (com endereço) citando as cidades atendidas; página separada de cidade só se passar no teste abaixo. No Perfil: endereço visível e áreas de atendimento. |
| Serviços diferentes por unidade | A página da unidade lista só o que ela oferece e linka cada serviço; a página do serviço lista as unidades que o oferecem. |

## Teste de conteúdo próprio

Antes de criar ou manter uma página de unidade ou de cidade, ela precisa passar nos três:

1. **Presença real**: o negócio tem unidade ali ou atende clientes ali de verdade.
2. **Fatos próprios**: pelo menos quatro fatos da página valem só para aquele lugar. Exemplos: endereço e como chegar (estacionamento, ônibus, ponto de referência), horário diferente, equipe ou profissionais da unidade, serviço ou equipamento que só ela tem, fotos reais do local, bairros atendidos, telefone ou WhatsApp da unidade, dúvidas locais ("Vocês fazem coleta em casa em Valinhos?"), acessibilidade, convênios aceitos naquela unidade.
3. **Teste da troca**: troque o nome da cidade por outra. Se o texto continua verdadeiro, falhou: é um modelo com uma variável, o que as políticas de spam do Google descrevem como abuso de doorway ([políticas de spam](https://developers.google.com/search/docs/essentials/spam-policies?hl=pt-br)).

Página de cidade ou área que falha: junte numa página-mãe (301) ou deixe fora do sitemap com `noindex` até existir conteúdo real, e informe a pessoa. Página de unidade física nunca recebe `noindex` por estar rala; ela continua indexável enquanto a pessoa levanta os fatos. Nunca gere enchimento para passar no teste.

## Anatomia da página (de cima para baixo)

1. **H1**: serviço + lugar, com as palavras que as pessoas buscam (`Laboratório de análises clínicas no Cambuí, Campinas`).
2. **Abertura (2 ou 3 frases)**: o que a unidade oferece e para quem. A primeira frase responde à busca.
3. **Bloco de NAP**: nome, endereço completo com CEP, link `tel:`, WhatsApp se houver, horário (com observação de feriados), link "Como chegar" para o Maps da unidade.
4. **Serviços desta unidade**: lista com link para cada página de serviço.
5. **O que é próprio daqui**: os fatos do teste acima.
6. **Fotos** reais da unidade, com alt descritivo.
7. **Dúvidas da unidade**: 3 a 6 perguntas reais (da recepção, do WhatsApp, do Perfil). É conteúdo para gente: o Google deixou de exibir resultados aprimorados de FAQ em maio de 2026 (veja o [registro de mudanças da Central da Pesquisa](https://developers.google.com/search/updates)), então marcação FAQPage não é tática de posição nem de exibição.
8. **Unidades próximas**: links para as duas ou três mais perto.
9. **JSON-LD** só desta unidade (modelo em `templates/dados-estruturados.md`).

## Saúde e setores regulados

- Use o subtipo de **LocalBusiness** mais específico do schema.org: `MedicalClinic`, `Dentist`, `Pharmacy`, `Physician`, ou `MedicalBusiness` quando nenhum mais estreito servir (laboratório de análises clínicas costuma cair aqui). Alguns tipos de saúde, como `DiagnosticLab`, são subtipos de `MedicalOrganization`, não de LocalBusiness. O Google aceita lista de tipos; só acrescente um tipo que não é LocalBusiness como segundo elemento (`["MedicalBusiness", "DiagnosticLab"]`) e só depois que o Teste de pesquisa aprimorada continuar detectando o negócio local numa URL publicada. Senão, publique só o subtipo de LocalBusiness.
- Não publique alegação de saúde sem fonte. Preparo de exame, se houver, vem do negócio, palavra por palavra.
- Profissional individual pode ter Perfil próprio pelas regras do Google para profissionais; a página dele no site linka a unidade onde atende.
- Ao responder avaliações e dúvidas, nunca cite exame, resultado ou condição de saúde do paciente: além de política do Google, é dado pessoal sensível pela LGPD.

## Padrão de links internos

```
Home ─┬─ Índice de unidades ─┬─ Unidade A ─┬─ Serviço 1
      │                      │             └─ Serviço 2
      │                      └─ Unidade B ── Serviço 1
      └─ Serviço 1 ─┬─ Unidade A
                    └─ Unidade B
```

O texto do link descreve o destino: "Laboratório no Cambuí, Campinas", e não "saiba mais".
