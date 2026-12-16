import { endSession } from "../../../../lib/session.js";

export const dynamic = "force-dynamic";

export async function POST() {
  await endSession();
  return Response.json({ success: true, message: "Logged out" });
}
