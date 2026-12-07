import { Navigate, Outlet, useLocation } from "react-router";
import { useMe } from "./api";

// UX only: the API checks the session on every request; this just avoids rendering a page that will 401.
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
