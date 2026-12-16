"""
FIGURE 2 - Application Screenshots
----------------------------------
Walks through every page of the shopping website and saves a screenshot of each
one into the  screenshots/  folder (files are named app_01_..., app_02_... in order).

Run (app must already be running on http://localhost:3000):
    python selenium_tests/01_capture_app_screenshots.py
"""
from selenium.webdriver.support.ui import Select

from helpers import (
    DEMO_EMAIL, VALID_ADDRESS, add_to_cart, click, fill_shipping, find, login, make_driver,
    open_page, reset_app, reset_viewport, search, set_viewport, shot, type_text, unique_email,
    wait_for_product_count, wait_for_text,
)


def main():
    reset_app()
    driver = make_driver("chrome", size=(1366, 768))
    email = unique_email()
    try:
        print("\nCapturing application screenshots...\n")

        print("1. Home / product catalogue")
        open_page(driver, "/")
        wait_for_product_count(driver, 8)
        shot(driver, "app_01_home_catalogue")

        print("2. Search results")
        search(driver, "headphones", 1)
        shot(driver, "app_02_search_results")

        print("3. Category filter (Books)")
        open_page(driver, "/")
        wait_for_product_count(driver, 8)
        Select(find(driver, "category-select")).select_by_visible_text("Books")
        wait_for_product_count(driver, 2)
        shot(driver, "app_03_category_filter")

        print("4. Registration - validation errors")
        open_page(driver, "/register")
        type_text(driver, "reg-name", "Test User")
        type_text(driver, "reg-email", "invalid-email")
        type_text(driver, "reg-password", "weak")
        type_text(driver, "reg-confirm", "weak")
        click(driver, "reg-submit")
        find(driver, "err-reg-email")
        shot(driver, "app_04_register_validation_errors")

        print("5. Registration - success")
        type_text(driver, "reg-email", email)
        type_text(driver, "reg-password", "Strong@123")
        type_text(driver, "reg-confirm", "Strong@123")
        click(driver, "reg-submit")
        find(driver, "reg-success")
        shot(driver, "app_05_register_success")

        print("6. Login - wrong password")
        open_page(driver, "/login")
        type_text(driver, "login-email", email)
        type_text(driver, "login-password", "WrongPass1")
        click(driver, "login-submit")
        find(driver, "login-error")
        shot(driver, "app_06_login_error")

        print("7. Login - success")
        login(driver, email, "Strong@123")
        wait_for_product_count(driver, 8)
        shot(driver, "app_07_login_success")

        print("8. Add to cart")
        add_to_cart(driver, 1)
        wait_for_text(driver, "cart-count", "1")
        shot(driver, "app_08_added_to_cart")

        print("9. Out-of-stock product")
        open_page(driver, "/")
        wait_for_product_count(driver, 8)
        find(driver, "out-of-stock-4")
        shot(driver, "app_09_out_of_stock")

        print("10. Shopping cart")
        open_page(driver, "/")
        wait_for_product_count(driver, 8)
        add_to_cart(driver, 6)
        open_page(driver, "/cart")
        click(driver, "inc-6")
        wait_for_text(driver, "qty-6", "2")
        shot(driver, "app_10_cart")

        print("11. Coupon - invalid code")
        type_text(driver, "coupon-input", "FAKE99")
        click(driver, "apply-coupon")
        wait_for_text(driver, "coupon-message", "Invalid coupon code")
        shot(driver, "app_11_coupon_invalid")

        print("12. Coupon - valid code (SAVE10)")
        type_text(driver, "coupon-input", "SAVE10")
        click(driver, "apply-coupon")
        find(driver, "discount-row")
        shot(driver, "app_12_coupon_applied")

        print("13. Checkout - validation errors")
        click(driver, "checkout-btn")
        click(driver, "place-order")
        find(driver, "err-ship-name")
        shot(driver, "app_13_checkout_validation_errors")

        print("14. Checkout - filled form")
        fill_shipping(driver, VALID_ADDRESS)
        shot(driver, "app_14_checkout_filled")  # form filled, order not placed yet

        print("15. Order placed + order history")
        click(driver, "place-order")
        find(driver, "order-success")
        shot(driver, "app_15_order_confirmation_history")

        print("16. Mobile view (375 x 812)")
        set_viewport(driver, 375, 812)
        open_page(driver, "/")
        wait_for_product_count(driver, 8)
        shot(driver, "app_16_mobile_home")
        open_page(driver, "/orders")
        find(driver, "order-id-ORD-1001")
        shot(driver, "app_17_mobile_orders")
        reset_viewport(driver)

        print("\nDone. Open the 'screenshots' folder and pick the images you want for Figure 2.")
    finally:
        driver.quit()


if __name__ == "__main__":
    main()
