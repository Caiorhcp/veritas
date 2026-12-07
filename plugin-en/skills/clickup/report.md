# Closing report

It goes as a comment on the task itself, when the work ends. It is what the person
reads to decide whether to move the status — and they will decide based on it,
not on the code.

## The rule that matters more than the format

**An unmet criterion becomes a written ❌, never an omission.** A report that only
lists what went right is worse than none: it makes the failure look like an absent
subject. Every criterion on the card appears, with the result it had.

Second rule: **do not grow the scope silently.** If you touched something the card
did not ask for, it goes under "Outside the card's scope", with the reason.

Third, without exception: **no real personal data in the report.** The card is
read by many people. A customer is `customer_id=4821`, never a name, CPF or phone;
a test example is fictitious (`veritas-en:lgpd`).

---

## Format

```markdown
## <Task title>

**What changed.** Two or three paragraphs in plain language, not in function
names. Whoever reads it may not be the one who codes.

**Root cause.** What was really wrong, not the symptom the card described. If the
fix was at the place every caller goes through, say so — it is the difference
between fixing it once and fixing one case.

### Acceptance criteria

| # | Criterion | Result |
|---|---|---|
| 1 | Only paid items count | ✅ `services.py:782` filters by `GET_PAIDS_PLOTS_STATUS()` |
| 2 | Annual cut-off proven | ✅ test `test_recibo_virada_de_ano` |
| 7 | Permission and direct URL | ❌ not done — see Pending |

### Files

- `crm/customers/services.py:763-799` — status filter on the `general` queryset
- `crm/customers/views.py:2424` — the PDF recalculates from `(customer, year)`

### How to test

Step by step that someone who did not write the code can follow.

```bash
docker compose exec web uv run manage.py test crm.customers
```

### Pending

What was left out and **why**. Without this the report becomes a promise.

### Outside the card's scope

What was touched beyond the request, and the reason.

### Observed, out of scope

What you saw and did **not** touch: dead code, inconsistent patterns, something a
remodel would solve. A security flaw goes at the top. In a legacy system (keep
mode of `veritas-en:existing-project`), this is where the improvement you would
make becomes a record instead of a change.

**Mode:** keep or remodel, and whether it was declared or assumed.

**PR:** <link>
```

---

## Adjusting by size

**A small task** (one fix, one criterion): drop the table and write in prose. What
is never dropped: root cause, how to test, and the ❌ for what was not done.

**A large task, or one that becomes a reference** (a migration, a whole
integration): the comment is still required, and on top of it a page fits in the
project's record doc — the pattern is `<Project> — Fix log`, one section per
symptom:

```markdown
## <The symptom, as the business person would describe it>

**Problem.** ...

**Fix.** ...

## ⚠️ Pending item that blocks the launch
```

A doc page only when the person asks. The comment is the default.

---

## After posting

Say in one line that the report was posted and that the status waits for the
person. **Do not move the card.** Do not offer to move it.
