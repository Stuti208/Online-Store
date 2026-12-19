# Solé
 
An online sneaker store built with React. It covers the complete shopping journey, from browsing the collection to seeing an order confirmation.
 
**Live demo:** https://online-store-eight.vercel.app/
**Source code:** https://github.com/Stuti208/Online-Store
 
---
 
## About the project
 
Solé is a frontend-only e-commerce application. A shopper can browse sneakers, search, filter and sort them, pick a size, review their bag with a clear price breakdown, apply a coupon, and check out with a payment method of their choice.
 
There is no backend. Products and coupons are stored in JSON files, and payments are simulated, so no real money or card details are involved.
 
## Shopping flow
 
1. **Browse:** explore the collection, then add a pair to the bag with a size.
2. **Bag:** change quantities and sizes, and review exactly what you will pay.
3. **Coupons:** pick the best offer or enter a code.
4. **Checkout:** choose a delivery address and a payment method, then pay.
5. **Confirmation:** see your order details and download a receipt.
 
## Features
 
### Product listing
- Product cards with image, brand, name, price, struck-through MRP and discount percentage
- Search by brand or name
- Filter by category and price range
- Sort by price (low to high or high to low) and by biggest discount
- Size picker before adding to the bag
- Live item count on the bag icon in the header
- Loading skeletons, an error message with a retry button, and an empty state when nothing matches
 
### Bag
- Quantity stepper (1 to 10), size change and remove for each item
- Changing to a size that is already in the bag merges the two lines
- Price breakdown: total MRP, discount, coupon discount, delivery fee and amount payable
- Free delivery on orders of ₹999 or more, otherwise ₹49, with an "Add ₹X more for free delivery" message
- A "You're saving ₹X" highlight
- An empty-bag screen with a link back to shopping
- The bag is kept when the page is refreshed
 
### Coupons
- Seven coupons, both flat (₹200 off) and percentage (15% off, up to ₹300)
- Coupons are grouped as Available and Unavailable, with the reason shown, such as "Add ₹240 more to unlock" or "Expired on 30 Nov 2026"
- A "Best offer" badge on the coupon that gives the lowest final price
- Manual code entry with clear error messages
- Only one coupon can be applied at a time
- Expandable terms and conditions on every coupon
 
### Checkout
- Saved delivery addresses, with the option to add a new one
- Payment methods:
  - **UPI:** Google Pay, PhonePe, Paytm, or a UPI ID
  - **Card:** number grouped in fours, expiry, CVV and name, with Visa, Mastercard and RuPay detection
  - **Net banking:** popular banks as quick picks, plus a full list
  - **Cash on delivery:** available for orders under ₹5,000
- The Pay button shows the exact amount and stays disabled until the chosen method is valid
- A processing state that blocks double payments
- An order summary that is always visible: a side panel on desktop and an expandable bar on mobile
 
### Order confirmation
- Animated success message
- Order ID, amount paid, payment method, date and time, and estimated delivery date
- Delivery address, items and the full price breakdown
- A "Download receipt" button that saves the page as a PDF
 
## Tech stack
 
| Technology | Used for |
|---|---|
| React | User interface |
| Vite | Development server and build tool |
| Tailwind CSS v4 | Styling |
| React Router | Moving between pages |
| React Context and `useReducer` | Bag and coupon state |
| JSON files in `public/` | Product and coupon data |
| Unsplash | Product photos |
| Vercel | Hosting |
 

 
## Getting started
 
### Prerequisites
- Node.js 20.19 or later
- npm (included with Node.js)
 
### Installation
 
1. Clone the repository:
   ```bash
   git clone https://github.com/Stuti208/Online-Store.git
   ```
2. Go into the project folder:
   ```bash
   cd Online-Store
   ```
3. Install the dependencies:
   ```bash
   npm install
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
5. Open the address shown in the terminal, usually `http://localhost:5173`.
 
### Other commands
 
| Command | What it does |
|---|---|
| `npm run build` | Creates a production build in the `dist/` folder |
| `npm run preview` | Serves the production build locally |
 
## Project structure
 
```
public/
  products.json              Product catalogue
  coupons.json               Coupon definitions
 
src/
  components/
    payment/
      CardPanel.jsx          Card payment form
      NetBankingPanel.jsx    Bank quick picks and full bank list
      RadioTile.jsx          Selectable option used in payment forms
      UpiPanel.jsx           UPI apps and UPI ID
    AddressSection.jsx       Saved addresses and the add-address form
    BagItem.jsx              One item in the bag
    CouponCard.jsx           A coupon (available, applied or unavailable)
    Field.jsx                Labelled input with an error message
    Footer.jsx               Page footer
    Header.jsx               Page header with the bag icon
    OrderSummary.jsx         Order summary (desktop panel and mobile bar)
    PaymentSection.jsx       Payment method selection
    PriceBreakdown.jsx       Price details shared by several pages
    ProductCard.jsx          Product card and its loading skeleton
    SizePicker.jsx           Size selection dialog
 
  context/
    BagContext.jsx           Bag and coupon state
 
  data/
    checkoutData.js          Saved addresses, UPI apps and bank lists
 
  hooks/
    useFetch.js              Loading, error and retry handling
 
  pages/
    ProductListing.jsx       Home page with the collection
    Bag.jsx                  Shopping bag
    Coupons.jsx              Coupons and code entry
    Checkout.jsx             Address and payment
    Success.jsx              Order confirmation
 
  services/
    api.js                   Loads products and coupons
    paymentApi.js            Simulated payment gateway
 
  utils/
    coupons.js               Coupon eligibility, expiry and code lookup
    dates.js                 Date formatting
    payment.js               Payment and address validation
    pricing.js               Currency formatting and price calculations
 
  App.jsx                    Routes and page layout
  index.css                  Theme colours, fonts and animations
  main.jsx                   Application entry point
```
 

 
## Important design decisions
 
