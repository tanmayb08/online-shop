"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { api, money } from "../../lib/client.js";

export default function OrdersPage() {
  const [orders, setOrders] = useState(null);
  const [needsLogin, setNeedsLogin] = useState(false);
  const [placed, setPlaced] = useState("");

  useEffect(() => {
    setPlaced(new URLSearchParams(window.location.search).get("placed") || "");
    (async () => {
      const res = await api("/api/orders");
      if (res.status === 401) setNeedsLogin(true);
      else setOrders(res.data.orders || []);
    })();
  }, []);

  if (needsLogin) {
    return <div className="msg error">Please <Link href="/login">log in</Link> to see your orders.</div>;
  }
  if (!orders) return <p className="muted">Loading orders...</p>;

  return (
    <>
      <h1>My Orders</h1>
      {placed && (
        <div id="order-success" className="msg success" role="status">
          Order placed successfully! Your order number is {placed}.
        </div>
      )}
      {orders.length === 0 && <div id="no-orders" className="card">You have not placed any orders yet.</div>}

      {orders.map((o) => (
        <div key={o.id} className="card order-row" data-order-id={o.id}>
          <div className="order-head">
            <span id={`order-id-${o.id}`}>{o.id}</span>
            <span className="status">{o.status}</span>
            <span className="order-total" data-value={o.total}>{money(o.total)}</span>
          </div>
          <div className="small muted">
            Placed on {new Date(o.createdAt).toLocaleString("en-IN")} | Payment: {o.payment}
          </div>
          <ul>
            {o.items.map((i) => (
              <li key={i.productId}>{i.name} x {i.quantity} - {money(i.lineTotal)}</li>
            ))}
          </ul>
          <div className="small muted">
            Ship to: {o.shippingAddress.fullName}, {o.shippingAddress.address}, {o.shippingAddress.city} - {o.shippingAddress.pincode}
          </div>
        </div>
      ))}
    </>
  );
}
