"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api, notifyUpdate } from "../lib/client.js";

export default function Header() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [count, setCount] = useState(0);

  const refresh = useCallback(async () => {
    const me = await api("/api/auth/me");
    const current = me.data.user || null;
    setUser(current);
    if (current) {
      const cart = await api("/api/cart");
      setCount(cart.data.itemCount || 0);
    } else {
      setCount(0);
    }
  }, []);

  useEffect(() => {
    refresh();
    window.addEventListener("shop:update", refresh);
    return () => window.removeEventListener("shop:update", refresh);
  }, [refresh]);

  async function logout() {
    await api("/api/auth/logout", { method: "POST" });
    notifyUpdate();
    router.push("/login");
  }

  return (
    <header className="header">
      <div className="header-inner">
        <Link href="/" className="brand" id="brand">🛍️ ShopEasy</Link>
        <nav className="nav">
          <Link href="/" id="nav-home">Home</Link>
          <Link href="/cart" id="nav-cart">
            Cart<span id="cart-count" className="cart-badge">{count}</span>
          </Link>
          {user && <Link href="/orders" id="nav-orders">My Orders</Link>}
          {user ? (
            <>
              <span id="user-email" className="user-chip">{user.email}</span>
              <button id="nav-logout" className="link-btn" onClick={logout}>Logout</button>
            </>
          ) : (
            <>
              <Link href="/login" id="nav-login">Login</Link>
              <Link href="/register" id="nav-register">Register</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
