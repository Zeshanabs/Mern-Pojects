# ShopNest E-Commerce Platform

ShopNest is a premium, full-stack monolithic MERN (MongoDB, Express.js, React, Node.js) e-commerce application. The codebase is designed for seamless, single-process deployment on platforms like Render, offering features including JWT authentication, Nodemailer OTP verification, Cloudinary product media hosting, and cryptographically verified Razorpay checkouts.

---

## Technical Architecture & Folder Structure

ShopNest utilizes a monolithic architecture where both the backend and frontend exist in a single repository. The backend routes API calls and handles database modeling, while the frontend React code is compiled into static assets served directly by the Express server in production.

### Directory Mapping
```
shopnest (Root Directory)
├── server.js               # Express application configuration & production static server
├── config/
│   └── db.js               # Mongoose MongoDB connection helper
├── models/
│   ├── userModel.js        # User Schema, Bcrypt password hashing
│   ├── otpModel.js         # One-Time Passwords with TTL indexes
│   ├── productModel.js     # Store catalog details
│   └── orderModel.js       # Transaction logs, address, and status
├── controllers/
│   ├── authController.js   # Authentication, OTP mailing, profile updates
│   ├── productController.js# Inventory CRUD, Cloudinary updates
│   └── orderController.js  # Razorpay generation, verification, and analytics
├── routes/
│   ├── authRoutes.js       # JWT & Admin route routing
│   ├── productRoutes.js    # Multi-part upload catalog routing
│   └── orderRoutes.js      # Checkout and metrics routing
├── middlewares/
│   ├── authMiddleware.js   # JWT validation & role permissions
│   ├── multerMiddleware.js # Local multi-part storage stream
│   └── errorMiddleware.js  # Express fallback error boundaries
├── utils/
│   ├── sendEmail.js        # Nodemailer SMTP transporter
│   └── cloudinary.js       # Cloudinary media storage SDK helpers
└── frontend/               # Vite client workspace
    ├── vite.config.js      # Proxy settings for /api & /uploads
    ├── src/
    │   ├── main.jsx        # Mount point with Redux Provider
    │   ├── App.jsx         # App router tables
    │   ├── index.css       # Dark theme variables, glassmorphic styles
    │   ├── components/     # Common layouts (Navbar, ProtectedRoute, ProductCard, Spinner)
    │   ├── pages/          # Client panels (Home, Details, Cart, Checkout, Auth, Admin, Profile)
    │   └── redux/          # Global state store, auth & cart slices
```

---

## Core Logic & Teaching Component

### 1. Frontend-Backend Communication & Dev Proxy

```
[ Vite Client (localhost:5173) ]  --(/api/products)-->  [ Vite Proxy Server ]  --(Redirects)-->  [ Express API (localhost:5000) ]
```

