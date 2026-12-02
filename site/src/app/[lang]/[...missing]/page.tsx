import { notFound } from "next/navigation";

// Qualquer caminho sem rota cai aqui e mostra o not-found do idioma, não o 404 padrão do Next.
export const dynamicParams = true;

export default function Missing() {
  notFound();
}
