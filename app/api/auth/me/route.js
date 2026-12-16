import { getUser } from "../../../../lib/db.js";
import { currentEmail } from "../../../../lib/session.js";

export const dynamic = "force-dynamic";

export async function GET() {
  const email = await currentEmail();
  return Response.json({ success: true, user: email ? getUser(email) : null });
}