- **In Development:** The React frontend runs on `http://localhost:5173` via Vite, and the backend runs on `http://localhost:5000` via Express. To prevent CORS (Cross-Origin Resource Sharing) blockages during fetch requests, we configure a proxy inside [vite.config.js](file:///c:/Users/AL%20RASHIDS/OneDrive/Desktop/ecomerce%20storeee/frontend/vite.config.js):
  ```javascript
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true
      },
      '/uploads': {
        target: 'http://localhost:5000',
        changeOrigin: true
      }
    }
  }
  ```
  Any request sent to `/api/...` from React is caught by Vite's dev server and forwarded to `http://localhost:5000`, bypassing CORS headers requirements.
- **In Production:** We compile React into optimized HTML/CSS/JS files inside `frontend/dist/`. The root [server.js](file:///c:/Users/AL%20RASHIDS/OneDrive/Desktop/ecomerce%20storeee/server.js) serves these files statically:
  ```javascript
  app.use(express.static(path.join(__dirname, '/frontend/dist')));
  app.get('*', (req, res) => res.sendFile(path.resolve(__dirname, 'frontend', 'dist', 'index.html')));
  ```
  This serves the entire client and server on a single monolithic port.

---

### 2. JWT Route Protection Middleware

We secure routes using JSON Web Tokens (JWT) inside [authMiddleware.js](file:///c:/Users/AL%20RASHIDS/OneDrive/Desktop/ecomerce%20storeee/middlewares/authMiddleware.js):

```
Incoming Request -> Check Authorization Header -> Extract Token -> Decode JWT using Secret -> Find User in DB -> Attach req.user -> next()
```

1. **Token Extraction:** The middleware checks for an `Authorization` header formatted as `Bearer <token>`.
2. **Signature Verification:** The token is decrypted using the server's `JWT_SECRET`:
   ```javascript
   const decoded = jwt.verify(token, process.env.JWT_SECRET);
   ```
3. **Database Injection:** The decoded user ID (`decoded.id`) is queried in MongoDB:
   ```javascript
   req.user = await User.findById(decoded.id).select('-password');
   ```
   If verified, `next()` is called to execute the target controller.
4. **Role Validation (`adminOnly`):** Admin routers chain this additional verification check:
   ```javascript
   if (req.user && req.user.role === 'admin') { next(); }
   ```
   If the user's role is not `'admin'`, a `403 Forbidden` response is returned.

---

### 3. Redux Global Store & Cart Pricing Logic

Global e-commerce state is managed via Redux Toolkit inside [cartSlice.js](file:///c:/Users/AL%20RASHIDS/OneDrive/Desktop/ecomerce%20storeee/frontend/src/redux/slices/cartSlice.js):

```
Product Added -> Recalculate Subtotal -> Apply Shipping Rules -> Add 18% GST -> Write to State & LocalStorage
```

- **Price Calculations:** Every add, remove, or quantity change action triggers the `calcPrices` helper:
  - **Subtotal:** Accumulates `item.price * item.qty` across all products.
  - **Shipping cost:** Evaluates if the subtotal exceeds `₹500` for free shipping, otherwise applying a flat `₹100` fee.
  - **GST Tax:** Appends `18%` tax onto the subtotal.
  - **Total:** Sums the subtotal, shipping fee, and tax.
- **Client Persistence:** The calculated array is saved to the browser's `localStorage` on change:
  ```javascript
  localStorage.setItem('cartItems', JSON.stringify(state.cartItems));
  ```
  On application reload, the Redux store parses these items as its initial state, preserving the user's shopping cart.

---

### 4. Razorpay Payment Verification Handshake

Payment processing involves a double-handshake verification process to prevent invoice tampering:

```
[ Client ]                             [ Express Server ]                       [ Razorpay API ]
    |                                          |                                       |
    |---- 1. Submit Cart & Address ----------->|                                       |
    |                                          |---- 2. Create Razorpay Order -------->|
    |                                          |<--- 3. Return razorpay_order_id ------|
    |<--- 4. Order & razorpay_order_id --------|                                       |
    |                                          |                                       |
    |---- 5. Trigger Popup Checkout ---------->|                                       |
    |      (User completes transaction)        |                                       |
    |<--- 6. Returns payment_id & signature ---|                                       |
    |                                          |                                       |
    |---- 7. Send credentials for verification ->|                                       |
    |                                          |---- 8. Compute HMAC SHA256 -----------|
    |                                          |     (Compare hash vs signature)       |
    |                                          |---- 9. Decrease stock & Email invoice |
    |<--- 10. Confirm Success Response --------|                                       |
```

1. **Order Initialization:** The client sends cart pricing details to the server. The server registers a pending order in MongoDB and initializes a Razorpay Order:
   ```javascript
   const razorpayOrder = await razorpay.orders.create({ amount: price * 100, currency: 'INR', receipt: orderId });
   ```
2. **Client Modal Payment:** The client receives the generated `razorpay_order_id` and launches Razorpay's checkout script. Once paid, Razorpay returns a `razorpay_payment_id` and a cryptographic `razorpay_signature`.
3. **Cryptographic Validation:** The signatures are verified on the backend [orderController.js](file:///c:/Users/AL%20RASHIDS/OneDrive/Desktop/ecomerce%20storeee/controllers/orderController.js) using HMAC SHA256 hashing:
   ```javascript
   const secret = process.env.RAZORPAY_KEY_SECRET;
   const shasum = crypto.createHmac('sha256', secret);
   shasum.update(`${razorpay_order_id}|${razorpay_payment_id}`);
   const digest = shasum.digest('hex');
   
   if (digest === razorpay_signature) { /* Payment confirmed */ }
   ```
4. **Order Completion:** If the computed hash matches the signature, the order is updated to `isPaid = true`, inventory stock is decremented, and Nodemailer sends an email confirmation invoice.

---

## Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (Atlas account or local instance)
- Cloudinary Account (for image uploads)
- Razorpay Account (API keys)
- SMTP Mail Account (Gmail app password or Mailtrap credentials)

### Environment Variables
Create a `.env` file in the root folder with the following variables:
```env
PORT=5000
MONGO_URI=your_mongodb_uri
JWT_SECRET=your_jwt_secret

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_gmail_app_password
```

### Installation & Execution
1. Install root and frontend dependencies:
   ```bash
   npm run install-all
   ```
2. Start development servers (Express + Vite concurrently):
   ```bash
   npm run dev
   ```
3. Open browser on `http://localhost:5173` to test the application.
