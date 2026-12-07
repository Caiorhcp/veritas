import { useNavigate } from "react-router";
import { Button } from "@/components/atoms/Button";
import { useMe, useSignOut } from "./api";

export function UserMenu() {
  const me = useMe();
  const signOut = useSignOut();
  const navigate = useNavigate();
  return (
    <>
      <span className="hidden text-sm text-muted sm:inline">{me.data?.email}</span>
      <Button
        variant="secondary"
        disabled={signOut.isPending}
        onClick={() =>
          signOut.mutate(undefined, { onSuccess: () => navigate("/sign-in", { replace: true }) })
        }
      >
        Sign out
      </Button>
    </>
  );
}
