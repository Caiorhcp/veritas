# Forms and the login screen — one question at a time, one tap to get in

> **Existing project?** These conventions apply to new code and to remodels. In
> a legacy system, a client's or another team's, the project's architecture
> rules: before the first change, follow `veritas-en:existing-project`.
>
> **Personal data?** Code that touches CPF, contact details, health, financial
> data or credentials, and every log, export or integration, also follows
> `veritas-en:lgpd`, in any mode.

A long form on one screen scares people off; a login screen full of tabs and
copy makes them think. This guide covers the two most common cases: the
**contact or quote form** on a public page and the **sign-in screen** of an app
or system.

What lives in another guide and is only pointed to here:

- feedback, transitions between steps and the 400 ms limit → [motion](../motion/GUIDE.md)
- fields, labels, spacing and 44×44 touch targets → [type-and-spacing](../type-and-spacing/GUIDE.md)
- name and phone number are personal data → `veritas-en:lgpd` (purpose,
  notice, nothing in logs)
- real authentication (sessions, OAuth, tokens) → the stack's blueprint

## 1. A contact form in steps

To capture a lead (quote, booking, "contact us"), the form is **one question
per screen**, in this order:

1. **Goal**: what the person wants ("I want a website", "I want a renovation
   quote"). Options as big buttons; one tap picks and moves on.
2. **Reason**: why now, or the context ("Opening a company", "The current site
   is outdated"). Also buttons, with an "Other" option that opens a short field.
3. **Mobile number**: with area code, already masked.
4. **Name**: the first name is enough unless there is a reason for the full one.

The easy questions without personal data come first: someone who has already
picked a goal and a reason has invested and finishes the rest. Asking for a
phone number on the first screen drives people away.

**Rules for every step:**

- A progress bar or text ("2 of 4") at the top.
- A "Back" button that keeps what was already answered.
- `Enter` moves forward; focus goes to the new step's field.
- Validation when moving forward, with the message under the field, never in an
  alert. The error says what to do ("Area code missing"), not just "invalid".
- Phone: `type="tel"`, `inputmode="tel"`, `autocomplete="tel"`; name:
  `autocomplete="given-name"`. The right keyboard opens and the browser fills
  it in.
- A short transition between steps (the next comes in from the right, the
  previous leaves to the left, 200–250 ms), respecting
  `prefers-reduced-motion`.
- On the last step, near the send button: one line saying what the contact will
  be used for and the link to the privacy policy.

**Sending**, one of the two (or both, the person chooses):

- **WhatsApp**: build the message from the answers and open
  `https://wa.me/<countrycode><number>?text=` + `encodeURIComponent(message)`.
  No server needed; the person checks the text and sends it from their own
  WhatsApp. The number is the company's, set in a public environment variable,
  not scattered through the code.
- **Email**: sent by the server (Server Action, API route, Django view) through
  a transactional provider (Resend, SES, Postmark). Never `mailto:` as the only
  path: it depends on having an email program configured. Validate again on the
  server, rate-limit by IP and add a honeypot field against bots.

**After sending**: a clear success screen (what happens now, and how soon), not
an alert. It is the "end" of the peak-end rule ([motion](../motion/GUIDE.md)).

**Forbidden**: logging the name and phone number to the console or the server;
keeping the answers in `localStorage`; sending them to a third-party sheet or
CRM without recording the purpose (`veritas-en:lgpd`).

## 2. The login screen

The sign-in screen has one job: get the person in with the fewest taps.

1. **No "Sign in / Create account" tabs.** One flow: the same button signs in or
   creates the account. People without an account find that out afterwards, not
   before.
2. **Google and Apple at the top**, as the first buttons. Follow each one's
   brand guidelines (official logo, colour and wording: "Continue with Google",
   "Continue with Apple"). An iPhone app that offers Google sign-in must also
   offer an equivalent privacy-focused option, such as Sign in with Apple (App
   Store Review Guidelines 4.8).
3. **Email becomes a single button**: "Continue with email". The field appears
   after the tap (a code or magic link preferably; a password if the product
   needs one).
4. **No sales copy.** No paragraph explaining the product, no list of benefits,
   no "Welcome back! Sign in to continue". Logo, buttons, done.
5. **Real art in the background**, and the form at the bottom. A photo,
   illustration or product image that could only belong to this client
   ([art-direction](../art-direction/GUIDE.md)), not a generic gradient. The
   buttons go down to the lower half of the screen, near the thumb (Fitts's
   law). Button contrast measured over the art; if needed, a dark layer behind
   them.
6. **Terms of use and privacy in the footer**, in one line: "By continuing, you
   agree to the Terms and the Privacy Policy", with both links.
7. **Last-used badge.** A discreet "Last used" badge on the button for the
   method the person used last time. Store **only the method's name**
   (`google`, `apple`, `email`) in `localStorage`, never the person's email or
   name.

```tsx
// after a successful sign-in
localStorage.setItem("last-login", "google"); // the method only

// on the login screen
const last = typeof window !== "undefined" ? localStorage.getItem("last-login") : null;
```

In React Native, `expo-secure-store` isn't needed for this: the method isn't a
secret; `AsyncStorage` is enough.

## Check

- [ ] Contact form: one question per screen, goal → reason → phone → name,
      with progress and "Back".
- [ ] Phone and name with `autocomplete` and the right keyboard.
- [ ] Sent through WhatsApp (`wa.me`) or by email from the server, with server
      validation and rate limiting.
- [ ] Purpose notice and privacy link before sending; no personal data in logs.
- [ ] Login: no tabs, Google and Apple first, email as a single button, no
      sales copy.
- [ ] Real art in the background, buttons in the lower half, contrast measured.
- [ ] Terms and privacy in the footer; the "Last used" badge stores only the
      method.

## Origin

Veritas skill bank, guide `forms-and-login` (`formularios-e-login` in the
Portuguese plugin). Created on 2026-12-12 from Instagram posts sent by the
maintainer (step-by-step form and login screen):
[DgydnIIstcp](https://www.instagram.com/p/DgydnIIstcp/),
[Dg1Ewm8M9PQ](https://www.instagram.com/p/Dg1Ewm8M9PQ/),
[Dg06bz9Mhxk](https://www.instagram.com/p/Dg06bz9Mhxk/),
[Dg1CcgPszkw](https://www.instagram.com/p/Dg1CcgPszkw/). The videos were not
watched by the AI: the topics came from the maintainer's summary, and the text
and rules are the house's. Checked on that date: App Store Review Guidelines 4.8
(Login Services), the `autocomplete` and `inputmode` attributes (MDN). Not
checked against an official source: the effect of question order on completion
rate.

Corrections go through a PR to the repository, not by editing the local copy.
