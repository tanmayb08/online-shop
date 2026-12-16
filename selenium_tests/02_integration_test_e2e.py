"""
FIGURE 3 - Integration Testing using Python (Selenium WebDriver)
----------------------------------------------------------------
Test case  : ST-001  End-to-End Testing
Scenario   : Log in -> search -> add to cart -> update cart -> apply coupon
             -> checkout -> verify the order appears in the order history.
Modules    : UI + cart + checkout + order + data store working together.

Run (app must already be running on http://localhost:3000):
    python selenium_tests/02_integration_test_e2e.py

Tip: set HEADLESS=1 to run without opening a browser window.
"""
import unittest

from selenium.webdriver.common.by import By

from helpers import (
    DEMO_EMAIL, DEMO_PASSWORD, VALID_ADDRESS, add_to_cart, click, fill_shipping,
    find, login, make_driver, number_of, open_page, reset_app, search, shot, text_of, type_text,
    wait_for_text,
)


class ShoppingWorkflowIntegrationTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        reset_app()
        cls.driver = make_driver("chrome")

    @classmethod
    def tearDownClass(cls):
        cls.driver.quit()

    # ------------------------------------------------------------------ #
    def test_01_login_with_wrong_password_is_rejected(self):
        """Login with wrong password shows an error"""
        d = self.driver
        open_page(d, "/login")
        type_text(d, "login-email", DEMO_EMAIL)
        type_text(d, "login-password", "WrongPass1")
        click(d, "login-submit")
        self.assertIn("Invalid email or password", text_of(d, "login-error"))
        shot(d, "it_01_login_rejected")

    def test_02_login_with_valid_credentials(self):
        """Login with valid credentials succeeds"""
        d = self.driver
        login(d, DEMO_EMAIL, DEMO_PASSWORD)
        self.assertEqual(text_of(d, "user-email"), DEMO_EMAIL)
        shot(d, "it_02_login_success")

    def test_03_search_for_a_product(self):
        """Search shows only matching products"""
        d = self.driver
        open_page(d, "/")
        search(d, "headphones", expected_count=1)
        self.assertEqual(d.find_element(By.CSS_SELECTOR, ".product-name").text, "Wireless Headphones")
        shot(d, "it_03_search_results")

    def test_04_search_with_no_match_shows_message(self):
        """Search with no match shows 'No products found'"""
        d = self.driver
        open_page(d, "/")
        search(d, "zzzz", expected_count=0)
        self.assertEqual(text_of(d, "no-results"), "No products found")
        shot(d, "it_04_search_no_results")

    def test_05_add_product_to_cart(self):
        """Adding a product updates the cart badge"""
        d = self.driver
        open_page(d, "/")
        search(d, "headphones", expected_count=1)
        add_to_cart(d, 1)
        wait_for_text(d, "cart-count", "1")
        self.assertEqual(text_of(d, "message"), "Wireless Headphones added to cart")
        shot(d, "it_05_added_to_cart")

    def test_06_update_quantity_recalculates_total(self):
        """Changing quantity updates the cart total"""
        d = self.driver
        open_page(d, "/cart")
        click(d, "inc-1")
        wait_for_text(d, "qty-1", "2")
        self.assertEqual(number_of(d, "subtotal"), 4998)  # 2 x 2499
        self.assertEqual(number_of(d, "shipping"), 0)     # free shipping above Rs.1000
        shot(d, "it_06_quantity_updated")

    def test_07_invalid_and_valid_coupon(self):
        """Invalid coupon rejected, SAVE10 gives 10% discount"""
        d = self.driver
        open_page(d, "/cart")
        type_text(d, "coupon-input", "FAKE99")
        click(d, "apply-coupon")
        wait_for_text(d, "coupon-message", "Invalid coupon code")

        type_text(d, "coupon-input", "SAVE10")
        click(d, "apply-coupon")
        wait_for_text(d, "coupon-message", "Coupon SAVE10 applied")
        self.assertAlmostEqual(number_of(d, "discount"), 499.80, places=2)
        self.assertAlmostEqual(number_of(d, "grand-total"), 4498.20, places=2)
        shot(d, "it_07_coupon_applied")

    def test_08_checkout_with_empty_form_shows_errors(self):
        """Checkout with empty shipping form shows validation errors"""
        d = self.driver
        open_page(d, "/cart")
        click(d, "checkout-btn")
        click(d, "place-order")
        self.assertEqual(text_of(d, "err-ship-name"), "Full name is required")
        self.assertEqual(text_of(d, "err-ship-pincode"), "Pincode is required")
        shot(d, "it_08_checkout_validation")

    def test_09_place_order_and_verify_order_history(self):
        """Valid checkout places the order and it appears in history"""
        d = self.driver
        open_page(d, "/cart")
        click(d, "checkout-btn")
        fill_shipping(d, VALID_ADDRESS)
        self.assertAlmostEqual(number_of(d, "checkout-total"), 4498.20, places=2)
        click(d, "place-order")

        find(d, "order-success")
        self.assertIn("ORD-1001", text_of(d, "order-success"))
        rows = d.find_elements(By.CSS_SELECTOR, ".order-row")
        self.assertEqual(len(rows), 1)
        self.assertIn("Wireless Headphones x 2", rows[0].text)
        wait_for_text(d, "cart-count", "0")  # cart is emptied after the order
        shot(d, "it_09_order_in_history")


if __name__ == "__main__":
    unittest.main(verbosity=2, buffer=True)  # buffer=True keeps the console output clean
