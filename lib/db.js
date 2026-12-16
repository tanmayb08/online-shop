// In-memory data store + all server-side shopping operations.
// Every function returns { status, body } so the API route files stay tiny.
// Data lives in memory (globalThis) and is reset when the server restarts
// or when POST /api/test/reset is called.

import { createHash } from "node:crypto";
import { PRODUCTS, findProduct } from "./products.js";
import {
  calculateCartTotal,
  calculateShipping,
  applyCouponCode,
  validateRegistrationForm,
  validateShippingAddress,
} from "./shop.js";

const hash = (text) => createHash("sha256").update(String(text)).digest("hex");
const round2 = (n) => Math.round(n * 100) / 100;
const ok = (body, status = 200) => ({ status, body });
const fail = (status, message, extra = {}) => ({ status, body: { success: false, message, ...extra } });

function seed() {
  return {
    users: {
      "demo@shop.com": { name: "Demo User", email: "demo@shop.com", passwordHash: hash("Demo@123") },
    },
    carts: {}, // email -> { items: [{ productId, quantity }], coupon }
    orders: {}, // email -> [order]
    stock: Object.fromEntries(PRODUCTS.map((p) => [p.id, p.stock])),
    nextOrderId: 1001,
  };
}

function state() {
  if (!globalThis.__shopDb) globalThis.__shopDb = seed();
  return globalThis.__shopDb;
}

export function resetDb() {
  globalThis.__shopDb = seed();
  return ok({ success: true, message: "Database reset to seed data" });
}

/* ---------------------------------- Products ---------------------------------- */

export function searchProducts(q, category) {
  const term = String(q || "").trim().toLowerCase();
  const products = PRODUCTS.filter(
    (p) =>
      (!category || category === "All" || p.category === category) &&
      (!term || p.name.toLowerCase().includes(term) || p.category.toLowerCase().includes(term))
  ).map((p) => ({ ...p, stock: state().stock[p.id] }));
  return ok({ success: true, count: products.length, products });
}

/* ------------------------------------ Users ------------------------------------ */

export function getUser(email) {
  const user = state().users[email];
  return user ? { name: user.name, email: user.email } : null;
}

export function registerUser(input = {}) {
  const email = String(input.email || "").trim().toLowerCase();
  const { valid, errors } = validateRegistrationForm({ ...input, email });
  if (!valid) return fail(400, "Please correct the highlighted fields", { errors });
  if (state().users[email]) {
    return fail(409, "An account with this email already exists", { errors: { email: "Email already registered" } });
  }
  state().users[email] = { name: String(input.name).trim(), email, passwordHash: hash(input.password) };
  return ok({ success: true, message: "Registration successful", user: getUser(email) }, 201);
}

export function loginUser({ email, password } = {}) {
  const key = String(email || "").trim().toLowerCase();
  if (!key || !password) return fail(400, "Email and password are required");
  const user = state().users[key];
  if (!user || user.passwordHash !== hash(password)) return fail(401, "Invalid email or password");
  return ok({ success: true, message: "Login successful", user: getUser(key) });
}

/* ------------------------------------- Cart ------------------------------------ */

function cartOf(email) {
  const s = state();
  if (!s.carts[email]) s.carts[email] = { items: [], coupon: null };
  return s.carts[email];
}

export function cartSummary(email) {
  const cart = cartOf(email);
  const items = cart.items.map((line) => {
    const product = findProduct(line.productId);
    return {
      productId: product.id,
      name: product.name,
      icon: product.icon,
      price: product.price,
      quantity: line.quantity,
      lineTotal: round2(product.price * line.quantity),
      stock: state().stock[product.id],
    };
  });
  const subtotal = calculateCartTotal(items);
  if (!items.length) cart.coupon = null;

  let discount = 0;
  if (cart.coupon) {
    const result = applyCouponCode(subtotal, cart.coupon);
    if (result.valid) discount = result.discount;
    else cart.coupon = null; // coupon no longer valid for this cart
  }
  const shipping = calculateShipping(subtotal);
  const total = round2(subtotal - discount + shipping);
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
  return { items, itemCount, subtotal, coupon: cart.coupon, discount, shipping, total };
}

