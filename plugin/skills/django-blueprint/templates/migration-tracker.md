# Acompanhamento de migração: <projeto>

Objetivo: <ex.: views gordas para services; três arquivos de settings para um; Django 4.2 para 6.1; user model customizado>
Início: AAAA-MM-DD · Responsável: <nome> · Regra: a main continua publicável depois de cada linha.

## Linha de base (preencha antes da primeira mudança)

- [ ] Versões: Python ____ · Django ____ · DRF ____ · fila de tarefas ____ · banco ____
- [ ] Suíte de testes passa na main (testes: ____ ; tempo: ____)
- [ ] Saída do `check --deploy` com ambiente de produção guardada (avisos: ____)
- [ ] Testes de caracterização cobrem toda view e endpoint marcados como críticos abaixo
- [ ] Taxa de erro e endpoints mais lentos registrados (fonte: ____)
- [ ] Backup restaurado uma vez num banco de rascunho (data: ____)

## Settings

- [ ] Todo valor específico de ambiente listado (faltam: ____)
- [ ] Cada um lido do ambiente; os obrigatórios sem default
- [ ] Um módulo de settings só; nomes antigos viraram imports de uma linha
- [ ] Todo `DJANGO_SETTINGS_MODULE` trocado (CI, Docker, PaaS, cron, IDE)

## Saltos de versão (uma linha por versão de funcionalidades)

| De → para | Avisos de descontinuação corrigidos | Suporte de terceiros conferido | Testes verdes | Migrations novas no commit | Publicado |
| --------- | ----------------------------------- | ------------------------------ | ------------- | -------------------------- | --------- |
| 5.2 → 6.0 | [ ] | [ ] | [ ] | [ ] | [ ] |

## Views e models

| View / método de model | Crítico | Teste de caract. | Leituras → selector | Escritas → service | Efeitos → on_commit | Publicado | Código antigo apagado |
| ---------------------- | ------- | ---------------- | ------------------- | ------------------ | ------------------- | --------- | --------------------- |
| projects.views.create | sim | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |

## Mudanças de schema (expandir → migrar → contrair)

| Mudança | Expansão publicada | Preenchimento feito | Leituras trocadas | Contração publicada |
| ------- | ------------------ | ------------------- | ----------------- | ------------------- |
| | [ ] | [ ] | [ ] | [ ] |

## Registro

| Data | Mudança | PR | Resultado / incidente |
| ---- | ------- | -- | --------------------- |