### One place for all price calculations
Every total is calculated by a single function, `calculateTotals`, in `utils/pricing.js`. The Bag, Checkout and Confirmation pages all show its result using the same `PriceBreakdown` component, so the amounts are always identical. All amounts are whole rupees, written in the Indian format (₹1,299 and ₹12,499).
 
### Delivery charge is decided after the coupon
Delivery is free when the amount after product discounts and the coupon discount is ₹999 or more. Otherwise it costs ₹49. If a coupon brings the total below ₹999, the bag shows a message explaining why delivery is now charged.
 
### Coupon rules
- A coupon's minimum order is checked against the amount after product discounts and before the coupon is applied.
- If the bag changes so that it no longer meets the minimum, or the coupon expires, the coupon is removed and a notice explains why.
- "Best offer" means the lowest final amount payable, including the delivery fee, not simply the largest discount.
 
### Safe handling of saved data
The bag and coupon are stored in the browser's `localStorage`. When they are loaded again, every value is checked. Damaged or edited data is ignored, so it cannot break the page or produce invalid totals.
 
### Careful payment handling
Even though payments are simulated, the code treats them like real ones:
- Card details exist only while the form is open. They are never saved, logged or placed in the URL.
- The order record keeps only the card brand and the last four digits.
- Only the name of the last used payment method is remembered, never any details.
- Card numbers must pass the Luhn checksum, and the expiry date must be a valid month that has not passed.
- The payment button and form are locked while a payment is processing, which prevents paying twice.
- Cash on delivery is offered only when the amount payable is under ₹5,000.
 
### Validation is separate from the interface
All validation rules are plain functions in `utils/payment.js` and `utils/coupons.js`. They contain no UI code, so they are easy to reuse and to test.
 
### Accessibility
- Every form field has a label, and error messages are linked to their fields.
- The size picker uses the browser's built-in dialog, which handles keyboard focus and the Esc key.
- Focus outlines are visible, and buttons are large enough to tap comfortably.
- After a successful payment, focus moves to the "Order placed" heading so screen readers announce it.
- Animations are turned off for users who prefer reduced motion.
 
### Responsive design
The layout works from a 360px phone screen up to a 1440px desktop. On the checkout page, the order summary is a side panel on large screens and an expandable bar on phones.
 
### Easy to connect to a real API
Products and coupons are loaded in `services/api.js`, which handles loading, errors and retries. Switching to a real API means changing only that file.
 
### Order confirmation
The order details are passed to the confirmation page when payment succeeds, so the page still works after a refresh. The bag is emptied as soon as that page opens. This keeps the header count correct and stops the Back button from returning to a full bag.
 
## Try it yourself
 
### Coupon codes
 
| Code | Offer | Minimum order |
|---|---|---|
| `STEP100` | ₹100 off | ₹999 |
| `WELCOME200` | ₹200 off | ₹1,499 |
| `SOLE15` | 15% off, up to ₹300 | ₹1,999 |
| `CLASSIC10` | 10% off, up to ₹500 | ₹3,999 |
| `FLAT500` | ₹500 off | ₹5,999 |
| `LUXE20` | 20% off, up to ₹1,500 | ₹9,999 |
| `FESTIVE25` | 25% off, up to ₹750 | ₹2,999 (expired on purpose, to show the unavailable state) |
 
The other coupons expire between February and June 2027. Their dates can be changed in `public/coupons.json`.
 
### Test payments
 
For cards, use any future expiry date (for example `12/30`), any 3-digit CVV and any name.
 
| Method | Value to enter |
|---|---|
| Visa | `4111 1111 1111 1111` |
| Mastercard | `5555 5555 5555 4444` |
| RuPay | `6521 0000 0000 0007` |
| UPI, successful payment | `test@upi` |
| UPI, failed payment (shows the retry flow) | `fail@upi` |
 
No real payment is made. Please do not enter real card details.
 
## Limitations and future improvements
 
**Current limitations**
- There is no backend. Prices, coupons and totals are calculated in the browser, and a user can edit what is stored in `localStorage`. A real store would recalculate everything on a server and use a secure payment gateway.
- Newly added addresses are not kept after a refresh.
- Product photos are loaded from Unsplash.
- There are no automated tests yet. The pricing, coupon and payment validation functions would be the first to cover.
 
**Ideas for the future**
- Wishlist
- Product detail pages with an image gallery
- Delivery slot selection
- Saved addresses that persist
 
---
 
Made with ❤️ by [Stuti Jain](https://github.com/Stuti208)
 
