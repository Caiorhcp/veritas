# Token waste report — <project / session> — <YYYY-MM-DD>

Evidence: <transcript | usage screen | description from the human>
Numbers are: <measured (source) | estimated (~4 characters per token, rough)>

## Summary
<3 lines: biggest sources of waste and the two changes that would save the most>

## Findings (largest first)
| # | Pattern (W#) | Where (turn / step) | Est. tokens | Fix | Applies to |
|---|---|---|---|---|---|
| 1 | W7 Untrimmed command output | turns 14, 22, 31 | ~18k each | `pytest -q -x --tb=short tests/test_x.py` | every session |

## Patterns checked
No hit: W1, W3, ...
Cannot tell from this evidence: <W# — what would tell>

## Tool assumptions corrected
- <claim in the transcript> — <what the docs say> — <documented alternative>

## Changes to make once (durable)
- [ ] Brief: add <command/trap>
- [ ] Ignore/deny rules: <paths>
- [ ] Remove config that does nothing: <file the tool does not read>
- [ ] Hook or script: <what>
- [ ] Project instructions: move <section> into an on-demand skill/doc

## Measurement plan
Tasks: <2–3 fixed prompts> · Metric: tokens and turns per successful task · Source: <usage view> · When: <after the changes>
