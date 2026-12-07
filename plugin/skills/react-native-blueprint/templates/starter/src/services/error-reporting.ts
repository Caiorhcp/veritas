// O único lugar por onde erros saem do app. Troque o corpo por Sentry (ou outro provedor)
// sem mexer em quem chama: veja references/release-and-operations.md.
export function reportError(error: unknown, context?: Record<string, string>) {
  if (__DEV__) {
    console.error("[reportError]", error, context);
    return;
  }
  // Produção: envie ao provedor. Nunca anexe tokens, senhas ou valores de formulário.
}
