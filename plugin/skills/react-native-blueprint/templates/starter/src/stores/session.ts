import { create } from "zustand";

// Só estado do cliente: se existe sessão. Token nunca vai para store.
type Status = "restoring" | "signedIn" | "signedOut";

type SessionState = {
  status: Status;
  setStatus: (status: Status) => void;
};

export const useSession = create<SessionState>()((set) => ({
  status: "restoring",
  setStatus: (status) => set({ status }),
}));
