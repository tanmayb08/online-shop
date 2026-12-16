import { searchProducts } from "../../../lib/db.js";
import { send } from "../../../lib/http.js";

export const dynamic = "force-dynamic";

export async function GET(request) {
  const params = new URL(request.url).searchParams;
  return send(searchProducts(params.get("q"), params.get("category")));
}
