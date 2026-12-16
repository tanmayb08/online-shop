import { applyCoupon } from "../../../../lib/db.js";
import { currentEmail } from "../../../../lib/session.js";
import { send, unauthorized, readJson } from "../../../../lib/http.js";

export const dynamic = "force-dynamic";

// POST /api/cart/coupon { code }
export async function POST(request) {
  const email = await currentEmail();
  if (!email) return unauthorized();
  const { code } = await readJson(request);
  return send(applyCoupon(email, code));
}
