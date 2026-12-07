# Migration tracker: <project>

Goal: <e.g. fat views to services; three settings files to one; Django 4.2 to 6.1; custom user model>
Started: YYYY-MM-DD · Owner: <name> · Rule: main stays deployable after every row.

## Baseline (fill before the first change)

- [ ] Versions: Python ____ · Django ____ · DRF ____ · task queue ____ · database ____
- [ ] Test suite passes on main (tests: ____ ; time: ____)
- [ ] `check --deploy` output with production env saved (warnings: ____)
- [ ] Characterization tests cover every view and endpoint marked critical below
- [ ] Error rate and slowest endpoints recorded (source: ____)
- [ ] Backup restored once into a scratch database (date: ____)

## Settings

- [ ] Every environment-specific value listed (left: ____)
- [ ] Each read from env; required ones have no default
- [ ] One settings module; old module names are one-line imports
- [ ] Every `DJANGO_SETTINGS_MODULE` switched (CI, Docker, PaaS, cron, IDE)

## Upgrade hops (one row per feature release)

| From → to | Deprecation warnings fixed | Third-party support checked | Tests green | New migrations committed | Deployed |
| --------- | -------------------------- | --------------------------- | ----------- | ------------------------ | -------- |
| 5.2 → 6.0 | [ ] | [ ] | [ ] | [ ] | [ ] |

## Views and models

| View / model method | Critical | Char. test | Reads → selector | Writes → service | Side effects → on_commit | Deployed | Old code deleted |
| ------------------- | -------- | ---------- | ---------------- | ---------------- | ------------------------ | -------- | ---------------- |
| projects.views.create | yes | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] |

## Schema changes (expand → migrate → contract)

| Change | Expand deployed | Backfill done | Reads switched | Contract deployed |
| ------ | --------------- | ------------- | -------------- | ----------------- |
| | [ ] | [ ] | [ ] | [ ] |

## Log

| Date | Change | PR | Result / incident |
| ---- | ------ | -- | ----------------- |
