"use client";
import { useState } from "react";
import Link from "next/link";
import Field from "../../components/Field.js";
import { api } from "../../lib/client.js";
import { validateRegistrationForm } from "../../lib/shop.js";

export default function RegisterPage() {
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);
  const [serverError, setServerError] = useState("");
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));

  async function onSubmit(e) {
    e.preventDefault();
    setServerError("");
    setSuccess(false);

    const check = validateRegistrationForm(form);
    setErrors(check.errors);
    if (!check.valid) return;

    const res = await api("/api/auth/register", { method: "POST", body: form });
    if (!res.ok) {
      setErrors(res.data.errors || {});
      setServerError(res.data.message || "Registration failed");
      return;
    }
    setSuccess(true);
  }

  return (
    <div className="card form-card">
      <h1>Create Account</h1>
      {success && (
        <div id="reg-success" className="msg success" role="status">
          Registration successful! <Link id="go-login" href="/login">Go to login</Link>
        </div>
      )}
      {serverError && <div id="reg-error" className="msg error" role="alert">{serverError}</div>}
      <form onSubmit={onSubmit} noValidate>
        <Field id="reg-name" label="Full name" value={form.name} onChange={set("name")} error={errors.name} />
        <Field id="reg-email" label="Email" type="email" value={form.email} onChange={set("email")} error={errors.email} />
        <Field id="reg-password" label="Password" type="password" value={form.password} onChange={set("password")} error={errors.password} />
        <Field id="reg-confirm" label="Confirm password" type="password" value={form.confirmPassword} onChange={set("confirmPassword")} error={errors.confirmPassword} />
        <button id="reg-submit" type="submit" className="btn">Register</button>
      </form>
      <p className="small muted">
        Already registered? <Link href="/login">Login</Link>
      </p>
    </div>
  );
}
