import Order from '../models/orderModel.js';
import Product from '../models/productModel.js';
import User from '../models/userModel.js';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import sendEmail from '../utils/sendEmail.js';

// Setup Razorpay client with safe fallback keys
const getRazorpayInstance = () => {
  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_dummykey123',
    key_secret: process.env.RAZORPAY_KEY_SECRET || 'dummysecret123',
  });
};

/**
 * Place a new local order and initialize a Razorpay order entity
 * Route: POST /api/orders
 */
export const createOrder = async (req, res) => {
  const {
    orderItems,
    shippingAddress,
    itemsPrice,
    taxPrice,
    shippingPrice,
    totalPrice,
  } = req.body;

  if (!orderItems || orderItems.length === 0) {
    return res.status(400).json({ message: 'No items found in order list' });
  }

  try {
    // 1. Create order record in MongoDB
    const order = new Order({
      user: req.user._id,
      orderItems,
      shippingAddress,
      itemsPrice,
      taxPrice,
      shippingPrice,
      totalPrice,
      isPaid: false,
      status: 'Pending',
    });

    const createdOrder = await order.save();

    // 2. Initialize a corresponding Razorpay order
    const razorpay = getRazorpayInstance();
    const options = {
      amount: Math.round(totalPrice * 100), // Amount in paise (INR 1 = 100 paise)
      currency: 'INR',
      receipt: createdOrder._id.toString(),
    };

    const razorpayOrder = await razorpay.orders.create(options);

    // 3. Append Razorpay Order ID to the database document
    createdOrder.paymentResult = {
      razorpayOrderId: razorpayOrder.id,
    };
    await createdOrder.save();

    res.status(201).json({
      order: createdOrder,
      razorpayOrder,
    });
  } catch (error) {
    console.error(`Error in createOrder: ${error.message}`);
    res.status(500).json({ message: error.message });
  }
};

/**
 * Verify Razorpay HMAC SHA256 payment signature and capture payment
 * Route: POST /api/orders/verify
 */
export const verifyPayment = async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return res.status(400).json({ message: 'Required payment verification parameters are missing' });
  }

  try {
    // 1. Cryptographically verify signature
    const secret = process.env.RAZORPAY_KEY_SECRET || 'dummysecret123';
    const shasum = crypto.createHmac('sha256', secret);
    shasum.update(`${razorpay_order_id}|${razorpay_payment_id}`);
    const digest = shasum.digest('hex');

    if (digest !== razorpay_signature) {
      return res.status(400).json({ message: 'Razorpay signature verification failed' });
    }

    // 2. Fetch target Order document
    const order = await Order.findOne({ 'paymentResult.razorpayOrderId': razorpay_order_id }).populate('user', 'name email');

    if (!order) {
      return res.status(404).json({ message: 'Associated order not found' });
    }

    // 3. Mark order as Paid
    order.isPaid = true;
    order.paidAt = new Date();
    order.paymentResult.razorpayPaymentId = razorpay_payment_id;
    order.paymentResult.razorpaySignature = razorpay_signature;

    const updatedOrder = await order.save();

    // 4. Update Product Stock levels
    for (const item of order.orderItems) {
      const product = await Product.findById(item.product);
      if (product) {
        product.stock = Math.max(0, product.stock - item.qty);
        await product.save();
      }
    }

    // 5. Send order invoice confirmation via email
    const orderItemsRows = order.orderItems
      .map(
        (item) => `
      <tr>
        <td style="padding: 10px; border-bottom: 1px solid #e5e7eb; color: #374151;">${item.name}</td>
        <td style="padding: 10px; border-bottom: 1px solid #e5e7eb; text-align: center; color: #374151;">${item.qty}</td>
        <td style="padding: 10px; border-bottom: 1px solid #e5e7eb; text-align: right; color: #374151;">₹${item.price.toFixed(2)}</td>
        <td style="padding: 10px; border-bottom: 1px solid #e5e7eb; text-align: right; font-weight: bold; color: #111827;">₹${(item.qty * item.price).toFixed(2)}</td>
      </tr>
    `
      )
      .join('');

    const invoiceHtml = `
      <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 12px; background-color: #ffffff; color: #1f2937;">
        <div style="text-align: center; margin-bottom: 24px;">
          <h2 style="color: #6366f1; margin: 0; font-size: 26px; font-weight: 700;">ShopNest</h2>
          <p style="color: #6b7280; font-size: 14px; margin: 4px 0 0 0;">Payment Invoice & Confirmation</p>
        </div>
        <p>Dear <strong>${order.user.name}</strong>,</p>
        <p>We are excited to confirm that your payment has been processed successfully! Below are the details for your transaction. Your order will be processed shortly.</p>
        <p style="font-size: 14px; color: #4b5563;">Order ID: <span style="font-family: monospace; font-weight: bold; color: #111827;">${order._id}</span></p>
        
        <table style="width: 100%; border-collapse: collapse; margin: 24px 0;">
          <thead>
            <tr style="background-color: #f9fafb;">
              <th style="padding: 10px; text-align: left; border-bottom: 2px solid #e5e7eb; color: #4b5563; font-weight: 600;">Product</th>
              <th style="padding: 10px; text-align: center; border-bottom: 2px solid #e5e7eb; color: #4b5563; font-weight: 600;">Qty</th>
              <th style="padding: 10px; text-align: right; border-bottom: 2px solid #e5e7eb; color: #4b5563; font-weight: 600;">Price</th>
              <th style="padding: 10px; text-align: right; border-bottom: 2px solid #e5e7eb; color: #4b5563; font-weight: 600;">Total</th>
            </tr>
          </thead>
          <tbody>
            ${orderItemsRows}
          </tbody>
        </table>
        
        <div style="margin-left: auto; width: 250px; margin-top: 16px; border-top: 1px dashed #e5e7eb; padding-top: 12px;">
          <div style="display: flex; justify-content: space-between; margin-bottom: 6px; font-size: 14px; color: #4b5563;">
            <span>Subtotal:</span>
            <span>₹${order.itemsPrice.toFixed(2)}</span>
          </div>
          <div style="display: flex; justify-content: space-between; margin-bottom: 6px; font-size: 14px; color: #4b5563;">
            <span>Tax (18%):</span>
            <span>₹${order.taxPrice.toFixed(2)}</span>
          </div>
          <div style="display: flex; justify-content: space-between; margin-bottom: 12px; font-size: 14px; color: #4b5563;">
            <span>Shipping:</span>
            <span>₹${order.shippingPrice.toFixed(2)}</span>
          </div>
          <div style="display: flex; justify-content: space-between; font-size: 18px; font-weight: bold; color: #6366f1; border-top: 1px solid #e5e7eb; padding-top: 8px;">
            <span>Grand Total:</span>
            <span>₹${order.totalPrice.toFixed(2)}</span>
          </div>
        </div>
        
        <div style="margin-top: 32px; padding: 16px; background-color: #f9fafb; border-radius: 8px; border-left: 4px solid #6366f1;">
          <h4 style="margin: 0 0 6px 0; color: #111827; font-size: 15px;">Shipping Destination:</h4>
          <p style="margin: 0; font-size: 13px; color: #4b5563; line-height: 1.4;">
            ${order.shippingAddress.address},<br/>
            ${order.shippingAddress.city} - ${order.shippingAddress.postalCode},<br/>
            ${order.shippingAddress.country}
          </p>
        </div>
        
        <hr style="border: 0; border-top: 1px solid #f3f4f6; margin: 32px 0 20px 0;" />
        <p style="font-size: 11px; color: #9ca3af; text-align: center; margin: 0;">ShopNest Inc. Local payments verified by Razorpay. Please do not reply directly to this mail.</p>
      </div>
    `;

    await sendEmail({
      email: order.user.email,
      subject: `ShopNest Order Confirmed! (ID: ${order._id})`,
      html: invoiceHtml,
    });

    res.status(200).json({ message: 'Transaction verification succeeded', order: updatedOrder });
  } catch (error) {
    console.error(`Error in verifyPayment: ${error.message}`);
    res.status(500).json({ message: error.message });
  }
};