export const getCart = (email) => ok({ success: true, ...cartSummary(email) });

export function addToCart(email, productId, quantity = 1) {
  const product = findProduct(productId);
  if (!product) return fail(404, "Product not found");
  const qty = Number(quantity);
  if (!Number.isInteger(qty) || qty < 1) return fail(400, "Quantity must be a whole number of at least 1");

  const available = state().stock[product.id];
  if (available <= 0) return fail(409, `${product.name} is out of stock`);

  const cart = cartOf(email);
  const line = cart.items.find((i) => i.productId === product.id);
  const newQty = (line ? line.quantity : 0) + qty;
  if (newQty > available) return fail(409, `Only ${available} unit(s) of ${product.name} available`);

  if (line) line.quantity = newQty;
  else cart.items.push({ productId: product.id, quantity: qty });
  return ok({ success: true, message: `${product.name} added to cart`, ...cartSummary(email) });
}

export function setCartQuantity(email, productId, quantity) {
  const product = findProduct(productId);
  if (!product) return fail(404, "Product not found");
  const cart = cartOf(email);
  const line = cart.items.find((i) => i.productId === product.id);
  if (!line) return fail(404, "Item is not in the cart");

  const qty = Number(quantity);
  if (!Number.isInteger(qty) || qty < 0) return fail(400, "Quantity must be a whole number (0 removes the item)");

  if (qty === 0) {
    cart.items = cart.items.filter((i) => i.productId !== product.id);
    return ok({ success: true, message: `${product.name} removed from cart`, ...cartSummary(email) });
  }
  if (qty > state().stock[product.id]) {
    return fail(409, `Only ${state().stock[product.id]} unit(s) of ${product.name} available`);
  }
  line.quantity = qty;
  return ok({ success: true, message: "Cart updated", ...cartSummary(email) });
}

export const removeFromCart = (email, productId) => setCartQuantity(email, productId, 0);

export function applyCoupon(email, code) {
  const before = cartSummary(email);
  if (!before.items.length) return fail(400, "Your cart is empty");
  const result = applyCouponCode(before.subtotal, code);
  if (!result.valid) return fail(400, result.message, { ...before });
  cartOf(email).coupon = String(code).trim().toUpperCase();
  return ok({ success: true, message: result.message, ...cartSummary(email) });
}

/* ------------------------------------ Orders ----------------------------------- */

export function placeOrder(email, shipping = {}) {
  const s = state();
  const cart = cartOf(email);
  if (!cart.items.length) return fail(400, "Your cart is empty");

  const check = validateShippingAddress(shipping);
  if (!check.valid) return fail(400, "Please correct the shipping details", { errors: check.errors });

  for (const line of cart.items) {
    const product = findProduct(line.productId);
    if (s.stock[product.id] < line.quantity) {
      return fail(409, `${product.name} is no longer available in the requested quantity`);
    }
  }

  const summary = cartSummary(email);
  const order = {
    id: `ORD-${s.nextOrderId++}`,
    createdAt: new Date().toISOString(),
    status: "Confirmed",
    payment: "Sandbox (simulated)",
    items: summary.items.map(({ productId, name, price, quantity, lineTotal }) => ({
      productId, name, price, quantity, lineTotal,
    })),
    subtotal: summary.subtotal,
    coupon: summary.coupon,
    discount: summary.discount,
    shipping: summary.shipping,
    total: summary.total,
    shippingAddress: {
      fullName: shipping.fullName.trim(),
      address: shipping.address.trim(),
      city: shipping.city.trim(),
      pincode: String(shipping.pincode).trim(),
      phone: String(shipping.phone).trim(),
    },
  };

  for (const line of cart.items) s.stock[line.productId] -= line.quantity;
  s.carts[email] = { items: [], coupon: null };
  if (!s.orders[email]) s.orders[email] = [];
  s.orders[email].unshift(order); // newest first
  return ok({ success: true, message: "Order placed successfully", order }, 201);
}

export const getOrders = (email) => ok({ success: true, orders: state().orders[email] || [] });
