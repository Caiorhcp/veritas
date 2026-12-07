import { createHash, randomBytes } from "node:crypto";
import type { Credentials, User } from "@acme/shared";
import { env } from "@/env";
import { conflict, unauthorized } from "@/lib/errors";
import * as repo from "./repository";

// Usado na verificação quando o e-mail não existe, para o tempo de resposta não revelar quais e-mails existem.
const DUMMY_HASH = await Bun.password.hash("timing-equalizer-not-a-real-password");

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

async function startSession(user: User) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + env.SESSION_TTL_DAYS * 86_400_000);
  await repo.insertSession(hashToken(token), user.id, expiresAt);
  return { user, token, expiresAt };
}

export async function signUp({ email, password }: Credentials) {
  const passwordHash = await Bun.password.hash(password);
  const user = await repo.insertUser(email.toLowerCase(), passwordHash);
  if (!user) throw conflict("An account with this email already exists");
  return startSession(user);
}

export async function signIn({ email, password }: Credentials) {
  const user = await repo.findUserByEmail(email.toLowerCase());
  const ok = await Bun.password.verify(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !ok) throw unauthorized("Invalid email or password");
  return startSession({ id: user.id, email: user.email });
}

export const userForToken = (token: string) => repo.findSessionUser(hashToken(token));

export const signOut = (token: string) => repo.deleteSession(hashToken(token));
