# <Project> — brief for agents

<One paragraph: what it does, for whom, what must never break.>

## Stack
- <Framework + version, only where the version changes behaviour>
- <Database / ORM> · <Auth> · <Hosting>

## Map
| Path | Holds |
|---|---|
| `<path>` | <what lives here; where business rules are> |

## Commands (verified <date>; mark any not yet run as "unverified")
| Need | Command |
|---|---|
| Dev server | `<cmd>` |
| One test | `<cmd with targeting + quiet flags>` |
| All tests (summary only) | `<cmd> 2>&1 \| tail -n 30` |
| Lint / typecheck | `<cmd>` |
| Build | `<cmd> 2>&1 \| tail -n 40` |

## Conventions the code does not show
- <rule and the reason>

## Traps
- <thing that cost a past session time, and the fix>

## Do not read
- `<generated or vendored paths>` (also excluded via <ignore/deny mechanism>)

## Longer docs
- `<path>` — read when <condition>

Last reviewed: <YYYY-MM-DD>
