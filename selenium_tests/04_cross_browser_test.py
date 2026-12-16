"""
Cross-Browser Testing  (Test case ST-003)
-----------------------------------------
Runs the same shopping flow in every browser and checks the layout on desktop,
tablet and mobile screen sizes. Screenshots are saved as  cb_<browser>_*.png.

Run (app must already be running on http://localhost:3000):
    python selenium_tests/04_cross_browser_test.py                  # Chrome + Firefox
    python selenium_tests/04_cross_browser_test.py chrome firefox edge
"""
import sys

from selenium.webdriver.common.by import By

from helpers import (
    DEMO_EMAIL, VALID_ADDRESS, add_to_cart, click, fill_shipping, find, login, make_driver,
    number_of, open_page, reset_app, reset_viewport, search, set_viewport, shot, text_of,
    wait_for_product_count, wait_for_text,
)

SCREEN_SIZES = {"desktop": (1366, 768), "tablet": (768, 1024), "mobile": (375, 812)}


def run_flow(browser):
    """Runs every step in one browser. Returns a list of (step name, passed, detail)."""
    results = []

    def step(name, action):
        try:
            action()
            results.append((name, True, ""))
            print(f"   [PASS] {name}")
        except Exception as error:  # noqa: BLE001
            results.append((name, False, str(error).splitlines()[0] if str(error) else type(error).__name__))
            print(f"   [FAIL] {name}  ->  {type(error).__name__}")

    reset_app()
    driver = make_driver(browser)
    try:
        def do_login():
            login(driver)
            assert text_of(driver, "user-email") == DEMO_EMAIL
            shot(driver, f"cb_{browser}_01_login")

        def do_search():
            open_page(driver, "/")
            search(driver, "headphones", 1)
            shot(driver, f"cb_{browser}_02_search")

        def do_add():
            add_to_cart(driver, 1)
            wait_for_text(driver, "cart-count", "1")

        def do_cart():
            open_page(driver, "/cart")
            assert number_of(driver, "subtotal") == 2499
            shot(driver, f"cb_{browser}_03_cart")

        def do_order():
            click(driver, "checkout-btn")
            fill_shipping(driver, VALID_ADDRESS)
            click(driver, "place-order")
            find(driver, "order-success")
            assert len(driver.find_elements(By.CSS_SELECTOR, ".order-row")) == 1
            shot(driver, f"cb_{browser}_04_order_placed")

        step("Login", do_login)
        step("Search product", do_search)
        step("Add to cart", do_add)
        step("Cart total", do_cart)
        step("Checkout and order history", do_order)

        for label, (width, height) in SCREEN_SIZES.items():
            def check_layout(width=width, height=height, label=label):
                set_viewport(driver, width, height)
                open_page(driver, "/")
                wait_for_product_count(driver, 8)
                no_sideways_scroll = driver.execute_script(
                    "return document.documentElement.scrollWidth <= window.innerWidth + 1"
                )
                shot(driver, f"cb_{browser}_05_{label}")
                assert no_sideways_scroll, "page scrolls sideways"

            step(f"Layout on {label} ({width}x{height})", check_layout)
        reset_viewport(driver)
    finally:
        driver.quit()
    return results


def main():
    browsers = sys.argv[1:] or ["chrome", "firefox"]
    summary = {}
    for browser in browsers:
        print(f"\n=== {browser.upper()} ===")
        try:
            summary[browser] = run_flow(browser)
        except Exception as error:  # e.g. browser not installed
            print(f"   [ERROR] Could not run {browser}: {error}")
            summary[browser] = None

    print("\n" + "=" * 52)
    print(f"{'Browser':<12}{'Steps passed':<18}{'Result'}")
    print("-" * 52)
    all_ok = True
    for browser, results in summary.items():
        if results is None:
            print(f"{browser:<12}{'-':<18}NOT RUN")
            all_ok = False
            continue
        passed = sum(1 for _, ok, _ in results if ok)
        ok = passed == len(results)
        all_ok &= ok
        print(f"{browser:<12}{f'{passed}/{len(results)}':<18}{'PASS' if ok else 'FAIL'}")
    print("=" * 52)
    sys.exit(0 if all_ok else 1)


if __name__ == "__main__":
    main()
