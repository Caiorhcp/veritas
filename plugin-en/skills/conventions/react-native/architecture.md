# React Native — structure and architecture

Detail of the conventions described in `GUIDE.md`. Loads on demand.

## Structure

Follow the Expo Router pattern (file based) or group screens in `src/screens/` if
you use plain React Navigation.

## Isolation

Follow the ATOMIC DESIGN pattern strictly in the `src/components/` folder: `atoms`
(buttons, inputs, labels, icons — componentize everything, sizes included),
`molecules`, `organisms`, `templates`. Keep business rules in `src/hooks/` or
`src/services/`. This structure works as one large design library.

## Assets

Static files (fonts, images) must be centralized in the `assets/` folder.
