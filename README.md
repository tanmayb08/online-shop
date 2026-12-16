# ShopEasy - Online Shopping Website (Testing Project)

A small Next.js shopping website built so that every test in the mini-project report
(*Testing of Online Shopping Website*) can be executed and screenshotted.

**Features:** register / login / logout - product catalogue - search + category filter - cart
(add / update / remove) - coupon codes - checkout with shipping validation (simulated payment)
- order history.

## 1. One-time setup

```bash
npm install                                   # installs Next.js + Jest
pip install -r selenium_tests/requirements.txt   # installs Selenium + requests
```
Requirements: Node.js 18+, Python 3.9+, Google Chrome (Firefox / Edge only for the cross-browser test).
Selenium 4 downloads the browser driver by itself the first time (needs internet once).

## 2. Run the website

```bash
npm run dev          # http://localhost:3000   <- keep this terminal open
```

| Item | Value |
|---|---|
| Demo login | `demo@shop.com` / `Demo@123` |
| Coupons | `SAVE10` (10% off) - `FLAT50` (Rs.50 off, min Rs.300) - `WELCOME20` (20% off, min Rs.500) - `OLD2020` (expired) |
| Shipping | Free for subtotal of Rs.1000 or more, otherwise Rs.50 |
| Out-of-stock product | Gaming Console (id 4) |

Data is kept in memory. Restart the server, or call `POST /api/test/reset`, to get back to the starting state.
The Python scripts reset it automatically.

---

## 3. Which file gives which screenshot

| Report figure | Test case | What to run | What to screenshot |
|---|---|---|---|
| **Figure 2** - Application Screenshot | - | `python selenium_tests/01_capture_app_screenshots.py` | Open the `screenshots/` folder: 17 images named `app_01_...` to `app_17_...` (home, search, register errors, login, cart, coupon, checkout, order history, mobile). Pick the ones you want. |
| **Figure 3** - Integration Testing using python script | ST-001 | `python selenium_tests/02_integration_test_e2e.py` | (a) the file `02_integration_test_e2e.py` open in VS Code, (b) the terminal showing `Ran 9 tests ... OK`. Step images are in `screenshots/it_*.png`. |
| **Figure 4** - Integration Testing using Selenium IDE | ST-001 | Selenium IDE -> `selenium_ide/integration_test.side` | The IDE window after **Run all tests** with the green ticks and `Runs: 2, Failures: 0`. |
| **Figure 5** - Unit Testing using Jest | UC-001 to UC-004 | `npm test` | Terminal showing 22 passing tests grouped under UC-001 ... UC-004. Test code: `__tests__/shop.test.js`. |
| **Figure 6** - Functional Testing using Selenium IDE | Functional | Selenium IDE -> `selenium_ide/functional_test.side` | The IDE window after **Run all tests** (6 tests, all green). |
| API testing (ST-002) | ST-002 | `python selenium_tests/03_api_test_cart.py` **or** import `postman/online-shop.postman_collection.json` into Postman and click **Run collection** | Terminal output (`Ran 9 tests ... OK`) or the Postman runner results. |
| Cross-browser (ST-003) | ST-003 | `python selenium_tests/04_cross_browser_test.py chrome firefox` | The summary table at the end of the terminal output. Browser screenshots: `screenshots/cb_chrome_*.png`, `cb_firefox_*.png`. |
| Performance | Performance | Chrome DevTools -> **Lighthouse** on `http://localhost:3000` (use `npm run build && npm start` first for realistic numbers) | The Lighthouse score screen. |
| UAT (ST-004) | UAT | Manual: let 3-5 people use the site and fill a short survey. | Survey results / filled form. |

### Using Selenium IDE (Figures 4 and 6)
1. Install the **Selenium IDE** extension for Chrome or Firefox.
2. Make sure the website is running (`npm run dev`).
3. Open Selenium IDE -> **Open an existing project** -> choose the `.side` file.
4. Click **Run all tests** (the play-all button). Wait until every test shows green.
5. Take the screenshot with the test list and the command log visible. Click a test to show its commands.

### Useful extras
- Hide the browser window while testing: `HEADLESS=1` (Windows cmd: `set HEADLESS=1`, PowerShell: `$env:HEADLESS=1`).
- Different port: set `BASE_URL`, e.g. `set BASE_URL=http://localhost:3001`.
- Test coverage table for the Jest figure: `npm run test:coverage`.

---

## 4. Test-case map

| ID | Description in report | Implemented in |
|---|---|---|
| UC-001 | calculateCartTotal | `__tests__/shop.test.js` (6 tests) |
| UC-002 | applyCouponCode | `__tests__/shop.test.js` (7 tests) |
| UC-003 | validateRegistrationForm | `__tests__/shop.test.js` (5 tests) |
| UC-004 | validateShippingAddress | `__tests__/shop.test.js` (4 tests) |
| ST-001 | Log in, add to cart, place order | `02_integration_test_e2e.py`, `integration_test.side` |
| ST-002 | API response for adding an item to cart | `03_api_test_cart.py`, Postman collection |
| ST-003 | Shopping flow on Chrome and Firefox | `04_cross_browser_test.py` |
| ST-004 | User feedback (UAT) | Manual |

## 5. Project layout

```
app/                 pages (home, login, register, cart, checkout, orders) + API routes (app/api/...)
components/          Header, Field
lib/shop.js          the 4 unit-tested functions
lib/db.js            in-memory store: users, cart, orders, stock
__tests__/           Jest unit tests
selenium_tests/      Python Selenium + API scripts
selenium_ide/        .side projects for Selenium IDE
postman/             Postman collection
screenshots/         created when you run the scripts
```

## 6. Troubleshooting
- **"Could not reach the app"** - start the site first with `npm run dev`.
- **Browser does not open / driver error** - update Chrome, and check your internet connection (Selenium Manager downloads the driver).
- **Firefox/Edge step shows NOT RUN** - the browser is not installed; run only `python selenium_tests/04_cross_browser_test.py chrome`.
- Selenium IDE test fails right after a restart of the server - the demo user's session cookie is stale; log in again (each test already does this).
