"""Shared helpers used by all Selenium scripts in this folder."""
import os
import time
import urllib.request

from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import Select, WebDriverWait

BASE_URL = os.environ.get("BASE_URL", "http://localhost:3000").rstrip("/")
HEADLESS = os.environ.get("HEADLESS", "0") == "1"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHOT_DIR = os.path.join(ROOT, "screenshots")

DEMO_EMAIL = "demo@shop.com"
DEMO_PASSWORD = "Demo@123"
VALID_ADDRESS = {
    "ship-name": "Pushkar Adkar",
    "ship-address": "12, Karve Road",
    "ship-city": "Pune",
    "ship-pincode": "411058",
    "ship-phone": "9876543210",
}


# --------------------------------------------------------------------------- #
# Browser + app setup
# --------------------------------------------------------------------------- #
def make_driver(browser="chrome", size=(1366, 768), headless=HEADLESS):
    """Start Chrome / Firefox / Edge. Selenium Manager downloads the driver automatically."""
    browser = browser.lower()
    if browser == "chrome":
        options = webdriver.ChromeOptions()
        if headless:
            options.add_argument("--headless=new")
            options.add_argument(f"--window-size={size[0]},{size[1]}")
        driver = webdriver.Chrome(options=options)
    elif browser == "firefox":
        options = webdriver.FirefoxOptions()
        if headless:
            options.add_argument("-headless")
        driver = webdriver.Firefox(options=options)
    elif browser == "edge":
        options = webdriver.EdgeOptions()
        if headless:
            options.add_argument("--headless=new")
            options.add_argument(f"--window-size={size[0]},{size[1]}")
        driver = webdriver.Edge(options=options)
    else:
        raise ValueError(f"Unsupported browser: {browser}")
    driver.set_window_size(*size)
    return driver


def reset_app():
    """Reset users, carts, orders and stock so every run starts from the same state."""
    request = urllib.request.Request(f"{BASE_URL}/api/test/reset", data=b"{}", method="POST")
    try:
        urllib.request.urlopen(request, timeout=10).read()
        print(f"[setup] App data reset ({BASE_URL})")
    except Exception as error:  # noqa: BLE001
        raise SystemExit(
            f"\nCould not reach the app at {BASE_URL} ({error}).\n"
            "Start it first with:  npm run dev   (in the project folder)\n"
        )


def set_viewport(driver, width, height):
    """Resize the page. Chrome/Edge use device emulation so phone widths really work."""
    if hasattr(driver, "execute_cdp_cmd"):
        driver.execute_cdp_cmd(
            "Emulation.setDeviceMetricsOverride",
            {"width": width, "height": height, "deviceScaleFactor": 1, "mobile": width < 600},
        )
    else:
        driver.set_window_size(width, height)


def reset_viewport(driver, size=(1366, 768)):
    if hasattr(driver, "execute_cdp_cmd"):
        driver.execute_cdp_cmd("Emulation.clearDeviceMetricsOverride", {})
    driver.set_window_size(*size)


# --------------------------------------------------------------------------- #
# Small wrappers so test code reads like plain English
# --------------------------------------------------------------------------- #
def wait(driver, timeout=10):
    return WebDriverWait(driver, timeout)


def open_page(driver, path="/"):
    driver.get(BASE_URL + path)


def find(driver, element_id, timeout=10):
    return wait(driver, timeout).until(EC.visibility_of_element_located((By.ID, element_id)))


def click(driver, element_id, timeout=10):
    wait(driver, timeout).until(EC.element_to_be_clickable((By.ID, element_id))).click()


def type_text(driver, element_id, text):
    element = find(driver, element_id)
    element.clear()
    element.send_keys(text)


def text_of(driver, element_id):
    return find(driver, element_id).text


def number_of(driver, element_id):
    """Numeric value of a price element (read from its data-value attribute)."""
    return float(find(driver, element_id).get_attribute("data-value"))


def wait_for_text(driver, element_id, expected, timeout=10):
    wait(driver, timeout).until(EC.text_to_be_present_in_element((By.ID, element_id), expected))


def count_products(driver):
    return len(driver.find_elements(By.CSS_SELECTOR, ".product-card"))


def wait_for_product_count(driver, expected, timeout=10):
    wait(driver, timeout).until(lambda d: count_products(d) == expected)


def shot(driver, name):
    """Save a screenshot into the screenshots/ folder."""
    os.makedirs(SHOT_DIR, exist_ok=True)
    time.sleep(0.4)  # let animations / re-renders finish
    driver.save_screenshot(os.path.join(SHOT_DIR, f"{name}.png"))
    print(f"      screenshot saved: screenshots/{name}.png")


def unique_email():
    return f"tester{int(time.time())}@example.com"


# --------------------------------------------------------------------------- #
# Reusable user actions
# --------------------------------------------------------------------------- #
def login(driver, email=DEMO_EMAIL, password=DEMO_PASSWORD):
    open_page(driver, "/login")
    type_text(driver, "login-email", email)
    type_text(driver, "login-password", password)
    click(driver, "login-submit")
    wait_for_text(driver, "user-email", email)


def search(driver, term, expected_count):
    type_text(driver, "search-input", term)
    click(driver, "search-btn")
    wait_for_product_count(driver, expected_count)


def add_to_cart(driver, product_id):
    click(driver, f"add-to-cart-{product_id}")
    wait_for_text(driver, "message", "added to cart")


def fill_shipping(driver, address=VALID_ADDRESS):
    for element_id, value in address.items():
        type_text(driver, element_id, value)
