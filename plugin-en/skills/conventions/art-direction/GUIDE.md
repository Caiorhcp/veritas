# Art direction — a page that could only belong to this client

> **Existing project?** These conventions apply to new code and to remodels. In
> a legacy system, a client's or another team's, the project's architecture
> rules: before the first change, follow `veritas-en:existing-project`.
>
> **Personal data?** Code that touches CPF, contact details, health, financial
> data or credentials, and every log, export or integration, also follows
> `veritas-en:lgpd`, in any mode.

A generic page has no error at all: it simply has no **decision**. Each block is
the category's default, and the whole could be on any competitor's site. This guide
swaps the default for decisions taken from the subject.

It applies to public pages. A system screen (dashboard, signup, table) follows only
[colors](../colors/GUIDE.md), [type-and-spacing](../type-and-spacing/GUIDE.md) and the
stack guide: there the goal is predictability, not personality. In a React Native
app, this guide covers what plays the role of a shop window: welcome, onboarding,
the empty first-launch screen and the store images.

## 1. Start with the content, not the layout

Before any markup, write in plain text:

1. **What only this client has.** List eight to ten concrete facts: the name and
   where it comes from, the place, the real numbers (lead time, price, quantity,
   year), the constraint that defines it, the material, the process, who serves.
   Ask for what is missing instead of inventing it.
2. **What the page needs to make the person do.** One action. It becomes the main
   button, and it is the 10% accent ([colors](../colors/GUIDE.md)).
3. **One idea, in one sentence.** A fact from the list becomes the visual device of
   the whole page: the neighbourhood map becomes the hero's background, the delivery
   schedule becomes the navigation, the price table is itself the highlight. If the
   sentence stays true with a competitor's name in its place, it belongs to the
   category, not the client: go back to the list.
4. **The sections, as arguments.** One line per section: what it claims and which
   fact proves it. A section with no claim goes. That is what breaks the usual
   sequence (hero, logos, three cards, testimonial, pricing, footer).

Write the page's full text at this stage. A layout drawn with placeholder text
accommodates bad text.

## 2. Composition

- **One focal point per section.** Someone looking at the section for two seconds
  knows where to look first. Two elements of the same size competing is the absence
  of a focal point.
- **Varied rhythm.** Neighbouring sections do not repeat the same arrangement.
  Alternate full width and a narrow column, text on the left and a dominant image, a
  dense block and breathing room.
- **Asymmetry with a grid.** A 7/5 or 8/4 column on the 12-column grid, offset,
  instead of centring everything. Asymmetry without a grid is a mess: alignment stays
  on the grid ([type-and-spacing](../type-and-spacing/GUIDE.md)).
- **A grid of identical cards only when the content is a collection of equals**
  (products, posts, plans). Three "benefits" with an icon and two lines are not a
  collection: they are a text nobody wrote.
- **The first screen answers the newcomer's question**: what it is, for whom, and
  the action. In large type, not in a grey subtitle.
- **Contrast of scale.** One element clearly larger than the rest in each section. A
  page where everything is the same size is a page with no hierarchy.

## 3. Images

Order of preference:

1. Photos or material **from the client itself** (the place, the team, the product,
   the software's real interface).
2. An image made for the page (illustration, diagram, an interface built in HTML).
3. An open collection with a licence that allows the use (public domain, CC0,
   CC BY), with the credit on the page.

- A generic stock image (handshake, team smiling at a laptop, blurred city) does not
  come in: it proves nothing.
- An AI-generated image is never passed off as the client's reality (fake product,
  fake team, fake customer).
- Every image has an `alt` that says what it shows to someone who cannot see it; a
  decorative one has `alt=""`. A modern format (AVIF/WebP), declared dimensions, lazy
  loading below the first screen (`next/image` in Next).

## 4. Ornament in moderation

Each effect needs a reason that fits in one sentence. Without a reason, it goes.

- **Gradient**: at most one, and subtle, where it means something (light, sky,
  material). Never the purple-blue hero background.
- **Frosted glass, gloss, glow, coloured shadow**: only if the page's idea is about
  light or glass.
- **Icons**: from one family only, same stroke and size. Emoji in place of icons, no.
- **Badges and tags** ("New", "Beta", a pill above every heading): one, when it is
  true.
- **Social proof** only when true: testimonials, client logos, real numbers and
  ratings, with permission. Inventing proof is forbidden.

## 5. Motion with a purpose

- Motion explains a change (something opened, entered, was saved) or guides the eye
  to the action. Decoration on a loop distracts from reading.
- Duration: 150–300 ms for interface (hover, open, close); up to ~500 ms for a
  section entrance. Exit faster than entrance.
- Animate `transform` and `opacity`; `top`, `width` and `height` make the page janky.
- Respecting `prefers-reduced-motion` is **required**: with it on, a change of
  position becomes a change of opacity or nothing.

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

- The page works and looks finished **without** any animation. A new animation
  library (GSAP, Framer Motion) is a dependency: `veritas-en:principles`.

## 6. Copy

- **Specific beats pretty.** "Delivery within 48 h to Curitiba and its metro area"
  beats "Agile solutions for your business".
- Banned for being empty: "Revolutionize your business", "Take your company to the
  next level", "A complete, innovative solution", "Transform your experience", "The
  future of X is here", "Made for you". If the sentence fits any site, it says nothing
  about this one.
- A heading with a verb and a fact. A button says what happens on click ("Request a
  quote", "See opening hours"), not "Learn more" or "Click here".
- No enthusiastic exclamation marks, no fake names (John Doe, Company X, lorem ipsum)
  in the delivery. Missing example data is flagged for the client to confirm.

## Avoid

- A centred hero with a three-line heading, a grey subtitle and two buttons.
- A row of three cards with an icon and two lines of text.
- A purple-blue gradient, a blurred orb in the background, a glow around the button.
- A pill tag above every heading.
- Emoji as icons; mixed icon families.
- Generic stock photos; an empty phone mockup.
- Every section with the same arrangement and the same spacing.
- Entrance animations on everything, on a loop, or ignoring `prefers-reduced-motion`.
- A catchphrase that fits any company.

## Do

- An idea taken from a client fact, written before the layout.
- One main action per page, with the accent reserved for it.
- One focal point and one contrast of scale per section.
- Sections with different arrangements, on the same grid.
- Images from the client itself, or made for the page.
- Copy with numbers, places, deadlines, names.
- Effects only with a reason; motion that respects the person's preference.

## Check before delivering

- [ ] The page's idea is written in one sentence and does not apply to the competitor.
- [ ] Each section has a claim and a focal point.
- [ ] No neighbouring section repeats the arrangement.
- [ ] No item from the "Avoid" list stayed, or each one that stayed has a reason.
- [ ] Copy without empty sentences; buttons say what they do.
- [ ] Images are real or made for the page, with `alt` and credit.
- [ ] With `prefers-reduced-motion` on, nothing moves without need.
- [ ] Review on the rendered screen done: [design-review](../design-review/GUIDE.md).

## Origin

Veritas skill bank, guide `art-direction` (`direcao-de-arte` in the Portuguese
plugin). Created on 2026-11-12. The house's original text and rules. To write it,
the skills `design-taste-frontend`, `high-end-visual-design`, `minimalist-ui`,
`redesign-existing-projects`, `stitch-design-taste` and `industrial-brutalist-ui`
(Leonxlnx/taste-skill, MIT) and `web-design-guidelines` (Vercel) were read as
reference; no sentence or list of theirs was copied. Full credit: "Inspiração" in the
plugin README.

Corrections go through a PR to the repository, not by editing the local copy.
