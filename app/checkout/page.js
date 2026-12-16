"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Field from "../../components/Field.js";
import { api, money, notifyUpdate } from "../../lib/client.js";
import { validateShippingAddress } from "../../lib/shop.js";

export default function CheckoutPage() {
  const router = useRouter();
  const [cart, setCart] = useState(null);
  const [needsLogin, setNeedsLogin] = useState(false);
  const [form, setForm] = useState({ fullName: "", address: "", city: "", pincode: "", phone: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));

  useEffect(() => {
    (async () => {
      const res = await api("/api/cart");
      if (res.status === 401) setNeedsLogin(true);
      else setCart(res.data);
    })();
  }, []);

  async function onSubmit(e) {
    e.preventDefault();
    setServerError("");
    const check = validateShippingAddress(form);
    setErrors(check.errors);
    if (!check.valid) return;

    const res = await api("/api/orders", { method: "POST", body: form });
    if (!res.ok) {
      setErrors(res.data.errors || {});
      setServerError(res.data.message);
      return;
    }
    notifyUpdate();
    router.push(`/orders?placed=${res.data.order.id}`);
  }

  if (needsLogin) {
    return <div className="msg error">Please <Link href="/login">log in</Link> to check out.</div>;
  }
  if (!cart) return <p className="muted">Loading...</p>;
  if (cart.items.length === 0) {
    return (
      <div id="checkout-empty" className="msg error">
        Your cart is empty. <Link href="/">Continue shopping</Link>
      </div>
    );
  }

  return (
    <>
      <h1>Checkout</h1>
      {serverError && <div id="checkout-error" className="msg error" role="alert">{serverError}</div>}
      <div className="two-col">
        <form className="card" onSubmit={onSubmit} noValidate>
          <h3 style={{ marginTop: 0 }}>Shipping Details</h3>
          <Field id="ship-name" label="Full name" value={form.fullName} onChange={set("fullName")} error={errors.fullName} />
          <Field id="ship-address" label="Address" value={form.address} onChange={set("address")} error={errors.address} />
          <Field id="ship-city" label="City" value={form.city} onChange={set("city")} error={errors.city} />
          <Field id="ship-pincode" label="Pincode" value={form.pincode} onChange={set("pincode")} error={errors.pincode} />
          <Field id="ship-phone" label="Phone" value={form.phone} onChange={set("phone")} error={errors.phone} />
          <div className="hint">Payment is simulated (sandbox mode). No real payment is taken.</div>
          <button id="place-order" type="submit" className="btn">Place Order</button>
        </form>

        <aside className="card">
          <h3 style={{ marginTop: 0 }}>Your Order</h3>
          {cart.items.map((i) => (
            <div key={i.productId} className="summary-row">
              <span>{i.name} x {i.quantity}</span><span>{money(i.lineTotal)}</span>
            </div>
          ))}
          <div className="summary-row"><span>Shipping</span><span>{cart.shipping === 0 ? "FREE" : money(cart.shipping)}</span></div>
          {cart.discount > 0 && <div className="summary-row"><span>Discount ({cart.coupon})</span><span>-{money(cart.discount)}</span></div>}
          <div className="summary-row total"><span>Total</span><span id="checkout-total" data-value={cart.total}>{money(cart.total)}</span></div>
        </aside>
      </div>
    </>
  );
}
