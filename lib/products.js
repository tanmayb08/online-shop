export const CATEGORIES = ["Electronics", "Books", "Clothing"];

// Product 4 is deliberately out of stock so that error handling can be tested.
export const PRODUCTS = [
  { id: 1, name: "Wireless Headphones", category: "Electronics", price: 2499, stock: 25, icon: "🎧" },
  { id: 2, name: "Smart Watch", category: "Electronics", price: 3999, stock: 10, icon: "⌚" },
  { id: 3, name: "Bluetooth Speaker", category: "Electronics", price: 1799, stock: 15, icon: "🔊" },
  { id: 4, name: "Gaming Console", category: "Electronics", price: 29999, stock: 0, icon: "🎮" },
  { id: 5, name: "JavaScript Basics", category: "Books", price: 499, stock: 50, icon: "📘" },
  { id: 6, name: "Software Testing Guide", category: "Books", price: 649, stock: 30, icon: "📗" },
  { id: 7, name: "Cotton T-Shirt", category: "Clothing", price: 399, stock: 100, icon: "👕" },
  { id: 8, name: "Denim Jacket", category: "Clothing", price: 1999, stock: 20, icon: "🧥" },
];

export const findProduct = (id) => PRODUCTS.find((p) => p.id === Number(id));
