# Architecture

1. **GOAL OF THE GENERATION:** create a NAVIGABLE skeleton — routes working, the base layout rendering, an example API call and an example of global state already wired. Do not implement the user's specific business rules.
2. **DOCUMENTATION:** always generate/update README.md and respect the CLAUDE.md already in the project.
3. **STRUCTURE (required, do not create alternatives):** Follow the ATOMIC DESIGN pattern strictly. Use the folders `src/components/atoms` (buttons, inputs, labels, icons — componentize everything, button sizes included), `src/components/molecules` (groups of atoms), `src/components/organisms` (complex sections), `src/components/templates` (page layouts), `src/pages` (screens), `src/routes`, `src/context`, `src/hooks`, `src/services`, `src/store`, `src/types`. This structure works as one large design library.
4. **ROUTING:** centralize every route definition in `src/routes/AppRoutes.tsx`, imported only once in `main.tsx`.
5. **FILES:** always `.tsx` for files that return JSX, `.ts` for pure logic.
6. **IMPORTS:** always use the `@/` alias (already configured in vite.config.ts and tsconfig.app.json). Never use relative paths like `../../../`.
