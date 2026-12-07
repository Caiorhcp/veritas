# Suspected incident with personal data

Part of `lgpd`. Applies when you find personal data exposed or at risk: an
endpoint or export without login, data in a log, a public file or bucket, a
credential in the repository, an accessible backup, a permission that shows
another person's data.

**House rule: you do not send anything to anyone.** No notice, no record, no
communication, no fix on your own. You stop, tell the person they need to reach
the project owner, and block the PR. Confirming, containing and notifying is up
to the owner and the controller (the client).

## 1. Stop touching the data

Confirm only the minimum to be sure the problem exists: the route answers
without login, the field shows up in the log. Do **not** download the export,
list records or copy examples. Every extra read is more exposed data, now in
your session.

## 2. Do not disclose

The description of the problem is itself a map of how to exploit it. Nothing in
a card comment, channel, issue, commit or PR description. No real data anywhere,
not even as an example.

## 3. Tell the person: reach the owner

In the same reply where you found it, without waiting to finish the task:

```
I stopped: I found a possible exposure of personal data in <area, with no detail
of how to exploit it>. I will not open the PR or touch it. Reach the project
owner today: the client has 3 business days to notify the ANPD from the moment
they learn of it, and every hour of delay comes out of that deadline.
```

The detail (where it is, what you saw, since when it seems to exist) goes only
to the person you are talking to, in this conversation. They decide what to pass
on.

**With nobody in the chat** (`/veritas-en:run-tasks`, a scheduled task): on the
card, only `Blocked by a security issue. Talk to the project owner.` The detail
goes in the run report, which only the person reads.

## 4. Block the PR

- **The current task's PR does not open.** If it was already open, do not push
  more commits to it and say it is blocked until the owner clears it.
- **The fix is not yours without an order.** Closing the route, revoking the
  token, taking the file down all touch production and evidence. When the owner
  asks, then yes: follow `lgpd` ("Access", "Logs"), and the PR description stays
  generic ("require login on the overdue-accounts export"), without the
  exploitation path.
- **Do not delete** logs, files or history: the investigation needs them.

## Worth knowing, in case you are asked

- **A credential in the repository is leaked**, even in a private repository and
  even if the next commit removes it: history keeps it. What solves it is the
  owner revoking it and generating another.
- **A log that already recorded personal data** stays there after the code is
  fixed. Cleaning it is the controller's decision.
- **The controller keeps a record of every incident for 5 years**, notified or
  not (ANPD Resolution 15/2024, art. 10). If the owner asks for help building that
  record, the items are in the resolution: the date it became known, what
  happened, the nature and category of the data, how many data subjects, the
  risk, the measures taken. Never with personal data in the text.
