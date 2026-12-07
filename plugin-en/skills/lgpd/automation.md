# Automatic LGPD checks in CI

Part of `lgpd`. Two gates that fail the PR without depending on someone
remembering the rule:

- **gitleaks:** a password, API key or token committed.
- **Semgrep, house rules** ([`lgpd.semgrep.yml`](lgpd.semgrep.yml)):
  - personal data in a log or `print` (Python and JS/TS);
  - the whole request body in a log;
  - personal data in a query string;
  - a serializer or form with `fields = "__all__"` (warning, not error).

**In keep mode** (`veritas-en:existing-project`), this is a new tool in the
project: ask before adding it. Both only look at what the PR changes, so a
legacy system with old problems is not failed forever. The old problems go to
"Observed, out of scope".

## Install in a project

1. Copy `lgpd.semgrep.yml` from this skill to `.semgrep/lgpd.yml` at the
   project root.
2. Create `.github/workflows/lgpd.yml`:

```yaml
name: lgpd

on:
  pull_request:

jobs:
  secrets:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0
      # Only the PR's commits: an old secret in history is handled separately
      # (revoke and generate a new one), not by failing every new PR.
      - name: gitleaks
        run: |
          curl -sSfL https://github.com/gitleaks/gitleaks/releases/download/v8.30.1/gitleaks_8.30.1_linux_x64.tar.gz | tar -xz gitleaks
          ./gitleaks git . --redact --verbose --log-opts="origin/${{ github.base_ref }}..HEAD"

  personal-data:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0
      - run: pip install semgrep
      # --baseline-commit: fail only what this PR introduced.
      - run: semgrep scan --config .semgrep/lgpd.yml --baseline-commit "origin/${{ github.base_ref }}" --error --metrics=off
```

3. In the main branch protection, mark both checks (`secrets` and
   `personal-data`) as required.

`--redact` removes the secret from the CI output: the job log is visible to
anyone with access to the repository.

## When it fails

**gitleaks found a secret:** removing it from the commit is not enough, because
history keeps it. Revoke the credential, generate another, and only then rewrite
the commit. A false positive (an example value) is marked with
`# gitleaks:allow` on the line.

**Semgrep found personal data in a log:** replace it with the internal
identifier. A false positive is marked with `# nosemgrep: <rule-id>` on the line,
with a comment saying why. Whoever reviews the PR checks the justification.

## What has not been checked yet

- The gitleaks job above has not run on a real PR yet. Check on the first pilot
  project that it finds the repository and the base branch.
- gitleaks is in security-fixes-only mode; its author now maintains Betterleaks.
  Worth re-evaluating in the monthly audit.
- The Semgrep rules look for variable **names** (`cpf`, `email`, `phone`...).
  Personal data in a generically named variable (`value`, `data`) gets through.
  They catch the common mistake; they do not replace review.
