import { registerUser } from "../../../../lib/db.js";
import { send, readJson } from "../../../../lib/http.js";

export const dynamic = "force-dynamic";

export async function POST(request) {
  return send(registerUser(await readJson(request)));
}
