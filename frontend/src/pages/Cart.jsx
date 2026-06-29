import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Trash2, ShoppingCart, ArrowRight, Minus, Plus } from 'lucide-react';
import { addToCart, removeFromCart, clearCartItems } from '../redux/slices/cartSlice';

/**
 * Cart Management Page
 */
const Cart = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { cartItems, itemsPrice, shippingPrice, taxPrice, totalPrice } = useSelector(
    (state) => state.cart
  );
  const { userInfo } = useSelector((state) => state.auth);

  const cartTotalQty = cartItems.reduce((acc, item) => acc + item.qty, 0);

  const onQtyChange = (item, newQty) => {
    if (newQty < 1 || newQty > item.stock) return;
    dispatch(
      addToCart({
        ...item,
        qty: newQty,
      })
    );
  };

  const onRemoveItem = (id) => {
    dispatch(removeFromCart(id));
  };

  const onCheckoutClick = () => {
    if (userInfo) {
      navigate('/checkout');
    } else {
      // Re-route back to checkout after signing in
      navigate('/login?redirect=checkout');
    }
  };

  return (
    <div className="container animate-fade-in" style={{ paddingBottom: '60px' }}>
      <h1 style={{ fontSize: '32px', fontWeight: 800, marginBottom: '24px', textAlign: 'left' }}>
        Shopping Bag
      </h1>

      {cartItems.length === 0 ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: '60px 20px' }}>
          <ShoppingCart size={64} color="var(--text-secondary)" style={{ marginBottom: '20px', opacity: 0.7 }} />
          <h2 style={{ fontSize: '22px', color: 'var(--text-primary)', marginBottom: '10px' }}>Your cart is empty</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '24px', maxWidth: '400px', margin: '0 auto 24px auto' }}>
            Explore our collections and add products to your cart.
          </p>
          <Link to="/" className="btn btn-primary">
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="cart-container" style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
          gap: '30px',
          alignItems: 'start',
        }}>
          
          {/* Cart Products List Table */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div className="table-container">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th style={{ textAlign: 'center' }}>Qty</th>
                    <th style={{ textAlign: 'right' }}>Subtotal</th>
                    <th style={{ textAlign: 'center' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {cartItems.map((item) => (
                    <tr key={item.product}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            style={{
                              width: '55px',
                              height: '55px',
                              borderRadius: '8px',
                              objectFit: 'cover',
                              background: 'rgba(255, 255, 255, 0.03)',
                              border: '1px solid var(--border-color)',
                            }}
                          />
                          <div>
                            <Link to={`/product/${item.product}`} style={{
                              fontWeight: 600,
                              color: 'var(--text-primary)',
                            }} className="cart-item-title-link">
                              {item.name}
                            </Link>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '10px',
                        }}>
                          <button
                            onClick={() => onQtyChange(item, item.qty - 1)}
                            className="btn-icon-only"
                            style={{ padding: '3px' }}
                            disabled={item.qty <= 1}
                          >
                            <Minus size={12} />
                          </button>
                          <span style={{ fontWeight: 600, minWidth: '22px', textAlign: 'center' }}>
                            {item.qty}
                          </span>
                          <button
                            onClick={() => onQtyChange(item, item.qty + 1)}
                            className="btn-icon-only"
                            style={{ padding: '3px' }}
                            disabled={item.qty >= item.stock}
                          >
                            <Plus size={12} />
                          </button>
                        </div>
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: 700 }}>
                        ₹{(item.price * item.qty).toFixed(2)}
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <button
                          onClick={() => onRemoveItem(item.product)}
                          className="btn-icon-only"
                          style={{ color: 'var(--danger)', border: 'none', background: 'none' }}
                          title="Remove item"
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <button
              onClick={() => dispatch(clearCartItems())}
              className="btn btn-secondary"
              style={{ alignSelf: 'flex-start' }}
            >
              Clear Cart
            </button>
          </div>

          {/* Checkout pricing aggregate summary panel */}
          <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <h2 style={{ fontSize: '20px', fontWeight: 700, borderBottom: '1px solid var(--border-color)', paddingBottom: '12px', margin: 0 }}>
              Order Bill Summary
            </h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', justifycontent: 'space-between', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
                <span>Subtotal ({cartTotalQty} items):</span>
                <span>₹{itemsPrice}</span>
              </div>
              <div style={{ display: 'flex', justifycontent: 'space-between', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
                <span>Delivery:</span>
                <span>{Number(shippingPrice) === 0 ? <span className="badge badge-success">Free Delivery</span> : `₹${shippingPrice}`}</span>
              </div>
              <div style={{ display: 'flex', justifycontent: 'space-between', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
                <span>GST Tax (18%):</span>
                <span>₹{taxPrice}</span>
              </div>
              
              <hr style={{ border: 0, borderTop: '1px dashed var(--border-color)', margin: '4px 0' }} />
              
              <div style={{
                display: 'flex',
                justifycontent: 'space-between',
                justifyContent: 'space-between',
                fontSize: '20px',
                fontWeight: 700,
                color: 'var(--text-primary)',
              }}>
                <span>Total Amount:</span>
                <span className="text-gradient">₹{totalPrice}</span>
              </div>
            </div>

            <button
              onClick={onCheckoutClick}
              className="btn btn-primary"
              style={{
                width: '100%',
                padding: '14px',
                marginTop: '10px',
              }}
            >
              <span>Secure Checkout</span>
              <ArrowRight size={16} />
            </button>
          </div>

        </div>
      )}

      <style>{`
        .cart-item-title-link:hover {
          color: var(--primary) !important;
        }
        @media (max-width: 768px) {
          .cart-container {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};

export default Cart;
