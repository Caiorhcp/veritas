"use client";

import { useEffect } from "react";
import { Button } from "@/components/atoms/button";

// Route-level boundary for unexpected errors. The message shown is generic;
// the digest links what the user saw to the server log line.
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto flex max-w-md flex-col gap-4 px-4 py-16">
      <h1 className="text-2xl font-semibold">Something went wrong</h1>
      <p className="text-fg-muted">Try again. If it keeps happening, contact support{error.digest ? ` with code ${error.digest}` : ""}.</p>
      <Button onClick={reset} className="self-start">
        Try again
      </Button>
    </main>
  );
}
