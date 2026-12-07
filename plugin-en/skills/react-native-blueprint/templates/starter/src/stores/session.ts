import { create } from "zustand";

// Client state only: whether a session exists. Tokens never go in a store.
type Status = "restoring" | "signedIn" | "signedOut";

type SessionState = {
  status: Status;
  setStatus: (status: Status) => void;
};

export const useSession = create<SessionState>()((set) => ({
  status: "restoring",
  setStatus: (status) => set({ status }),
}));
