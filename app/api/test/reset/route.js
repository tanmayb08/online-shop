import { resetDb } from "../../../../lib/db.js";
import { send } from "../../../../lib/http.js";

export const dynamic = "force-dynamic";

// Test helper: resets users, carts, orders and stock to the seed data so that
// every Selenium run starts from the same state. Remove this in a real shop.
export async function POST() {
  return send(resetDb());
}
