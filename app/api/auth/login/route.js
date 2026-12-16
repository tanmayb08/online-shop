import { loginUser } from "../../../../lib/db.js";
import { startSession } from "../../../../lib/session.js";
import { send, readJson } from "../../../../lib/http.js";

export const dynamic = "force-dynamic";

export async function POST(request) {
  const result = loginUser(await readJson(request));
  if (result.status === 200) await startSession(result.body.user.email);
  return send(result);
}
