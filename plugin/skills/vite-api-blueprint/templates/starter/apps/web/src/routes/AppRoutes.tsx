import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router";
import { ThemeToggle } from "@/components/molecules/ThemeToggle";
import { AppShell } from "@/components/templates/AppShell";
import { RequireAuth } from "@/features/auth/RequireAuth";
import { UserMenu } from "@/features/auth/UserMenu";
import { AuthPage } from "@/pages/AuthPage";
import { useApplyTheme } from "@/store/theme";

// Páginas logadas carregam em chunks separados; a página de login fica no bundle principal.
const ProjectsPage = lazy(() =>
  import("@/pages/ProjectsPage").then((m) => ({ default: m.ProjectsPage })),
);

export function AppRoutes() {
  useApplyTheme();
  return (
    <Suspense fallback={<p className="p-8 text-muted">Loading…</p>}>
      <Routes>
        <Route path="/sign-in" element={<AuthPage mode="sign-in" />} />
        <Route path="/sign-up" element={<AuthPage mode="sign-up" />} />
        <Route element={<RequireAuth />}>
          <Route
            element={
              <AppShell
                actions={
                  <>
                    <ThemeToggle />
                    <UserMenu />
                  </>
                }
              />
            }
          >
            <Route path="/projects" element={<ProjectsPage />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/projects" replace />} />
      </Routes>
    </Suspense>
  );
}
