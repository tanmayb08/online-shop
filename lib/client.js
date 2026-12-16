// Browser-side helpers used by the pages.
export async function api(path, options = {}) {
  const { body, ...rest } = options;
  const res = await fetch(path, {
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    ...rest,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  let data = {};
  try {
    data = await res.json();
  } catch {
    /* empty body */
  }
  return { ok: res.ok, status: res.status, data };
}

// Tells the header (cart count / user name) to refresh itself.
export const notifyUpdate = () => window.dispatchEvent(new Event("shop:update"));

export function money(n) {
  const value = Number(n) || 0;
  return "₹" + value.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
