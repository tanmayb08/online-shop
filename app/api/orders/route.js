import { getOrders, placeOrder } from "../../../lib/db.js";
import { currentEmail } from "../../../lib/session.js";
import { send, unauthorized, readJson } from "../../../lib/http.js";

export const dynamic = "force-dynamic";

// GET /api/orders -> order history of the logged-in user
export async function GET() {
  const email = await currentEmail();
  return email ? send(getOrders(email)) : unauthorized();
}

// POST /api/orders { fullName, address, city, pincode, phone } -> place order (payment is simulated)
export async function POST(request) {
  const email = await currentEmail();
  if (!email) return unauthorized();
  return send(placeOrder(email, await readJson(request)));
}
