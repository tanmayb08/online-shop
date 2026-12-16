// Very small cookie session for the demo app (cookie holds the user's email).
// NOTE: fine for a college testing project, NOT secure enough for a real shop.
import { cookies } from "next/headers";
import { getUser } from "./db.js";

export async function currentEmail() {
  const store = await cookies();
  const value = store.get("session")?.value;
  return value && getUser(value) ? value : null;
}

export async function startSession(email) {
  const store = await cookies();
  store.set("session", email, { httpOnly: true, sameSite: "lax", path: "/" });
}

export async function endSession() {
  const store = await cookies();
  store.delete("session");
}
