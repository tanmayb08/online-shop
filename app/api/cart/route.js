import { getCart, addToCart, setCartQuantity, removeFromCart } from "../../../lib/db.js";
import { currentEmail } from "../../../lib/session.js";
import { send, unauthorized, readJson } from "../../../lib/http.js";

export const dynamic = "force-dynamic";

// GET /api/cart                         -> current cart with totals
export async function GET() {
  const email = await currentEmail();
  return email ? send(getCart(email)) : unauthorized();
}

// POST /api/cart  { productId, quantity } -> add item to cart
export async function POST(request) {
  const email = await currentEmail();
  if (!email) return unauthorized();
  const { productId, quantity } = await readJson(request);
  return send(addToCart(email, productId, quantity === undefined ? 1 : quantity));
}

// PATCH /api/cart { productId, quantity } -> set quantity (0 removes)
export async function PATCH(request) {
  const email = await currentEmail();
  if (!email) return unauthorized();
  const { productId, quantity } = await readJson(request);
  return send(setCartQuantity(email, productId, quantity));
}

// DELETE /api/cart?productId=1            -> remove item
export async function DELETE(request) {
  const email = await currentEmail();
  if (!email) return unauthorized();
  const productId = new URL(request.url).searchParams.get("productId");
  return send(removeFromCart(email, productId));
}
