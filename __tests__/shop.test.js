import {
  calculateCartTotal,
  applyCouponCode,
  validateRegistrationForm,
  validateShippingAddress,
} from "../lib/shop.js";

/* ------------------------------------------------------------------ */
describe("UC-001 | calculateCartTotal", () => {
  test("returns correct total for multiple items and quantities", () => {
    const items = [
      { price: 2499, quantity: 1 },
      { price: 499, quantity: 3 },
      { price: 399, quantity: 2 },
    ];
    expect(calculateCartTotal(items)).toBe(4794);
  });

  test("returns 0 for an empty cart", () => {
    expect(calculateCartTotal([])).toBe(0);
  });

  test("item with zero quantity adds nothing", () => {
    expect(calculateCartTotal([{ price: 500, quantity: 0 }])).toBe(0);
  });

  test("handles decimal prices without floating point errors", () => {
    expect(calculateCartTotal([{ price: 19.99, quantity: 3 }])).toBe(59.97);
  });

  test("throws an error for a negative quantity", () => {
    expect(() => calculateCartTotal([{ price: 100, quantity: -1 }])).toThrow("Invalid quantity");
  });

  test("throws an error for a negative price", () => {
    expect(() => calculateCartTotal([{ price: -100, quantity: 1 }])).toThrow("Invalid price");
  });
});

/* ------------------------------------------------------------------ */
describe("UC-002 | applyCouponCode", () => {
  test("applies a valid percentage coupon (SAVE10 = 10% off)", () => {
    const result = applyCouponCode(2000, "SAVE10");
    expect(result.valid).toBe(true);
    expect(result.discount).toBe(200);
    expect(result.newTotal).toBe(1800);
  });

  test("coupon code is case-insensitive and ignores spaces", () => {
    expect(applyCouponCode(1000, "  save10 ").valid).toBe(true);
  });

  test("applies a valid flat coupon (FLAT50 = Rs.50 off)", () => {
    const result = applyCouponCode(1000, "FLAT50");
    expect(result.valid).toBe(true);
    expect(result.newTotal).toBe(950);
  });

  test("rejects an invalid coupon code", () => {
    const result = applyCouponCode(1000, "FAKE99");
    expect(result.valid).toBe(false);
    expect(result.discount).toBe(0);
    expect(result.message).toBe("Invalid coupon code");
  });

  test("rejects an expired coupon code", () => {
    const result = applyCouponCode(1000, "OLD2020");
    expect(result.valid).toBe(false);
    expect(result.message).toBe("Coupon has expired");
  });

  test("rejects a coupon when the minimum order value is not met", () => {
    const result = applyCouponCode(400, "WELCOME20");
    expect(result.valid).toBe(false);
    expect(result.message).toContain("Minimum order");
  });

  test("rejects an empty coupon code", () => {
    expect(applyCouponCode(1000, "").valid).toBe(false);
  });
});

/* ------------------------------------------------------------------ */
describe("UC-003 | validateRegistrationForm", () => {
  const validForm = {
    name: "Pushkar Adkar",
    email: "pushkar@example.com",
    password: "Strong@123",
    confirmPassword: "Strong@123",
  };

  test("accepts a valid registration form", () => {
    const result = validateRegistrationForm(validForm);
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual({});
  });

  test("rejects an invalid email address", () => {
    const result = validateRegistrationForm({ ...validForm, email: "not-an-email" });
    expect(result.valid).toBe(false);
    expect(result.errors.email).toBe("Enter a valid email address");
  });

  test("rejects a weak password (too short, no capital letter or number)", () => {
    const result = validateRegistrationForm({ ...validForm, password: "weak", confirmPassword: "weak" });
    expect(result.valid).toBe(false);
    expect(result.errors.password).toContain("Weak password");
  });

  test("rejects when password and confirm password do not match", () => {
    const result = validateRegistrationForm({ ...validForm, confirmPassword: "Different@123" });
    expect(result.errors.confirmPassword).toBe("Passwords do not match");
  });

  test("rejects an empty name", () => {
    expect(validateRegistrationForm({ ...validForm, name: "" }).errors.name).toBeDefined();
  });
});

/* ------------------------------------------------------------------ */
describe("UC-004 | validateShippingAddress", () => {
  const validAddress = {
    fullName: "Tanmay Bhosale",
    address: "12, Karve Road",
    city: "Pune",
    pincode: "411058",
    phone: "9876543210",
  };

  test("accepts a complete and valid address", () => {
    expect(validateShippingAddress(validAddress)).toEqual({ valid: true, errors: {} });
  });

  test("rejects missing mandatory fields", () => {
    const result = validateShippingAddress({ fullName: "", address: "", city: "", pincode: "", phone: "" });
    expect(result.valid).toBe(false);
    expect(Object.keys(result.errors)).toEqual(["fullName", "address", "city", "pincode", "phone"]);
  });

  test("rejects a pincode that is not 6 digits", () => {
    const result = validateShippingAddress({ ...validAddress, pincode: "4110" });
    expect(result.errors.pincode).toBe("Pincode must be 6 digits");
  });

  test("rejects an invalid phone number", () => {
    const result = validateShippingAddress({ ...validAddress, phone: "12345" });
    expect(result.errors.phone).toBeDefined();
  });
});
