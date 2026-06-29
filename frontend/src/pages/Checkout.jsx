import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import axios from 'axios';
import { MapPin, CreditCard, ArrowLeft, ShieldCheck, AlertCircle } from 'lucide-react';
import { saveShippingAddress, clearCartItems } from '../redux/slices/cartSlice';
import Spinner from '../components/Spinner';

/**
 * Helper to dynamically inject the Razorpay payment checkout script
 */
const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

/**
 * Checkout and Razorpay Integration Page
 */
const Checkout = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { userInfo } = useSelector((state) => state.auth);
  const { cartItems, shippingAddress, itemsPrice, shippingPrice, taxPrice, totalPrice } = useSelector(
    (state) => state.cart
  );

  // Address inputs local state
  const [address, setAddress] = useState(shippingAddress.address || '');
  const [city, setCity] = useState(shippingAddress.city || '');
  const [postalCode, setPostalCode] = useState(shippingAddress.postalCode || '');
  const [country, setCountry] = useState(shippingAddress.country || '');
  
  const [loading, setLoading] = useState(false);
  const [paymentError, setPaymentError] = useState('');

  useEffect(() => {
    // Re-route to cart if no products are present
    if (cartItems.length === 0) {
      navigate('/cart');
    }
  }, [cartItems, navigate]);

  const handlePayment = async (e) => {
    e.preventDefault();
    setPaymentError('');

    if (!address || !city || !postalCode || !country) {
      setPaymentError('All shipping address details are required');
      return;
    }

    // Save address locally
    const addressData = { address, city, postalCode, country };
    dispatch(saveShippingAddress(addressData));

    setLoading(true);

    try {
      // 1. Load Razorpay CDN script
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        setLoading(false);
        setPaymentError('Failed to load Razorpay Payment Gateway. Check your network.');
        return;
      }

      const config = {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userInfo.token}`,
        },
      };

      // 2. Submit order details to backend to generate Order record and Razorpay Order ID
      const orderPayload = {
        orderItems: cartItems,
        shippingAddress: addressData,
        itemsPrice: Number(itemsPrice),
        shippingPrice: Number(shippingPrice),
        taxPrice: Number(taxPrice),
        totalPrice: Number(totalPrice),
      };

      const { data } = await axios.post('/api/orders', orderPayload, config);
      const { order, razorpayOrder } = data;

      // 3. Configure Razorpay checkout options
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_dummykey123', // Sandbox test key
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        name: 'ShopNest Store',
        description: `Billing Order: ${order._id.substring(0, 8)}...`,
        order_id: razorpayOrder.id,
        handler: async function (response) {
          try {
            setLoading(true);
            const verificationPayload = {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            };

            // Send signature details back to server to cryptographically confirm payment
            await axios.post('/api/orders/verify', verificationPayload, config);
            
            // Cleanup cart on success
            dispatch(clearCartItems());
            setLoading(false);
            navigate('/profile');
          } catch (verifyErr) {
            console.error(verifyErr);
            setLoading(false);
            setPaymentError(
              verifyErr.response && verifyErr.response.data.message
                ? verifyErr.response.data.message
                : 'Payment verification failed.'
            );
          }
        },
        prefill: {
          name: userInfo.name,
          email: userInfo.email,
        },
        notes: {
          address: `${address}, ${city}`,
        },
        theme: {
          color: '#6366f1',
        },
        modal: {
          ondismiss: function () {
            setLoading(false);
          },
        },
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.open();
    } catch (orderErr) {
      console.error(orderErr);
      setLoading(false);
      setPaymentError(
        orderErr.response && orderErr.response.data.message
          ? orderErr.response.data.message
          : 'Failed to create order. Please try again.'
      );
    }
  };

  if (loading) return <Spinner />;

  return (
    <div className="container animate-fade-in" style={{ paddingBottom: '60px' }}>
      <button 
        onClick={() => navigate('/cart')} 
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          color: 'var(--text-secondary)',
          background: 'none',
          border: 'none',
          marginBottom: '24px',
          fontWeight: 600,
          cursor: 'pointer',
        }}
      >
        <ArrowLeft size={16} />
        <span>Return to Cart</span>
      </button>

      <h1 style={{ fontSize: '32px', fontWeight: 800, marginBottom: '24px', textAlign: 'left' }}>
        Checkout details
      </h1>

      {paymentError && (
        <div className="glass-card" style={{
          background: 'rgba(239, 68, 68, 0.08)',
          borderColor: 'rgba(239, 68, 68, 0.25)',
          color: 'var(--danger)',
          padding: '12px 16px',
          marginBottom: '24px',
          fontSize: '14px',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
        }}>
          <AlertCircle size={16} />
          <span>{paymentError}</span>
        </div>
      )}

      <div className="checkout-grid" style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
        gap: '30px',
        alignItems: 'start',
      }}>
        
        {/* Left Side: Delivery Address Form */}
        <div className="glass-card">
          <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <MapPin size={20} color="var(--primary)" />
            <span>Shipping Address</span>
          </h2>

          <form onSubmit={handlePayment} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>Street Address</label>
              <input
                type="text"
                placeholder="123 Luxury Ave, Apt 4"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>City</label>
              <input
                type="text"
                placeholder="Mumbai"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                required
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>Postal Code / PIN</label>
              <input
                type="text"
                placeholder="400001"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                required
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>Country</label>
              <input
                type="text"
                placeholder="India"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{
                width: '100%',
                padding: '14px',
                marginTop: '10px',
                justifyContent: 'center',
              }}
            >
              <CreditCard size={18} />
              <span>Verify & Pay ₹{totalPrice}</span>
            </button>
          </form>
        </div>

        {/* Right Side: Order Summary */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Items Summary list */}
          <div className="glass-card">
            <h2 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '16px' }}>Order Items ({cartItems.length})</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {cartItems.map((item) => (
                <div key={item.product} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      style={{ width: '40px', height: '40px', borderRadius: '6px', objectFit: 'cover' }}
                    />
                    <div>
                      <p style={{ fontWeight: 600, fontSize: '14px', maxWidth: '180px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.name}</p>
                      <p style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Qty: {item.qty}</p>
                    </div>
                  </div>
                  <span style={{ fontWeight: 700, fontSize: '14px' }}>₹{(item.price * item.qty).toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Pricing detail list */}
          <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 700 }}>Summary</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
                <span>Subtotal:</span>
                <span>₹{itemsPrice}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
                <span>Shipping:</span>
                <span>{Number(shippingPrice) === 0 ? 'Free' : `₹${shippingPrice}`}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
                <span>Tax (18% GST):</span>
                <span>₹{taxPrice}</span>
              </div>
              <hr style={{ border: 0, borderTop: '1px dashed var(--border-color)' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '18px', fontWeight: 700 }}>
                <span>Total Bill:</span>
                <span className="text-gradient">₹{totalPrice}</span>
              </div>
            </div>

            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              color: 'var(--text-secondary)',
              fontSize: '12px',
              borderTop: '1px solid var(--border-color)',
              paddingTop: '12px',
              marginTop: '5px',
            }}>
              <ShieldCheck size={16} color="var(--success)" />
              <span>Payments secured dynamically by Razorpay.</span>
            </div>
          </div>

        </div>

      </div>

      <style>{`
        @media (max-width: 768px) {
          .checkout-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};

export default Checkout;
