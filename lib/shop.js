// Pure business-logic functions. These are the 4 units covered by Jest (UC-001 .. UC-004).

export const FREE_SHIPPING_THRESHOLD = 1000;
export const SHIPPING_CHARGE = 50;

// Coupons: type "percent" or "flat". OLD2020 is expired on purpose.
export const COUPONS = {
  SAVE10: { type: "percent", value: 10, minTotal: 0, expires: "2099-12-31" },
  WELCOME20: { type: "percent", value: 20, minTotal: 500, expires: "2099-12-31" },
  FLAT50: { type: "flat", value: 50, minTotal: 300, expires: "2099-12-31" },
  OLD2020: { type: "percent", value: 15, minTotal: 0, expires: "2020-12-31" },
};

const rupees = (n) => `Rs.${Number(n).toFixed(2)}`;

/** UC-001: total of all items (price x quantity). Works in paise to avoid floating point errors. */
export function calculateCartTotal(items) {
  if (!Array.isArray(items)) throw new TypeError("items must be an array");
  let paise = 0;
  for (const item of items) {
    const price = Number(item.price);
    const quantity = Number(item.quantity);
    if (!Number.isFinite(price) || price < 0) throw new Error("Invalid price");
    if (!Number.isInteger(quantity) || quantity < 0) throw new Error("Invalid quantity");
    paise += Math.round(price * 100) * quantity;
  }
  return paise / 100;
}

/** Shipping is free for orders of Rs.1000 or more (and for an empty cart). */
export function calculateShipping(subtotal) {
  return subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_CHARGE;
}

/** UC-002: validates a coupon and returns the discount. `today` can be injected for testing. */
export function applyCouponCode(total, code, today = new Date()) {
  const key = String(code || "").trim().toUpperCase();
  const base = { valid: false, discount: 0, newTotal: total };

  if (!key) return { ...base, message: "Enter a coupon code" };

  const coupon = COUPONS[key];
  if (!coupon) return { ...base, message: "Invalid coupon code" };

  if (today > new Date(`${coupon.expires}T23:59:59`)) {
    return { ...base, message: "Coupon has expired" };
  }
  if (total < coupon.minTotal) {
    return { ...base, message: `Minimum order of ${rupees(coupon.minTotal)} required for this coupon` };
  }

  const discount =
    coupon.type === "percent" ? Math.round(total * coupon.value) / 100 : Math.min(coupon.value, total);
  const newTotal = Math.round((total - discount) * 100) / 100;
  return { valid: true, discount, newTotal, message: `Coupon ${key} applied! You saved ${rupees(discount)}` };
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** UC-003: registration form validation. Returns { valid, errors }. */
export function validateRegistrationForm({ name, email, password, confirmPassword } = {}) {
  const errors = {};
  if (String(name || "").trim().length < 2) {
    errors.name = "Name must be at least 2 characters";
  }
  if (!EMAIL_PATTERN.test(String(email || "").trim())) {
    errors.email = "Enter a valid email address";
  }
  const pw = String(password || "");
  if (pw.length < 8 || !/[A-Z]/.test(pw) || !/[a-z]/.test(pw) || !/\d/.test(pw)) {
    errors.password = "Weak password: use 8+ characters with upper case, lower case and a number";
  }
  if (confirmPassword !== password) {
    errors.confirmPassword = "Passwords do not match";
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

/** UC-004: shipping address validation. Returns { valid, errors }. */
export function validateShippingAddress({ fullName, address, city, pincode, phone } = {}) {
  const errors = {};
  if (!String(fullName || "").trim()) errors.fullName = "Full name is required";
  if (!String(address || "").trim()) errors.address = "Address is required";
  if (!String(city || "").trim()) errors.city = "City is required";

  if (!String(pincode || "").trim()) errors.pincode = "Pincode is required";
  else if (!/^\d{6}$/.test(String(pincode).trim())) errors.pincode = "Pincode must be 6 digits";

  if (!String(phone || "").trim()) errors.phone = "Phone number is required";
  else if (!/^[6-9]\d{9}$/.test(String(phone).trim())) errors.phone = "Enter a valid 10-digit mobile number";

  return { valid: Object.keys(errors).length === 0, errors };
}
