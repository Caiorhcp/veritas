import Link from "next/link";

export default function HomePage() {
  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-16">
      <h1 className="text-3xl font-semibold">Starter</h1>
      <p className="text-lg text-fg-muted">Sign in to manage your projects.</p>
      <div className="flex gap-3">
        <Link className="rounded-md bg-primary px-4 py-2.5 text-on-primary" href="/sign-in">
          Sign in
        </Link>
        <Link className="rounded-md border border-border px-4 py-2.5" href="/sign-up">
          Create account
        </Link>
      </div>
    </main>
  );
}
