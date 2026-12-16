"""
API Testing - Add item to cart  (Test case ST-002)
--------------------------------------------------
Checks the REST API behind the cart without using a browser. This is the same
check that the Postman collection (postman/online-shop.postman_collection.json)
performs, written as a Python script so it can be run from the terminal.

Run (app must already be running on http://localhost:3000):
    python selenium_tests/03_api_test_cart.py
"""
import unittest

import requests

from helpers import BASE_URL, DEMO_EMAIL, DEMO_PASSWORD, reset_app

CART = f"{BASE_URL}/api/cart"


class CartApiTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        reset_app()
        cls.session = requests.Session()  # keeps the login cookie between requests

    def test_01_cart_requires_login(self):
        """POST /api/cart without login -> 401"""
        r = requests.post(CART, json={"productId": 1, "quantity": 1})
        print(f"\n      POST /api/cart (not logged in) -> {r.status_code}")
        self.assertEqual(r.status_code, 401)

    def test_02_login_returns_session_cookie(self):
        """POST /api/auth/login -> 200 + session cookie"""
        r = self.session.post(f"{BASE_URL}/api/auth/login", json={"email": DEMO_EMAIL, "password": DEMO_PASSWORD})
        print(f"\n      POST /api/auth/login -> {r.status_code}")
        self.assertEqual(r.status_code, 200)
        self.assertTrue(r.json()["success"])
        self.assertIn("session", self.session.cookies.get_dict())

    def test_03_add_item_to_cart(self):
        """POST /api/cart (valid item) -> 200 + updated cart"""
        r = self.session.post(CART, json={"productId": 1, "quantity": 2})
        body = r.json()
        print(f"\n      POST /api/cart {{productId:1, quantity:2}} -> {r.status_code} | {body['message']} | subtotal={body['subtotal']}")
        self.assertEqual(r.status_code, 200)
        self.assertTrue(body["success"])
        self.assertEqual(body["message"], "Wireless Headphones added to cart")
        self.assertEqual(body["items"][0]["productId"], 1)
        self.assertEqual(body["items"][0]["quantity"], 2)
        self.assertEqual(body["subtotal"], 4998)
        self.assertEqual(body["itemCount"], 2)

    def test_04_get_cart_returns_the_item(self):
        """GET /api/cart -> 200 + cart contents"""
        r = self.session.get(CART)
        body = r.json()
        print(f"\n      GET /api/cart -> {r.status_code} | items={len(body['items'])}")
        self.assertEqual(r.status_code, 200)
        self.assertEqual(len(body["items"]), 1)

    def test_05_update_quantity(self):
        """PATCH /api/cart (quantity=1) -> 200 + new subtotal"""
        r = self.session.patch(CART, json={"productId": 1, "quantity": 1})
        print(f"\n      PATCH /api/cart {{productId:1, quantity:1}} -> {r.status_code} | subtotal={r.json()['subtotal']}")
        self.assertEqual(r.status_code, 200)
        self.assertEqual(r.json()["subtotal"], 2499)

    def test_06_out_of_stock_product_is_rejected(self):
        """POST /api/cart (out-of-stock product) -> 409"""
        r = self.session.post(CART, json={"productId": 4, "quantity": 1})
        print(f"\n      POST /api/cart {{productId:4}} -> {r.status_code} | {r.json()['message']}")
        self.assertEqual(r.status_code, 409)
        self.assertFalse(r.json()["success"])

    def test_07_unknown_product_is_rejected(self):
        """POST /api/cart (unknown product) -> 404"""
        r = self.session.post(CART, json={"productId": 999, "quantity": 1})
        print(f"\n      POST /api/cart {{productId:999}} -> {r.status_code} | {r.json()['message']}")
        self.assertEqual(r.status_code, 404)

    def test_08_invalid_quantity_is_rejected(self):
        """POST /api/cart (quantity 0 or negative) -> 400"""
        for bad_quantity in (0, -3):
            r = self.session.post(CART, json={"productId": 1, "quantity": bad_quantity})
            print(f"\n      POST /api/cart {{quantity:{bad_quantity}}} -> {r.status_code}")
            self.assertEqual(r.status_code, 400)

    def test_09_remove_item(self):
        """DELETE /api/cart?productId=1 -> 200 + empty cart"""
        r = self.session.delete(CART, params={"productId": 1})
        print(f"\n      DELETE /api/cart?productId=1 -> {r.status_code} | items={len(r.json()['items'])}")
        self.assertEqual(r.status_code, 200)
        self.assertEqual(r.json()["items"], [])


if __name__ == "__main__":
    unittest.main(verbosity=2)