/**
 * Fetch a single order by ID
 * Route: GET /api/orders/:id
 */
export const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'name email');

    if (order) {
      // Security: Check if requesting user is the owner or an administrator
      if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Access denied. You cannot view this order details.' });
      }
      res.status(200).json(order);
    } else {
      res.status(404).json({ message: 'Order not found' });
    }
  } catch (error) {
    console.error(`Error in getOrderById: ${error.message}`);
    res.status(500).json({ message: error.message });
  }
};

/**
 * Fetch all orders belonging to the logged-in user
 * Route: GET /api/orders/my-orders
 */
export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json(orders);
  } catch (error) {
    console.error(`Error in getMyOrders: ${error.message}`);
    res.status(500).json({ message: error.message });
  }
};

/**
 * Fetch all orders placed across the application (Admin only)
 * Route: GET /api/orders
 */
export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find({}).populate('user', 'name email').sort({ createdAt: -1 });
    res.status(200).json(orders);
  } catch (error) {
    console.error(`Error in getAllOrders: ${error.message}`);
    res.status(500).json({ message: error.message });
  }
};

/**
 * Update an order's status (Admin only)
 * Route: PUT /api/orders/:id/status
 */
export const updateOrderStatus = async (req, res) => {
  const { status } = req.body;

  if (!status) {
    return res.status(400).json({ message: 'Order delivery status is required' });
  }

  try {
    const order = await Order.findById(req.params.id);

    if (order) {
      order.status = status;
      if (status === 'Delivered') {
        order.deliveredAt = new Date();
      }
      const updatedOrder = await order.save();
      res.status(200).json(updatedOrder);
    } else {
      res.status(404).json({ message: 'Order not found' });
    }
  } catch (error) {
    console.error(`Error in updateOrderStatus: ${error.message}`);
    res.status(500).json({ message: error.message });
  }
};

/**
 * Fetch application analytics (Total users, total orders, total revenue)
 * Route: GET /api/orders/admin/analytics
 */
export const getAnalytics = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ isVerified: true });
    const totalOrders = await Order.countDocuments({});
    
    const revenueAggregation = await Order.aggregate([
      { $match: { isPaid: true } },
      { $group: { _id: null, totalRevenue: { $sum: '$totalPrice' } } },
    ]);

    const totalRevenue = revenueAggregation.length > 0 ? revenueAggregation[0].totalRevenue : 0;

    res.status(200).json({
      totalUsers,
      totalOrders,
      totalRevenue,
    });
  } catch (error) {
    console.error(`Error in getAnalytics: ${error.message}`);
    res.status(500).json({ message: error.message });
  }
};
