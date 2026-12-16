"use client";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api, money, notifyUpdate } from "../lib/client.js";

const CATEGORIES = ["All Categories", "Electronics", "Books", "Clothing"];

export default function HomePage() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("All Categories");
  const [products, setProducts] = useState(null);
  const [message, setMessage] = useState(null);

  const load = useCallback(async (query, cat) => {
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (cat && cat !== "All Categories") params.set("category", cat);
    const res = await api(`/api/products?${params.toString()}`);
    setProducts(res.data.products || []);
  }, []);

  useEffect(() => {
    load("", "All Categories");
  }, [load]);

  function onSearch(e) {
    e.preventDefault();
    load(q, category);
  }

  function onCategory(e) {
    setCategory(e.target.value);
    load(q, e.target.value);
  }

  async function addToCart(product) {
    const res = await api("/api/cart", { method: "POST", body: { productId: product.id, quantity: 1 } });
    if (res.status === 401) {
      setMessage({ type: "error", text: "Please log in to add items to your cart" });
      setTimeout(() => router.push("/login"), 1500);
      return;
    }
    setMessage({ type: res.ok ? "success" : "error", text: res.data.message });
    if (res.ok) notifyUpdate();
  }

  return (
    <>
      <h1>Shop Products</h1>

      {message && (
        <div id="message" role="status" className={`msg ${message.type}`}>{message.text}</div>
      )}

      <div className="toolbar">
        <form onSubmit={onSearch}>
          <input
            id="search-input"
            type="text"
            placeholder="Search products..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <button id="search-btn" type="submit" className="btn">Search</button>
        </form>
        <select id="category-select" value={category} onChange={onCategory}>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      {products === null && <p className="muted">Loading products...</p>}
      {products && products.length === 0 && <p id="no-results" className="muted">No products found</p>}

      <div id="product-list" className="grid">
        {(products || []).map((p) => (
          <div key={p.id} className="card product-card" data-product-id={p.id}>
            <div className="icon">{p.icon}</div>
            <h3 className="product-name">{p.name}</h3>
            <div className="muted">{p.category}</div>
            <div className="price">{money(p.price)}</div>
            {p.stock > 0 ? (
              <div className="muted small">In stock: {p.stock}</div>
            ) : (
              <div id={`out-of-stock-${p.id}`} className="badge-out">Out of stock</div>
            )}
            <button
              id={`add-to-cart-${p.id}`}
              className="btn"
              disabled={p.stock <= 0}
              onClick={() => addToCart(p)}
            >
              {p.stock > 0 ? "Add to Cart" : "Unavailable"}
            </button>
          </div>
        ))}
      </div>
    </>
  );
}
