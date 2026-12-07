# Atomic Design — organizing components

> **Existing project?** These conventions apply to new code and to remodels. In
> a legacy system, a client's or another team's, the project's architecture
> rules: before the first change, follow `veritas-en:existing-project`.
>
> **Personal data?** Code that touches CPF, contact details, health, financial
> data or credentials, and every log, export or integration, also follows
> `veritas-en:lgpd`, in any mode.

Applies to every house front end: Vite, Next.js and React Native.

**Django templates** (rendered on the server): the levels and the rules are the
same, but the folders, the way components are called and the CSS change. Read
[`django.md`](django.md).

## The question the folder answers

Every component answers one question: **what does it depend on?** That, and not
its size, decides where it lives.

```
src/components/
  atoms/        # depends on no other component of ours
  molecules/    # composes atoms
  organisms/    # composes molecules and atoms; may hold state and fetch data
  templates/    # the screen's skeleton, with no real data
src/pages/      # template + data; it is what the route renders
```

## The levels

**Atom** — the smallest useful piece. Button, input, label, icon, avatar. It
imports no other component of ours. It knows nothing about the domain: an atom is
not called `SaveCustomerButton`, it is called `Button`.

**Molecule** — a handful of atoms with a single purpose. A search field (label +
input + button), a list item, a simple card. It still does not fetch data.

**Organism** — a piece of the interface that stands on its own. Header, signup
form, table with pagination. It may have its own state and call a service.

**Template** — the screen without content. It defines the arrangement — where the
header goes, where the list comes in — with props in place of data.

**Page** — the filled-in template. It fetches the data, handles loading and
errors, and hands it to the template. It is the only layer that knows the route.

**Tokens** — below the atoms. Colour, text size, space, radius and shadow, defined
once (`@theme`, `:root`, a `theme` object in RN, `base.html` in Django). They are
not components: they are what atoms consume. How to build them:
[colors](../colors/GUIDE.md) and [type-and-spacing](../type-and-spacing/GUIDE.md).

## Rules (violation = error)

- **A component consumes tokens, never raw values.** A hex, `rgb()`, a loose `px`,
  a framework colour class (`bg-blue-600`) or an arbitrary value (`p-[13px]`)
  inside an atom, molecule or organism is an error: the value becomes a token
  first. Before delivering the screen: [design-review](../design-review/GUIDE.md).

- **Dependency always points down.** An atom never imports a molecule, a molecule
  never imports an organism. If it needed to, the component is at the wrong level.
- **An atom does not know the domain.** No `CustomerCard` in `atoms/`. If the name
  needs a business noun, it is a molecule or above.
- **Data fetching only in an organism or a page.** Atoms and molecules receive
  props — that is what keeps them testable and reusable.
- **A template has no real data.** If you needed a `useEffect` in the template,
  that is a page.
- **A component responds to its own space, not to the window.** What changes shape
  with the width of the place it sits in uses a container query
  ([responsiveness](../responsiveness/GUIDE.md)).
- **Do not create the level in advance.** A component used on one screen starts
  inside that page; it moves up to `organisms/` when a second screen needs it. A
  folder full of components with one use each is cost with no return.

## Where this usually goes wrong

**The organism that became a page.** If an organism fetches data, controls the
route and decides the layout, it is a page with the wrong name. Symptom: too many
props and chained `useEffect`s.

**The atom that grew.** A `Button` with fifteen variants by boolean prop is no
longer an atom, it is three components in disguise. Symptom: an `if` on a prop
inside the render. If `vercel-composition-patterns` is installed, load it to take
it apart: it decides the technique, this guide decides which level each part lives
at. The other outside skills: [outside-skills.md](outside-skills.md).

**A molecule that only exists to wrap an atom.** If it adds no behaviour or
composition, delete it and use the atom directly.

## React Native

The same five levels. Only the vocabulary of the bottom layer changes: atoms are
`View`, `Text`, `TouchableOpacity` instead of HTML elements. The dependency rule is
identical.

## Origin

Veritas skill bank, guide `atomic-design`. Brad Frost's original method; the folder
names and the rules above are the application the house chose.

Corrections go through a PR to the repository, not by editing the local copy.
