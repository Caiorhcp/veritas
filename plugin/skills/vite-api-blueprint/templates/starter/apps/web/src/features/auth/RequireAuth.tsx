import { Navigate, Outlet, useLocation } from "react-router";
import { useMe } from "./api";

// Só UX: a API confere a sessão em toda requisição; isto só evita renderizar uma página que vai dar 401.
export function RequireAuth() {
  const me = useMe();
  const location = useLocation();
  if (me.isPending) return <p className="p-8 text-muted">Loading…</p>;
  if (me.isError)
    return (
      <p role="alert" className="p-8 text-danger">
        Could not reach the server.
      </p>
    );
  if (!me.data) return <Navigate to="/sign-in" replace state={{ from: location.pathname }} />;
  return <Outlet />;
}
