# Anatomy of a task

Five sections, in this order. A card without "Acceptance criteria" is not ready
to start, whatever its status.

```markdown
## User story

As a <role>
I would like to <action>
So that <concrete benefit>

## Goal

What we want to achieve, in prose. Then, what is already known about the code:

Points raised while reading the code:

*   `path/file.py:763` — what is wrong there, in one sentence
*   `path/other.py:2443` — same

Flow: `urls.py:106` → `View` (`views.py:2377`) → `service` (`services.py:763`)

**Assumptions made** (because they were not specified):

1. ...
2. ...

## Acceptance criteria

1. ✅ **Short criterion name**: what must be true for it to be met, in a
   verifiable way.
2. ✅ **No regression**: what must not break, and the command that proves it.
3. ✅ **Test coverage**: what the new tests need to cover.

## Subtasks (suggestion)

- [ ] step
- [ ] step

## Labels

🔖 s1, backend, finance, mais-saude
```

---

## What makes a good card here

**Path and line, not a vague description.** `services.py:763 — total_payments_active
returns the queryset without the status filter` is worth more than "the
calculation is wrong".

**A declared assumption is a visible assumption.** What was not specified becomes
a numbered item in "Assumptions made", not a silent decision in the middle of the
code.

**An acceptance criterion is verifiable.** "Work correctly" is not a criterion.
"A pending, overdue, cancelled or reversed instalment goes into none of the
columns" is.

**A criterion in bold, with a name.** The name is what gets cited in the closing
report — without it, each report rewrites the criterion in other words and nobody
can compare.

**What stays out is written down.** "Including dependants is a business decision
to confirm with management; it does not go into this fix" — declined scope is
part of the scope.

---

## Reviewing an existing card

Look, in this order:

1. Does it have acceptance criteria? If not, the rest does not matter yet.
2. Is each criterion verifiable, or is one of them an opinion?
3. Was a decision taken in the text without being in "Assumptions made"?
4. Do the cited paths still exist in the code?
5. Is what is out of scope said, or just absent?

Bring what you found. Do not rewrite the card without confirmation — whoever wrote
it may have context that is not there.
