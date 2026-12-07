import Link from "next/link";
import { Button } from "@/components/atoms/button";
import { signOutAction } from "@/features/auth/actions";

// Static shell for signed-in pages. It reads no session: each page checks
// auth itself (requireUser), because layouts do not re-run on navigation.
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh">
      <header className="border-b border-border bg-surface">
        <nav aria-label="Main" className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
          <Link href="/projects" className="font-semibold">
            Starter
          </Link>
          <form action={signOutAction}>
            <Button type="submit" variant="ghost">
              Sign out
            </Button>
          </form>
        </nav>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-10">{children}</main>
    </div>
  );
}
