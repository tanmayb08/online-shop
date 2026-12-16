"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Field from "../../components/Field.js";
import { api, notifyUpdate } from "../../lib/client.js";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    if (!email.trim() || !password) {
      setError("Email and password are required");
      return;
    }
    setBusy(true);
    const res = await api("/api/auth/login", { method: "POST", body: { email, password } });
    setBusy(false);
    if (!res.ok) {
      setError(res.data.message || "Login failed");
      return;
    }
    notifyUpdate();
    router.push("/");
  }

  return (
    <div className="card form-card">
      <h1>Login</h1>
      <div className="hint">Demo account: demo@shop.com / Demo@123</div>
      {error && <div id="login-error" className="msg error" role="alert">{error}</div>}
      <form onSubmit={onSubmit} noValidate>
        <Field id="login-email" label="Email" type="email" value={email} onChange={setEmail} placeholder="you@example.com" />
        <Field id="login-password" label="Password" type="password" value={password} onChange={setPassword} />
        <button id="login-submit" type="submit" className="btn" disabled={busy}>Login</button>
      </form>
      <p className="small muted">
        New customer? <Link href="/register">Create an account</Link>
      </p>
    </div>
  );
}
