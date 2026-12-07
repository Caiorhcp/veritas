# React Native — house conventions

> **Existing project?** These conventions apply to new code and to remodels. In
> a legacy system, a client's or another team's, the project's architecture
> rules: before the first change, follow `veritas-en:existing-project`.
>
> **Personal data?** Code that touches CPF, contact details, health, financial
> data or credentials, and every log, export or integration, also follows
> `veritas-en:lgpd`, in any mode.

## Philosophy

Functional Components and Hooks. Avoid web dependencies (DOM).

## Technologies

- **Navigation**: React Navigation (with TypeScript)
- **UI**: NativeWind (Tailwind) or native StyleSheet
- **Global state**: Zustand
- **Local storage**: AsyncStorage or react-native-mmkv

## Prohibitions (violation = error)

- **NATIVE UI** — Never use HTML tags (`div`, `span`, `p`). Use strictly React
  Native components (`View`, `Text`, `TouchableOpacity`, `ScrollView`).
- **STYLING** — If you use Tailwind (NativeWind), use the `className` property.
  Otherwise, prefer `StyleSheet.create` over plain inline styles.
- **RESPONSIVENESS** — Always account for safe areas with `SafeAreaView` and use
  flexbox for adaptive layouts.
- **PERFORMANCE** — Avoid heavy inline functions in `render`/`return` so as not to
  trigger needless re-renders in lists (`FlatList`).

## Outside skills

If they are installed, load them without waiting to be asked:

- List, animation, performance or native module → `vercel-react-native-skills`
- Too many boolean props, a reusable component → `vercel-composition-patterns`

They decide tactics; stack, libraries and folders belong to this guide. **In a
conflict, this one wins**: a new library they suggest goes through
`veritas-en:principles`. What never comes in by itself:
[outside-skills.md](../atomic-design/outside-skills.md).

## Additional resources

- Structure and architecture: [architecture.md](architecture.md)

## Origin

Ported from `scaffold/stacks/react_native.py` in Veritas v1, where it lived as a
string inside Python.
