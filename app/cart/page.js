"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { api, money, notifyUpdate } from "../../lib/client.js";

export default function CartPage() {
  const [cart, setCart] = useState(null);
  const [needsLogin, setNeedsLogin] = useState(false);
  const [coupon, setCoupon] = useState("");
  const [couponMsg, setCouponMsg] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const res = await api("/api/cart");
    if (res.status === 401) setNeedsLogin(true);
    else setCart(res.data);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function change(productId, quantity) {
    setError("");
    const res = await api("/api/cart", { method: "PATCH", body: { productId, quantity } });
    if (res.ok) {
      setCart(res.data);
      notifyUpdate();
    } else {
      setError(res.data.message);
    }
  }

  async function remove(productId) {
    setError("");
    const res = await api(`/api/cart?productId=${productId}`, { method: "DELETE" });
    if (res.ok) {
      setCart(res.data);
      setCouponMsg(null);
      notifyUpdate();
    } else {
      setError(res.data.message);
    }
  }

  async function applyCoupon() {
    const res = await api("/api/cart/coupon", { method: "POST", body: { code: coupon } });
    setCouponMsg({ type: res.ok ? "success" : "error", text: res.data.message });
    if (res.ok) setCart(res.data);
  }

  if (needsLogin) {
    return (
      <div id="cart-login-required" className="msg error">
        Please <Link href="/login">log in</Link> to view your cart.
      </div>
    );
  }
  if (!cart) return <p className="muted">Loading cart...</p>;

  return (
    <>
      <h1>Shopping Cart</h1>
      {error && <div id="cart-error" className="msg error" role="alert">{error}</div>}

      {cart.items.length === 0 ? (
        <div id="cart-empty" className="card">
          <p>Your cart is empty.</p>
          <Link href="/" className="btn">Continue shopping</Link>
        </div>
      ) : (
        <div className="two-col">
          <div className="table-wrap">
            <table id="cart-table">
              <thead>
                <tr><th>Product</th><th>Price</th><th>Quantity</th><th>Total</th><th></th></tr>
              </thead>
              <tbody>
                {cart.items.map((item) => (
                  <tr key={item.productId} className="cart-row" data-product-id={item.productId}>
                    <td>{item.icon} {item.name}</td>
                    <td>{money(item.price)}</td>
                    <td>
                      <span className="qty-box">
                        <button id={`dec-${item.productId}`} className="btn secondary small" onClick={() => change(item.productId, item.quantity - 1)}>-</button>
                        <span id={`qty-${item.productId}`} className="qty">{item.quantity}</span>
                        <button id={`inc-${item.productId}`} className="btn secondary small" onClick={() => change(item.productId, item.quantity + 1)}>+</button>
                      </span>
                    </td>
                    <td id={`line-total-${item.productId}`} data-value={item.lineTotal}>{money(item.lineTotal)}</td>
                    <td><button id={`remove-${item.productId}`} className="btn danger small" onClick={() => remove(item.productId)}>Remove</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <aside className="card">
            <h3 style={{ marginTop: 0 }}>Order Summary</h3>
            <div className="coupon-box">
              <input id="coupon-input" type="text" placeholder="Coupon code" value={coupon} onChange={(e) => setCoupon(e.target.value)} />
              <button id="apply-coupon" className="btn secondary" onClick={applyCoupon}>Apply</button>
            </div>
            {couponMsg && <div id="coupon-message" className={`msg ${couponMsg.type}`}>{couponMsg.text}</div>}
            <div className="small muted" style={{ marginBottom: 8 }}>Try: SAVE10, FLAT50, WELCOME20</div>

            <div className="summary-row"><span>Subtotal</span><span id="subtotal" data-value={cart.subtotal}>{money(cart.subtotal)}</span></div>
            {cart.discount > 0 && (
              <div className="summary-row" id="discount-row"><span>Discount ({cart.coupon})</span><span id="discount" data-value={cart.discount}>-{money(cart.discount)}</span></div>
            )}
            <div className="summary-row"><span>Shipping</span><span id="shipping" data-value={cart.shipping}>{cart.shipping === 0 ? "FREE" : money(cart.shipping)}</span></div>
            <div className="summary-row total"><span>Total</span><span id="grand-total" data-value={cart.total}>{money(cart.total)}</span></div>
            <Link id="checkout-btn" href="/checkout" className="btn" style={{ display: "block", marginTop: 14 }}>Proceed to Checkout</Link>
          </aside>
        </div>
      )}
    </>
  );
}
