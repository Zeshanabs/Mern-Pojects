import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import axios from 'axios';
import { ArrowLeft, ShoppingCart, HelpCircle } from 'lucide-react';
import { addToCart } from '../redux/slices/cartSlice';
import Spinner from '../components/Spinner';

/**
 * Detailed view of a single product
 */
const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [qty, setQty] = useState(1);
  const [addedFlag, setAddedFlag] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const { data } = await axios.get(`/api/products/${id}`);
        setProduct(data);
        setLoading(false);
      } catch (err) {
        console.error("Error loading product details:", err);
        setError(
          err.response && err.response.data.message
            ? err.response.data.message
            : err.message
        );
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const onAddToCart = () => {
    dispatch(
      addToCart({
        product: product._id,
        name: product.name,
        imageUrl: product.imageUrl,
        price: product.price,
        qty: Number(qty),
        stock: product.stock,
      })
    );
    setAddedFlag(true);
    setTimeout(() => setAddedFlag(false), 2000);
  };

  if (loading) return <Spinner />;
  
  if (error) {
    return (
      <div className="container" style={{ padding: '60px 20px', textAlign: 'center' }}>
        <div className="glass-card" style={{ color: 'var(--danger)', padding: '40px' }}>
          <p style={{ fontWeight: 600, marginBottom: '20px' }}>{error}</p>
          <Link to="/" className="btn btn-secondary">
            <ArrowLeft size={16} />
            <span>Return to Catalog</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container animate-fade-in" style={{ paddingBottom: '60px' }}>
      {/* Return to home link */}
      <Link to="/" style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '8px',
        color: 'var(--text-secondary)',
        marginBottom: '24px',
        fontWeight: 600,
      }}>
        <ArrowLeft size={16} />
        <span>Return to Catalog</span>
      </Link>

      {product && (
        <div className="product-details-container" style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
          gap: '40px',
          alignItems: 'start',
        }}>
          {/* Product Media Display */}
          <div style={{
            borderRadius: '16px',
            overflow: 'hidden',
            background: 'rgba(255, 255, 255, 0.01)',
            border: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            maxHeight: '480px',
            boxShadow: 'var(--glass-shadow)',
          }}>
            <img
              src={product.imageUrl}
              alt={product.name}
              style={{
                width: '100%',
                height: '100%',
                maxHeight: '480px',
                objectFit: 'cover',
              }}
            />
          </div>

          {/* Product Info Block */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
            <div>
              <span className="badge badge-info" style={{ marginBottom: '12px' }}>
                {product.category}
              </span>
              <h1 style={{
                fontSize: '34px',
                fontWeight: 700,
                color: 'var(--text-primary)',
                margin: '0 0 12px 0',
                lineHeight: '1.25',
                textAlign: 'left',
              }}>
                {product.name}
              </h1>
              
              <div style={{
                display: 'flex',
                alignItems: 'baseline',
                gap: '16px',
                marginTop: '12px',
              }}>
                <span style={{ fontSize: '32px', fontWeight: 800, color: 'var(--text-primary)' }}>
                  ₹{product.price.toFixed(2)}
                </span>
                <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                  (Includes standard GST & Duties)
                </span>
              </div>
            </div>

            <hr style={{ border: 0, borderTop: '1px solid var(--border-color)' }} />

            <div>
              <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '8px', color: 'var(--text-primary)' }}>Product Description</h3>
              <p style={{
                fontSize: '15px',
                color: 'var(--text-secondary)',
                lineHeight: '1.6',
              }}>
                {product.description}
              </p>
            </div>

            <hr style={{ border: 0, borderTop: '1px solid var(--border-color)' }} />

            {/* Cart Actions Panel */}
            <div className="glass-card" style={{
              background: 'rgba(255, 255, 255, 0.015)',
              padding: '24px',
              borderRadius: '14px',
              display: 'flex',
              flexDirection: 'column',
              gap: '18px',
            }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontSize: '15px',
              }}>
                <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>Availability:</span>
                {product.stock > 0 ? (
                  <span className="badge badge-success">{product.stock} items available</span>
                ) : (
                  <span className="badge badge-danger">Temporarily Out of Stock</span>
                )}
              </div>

              {product.stock > 0 && (
                <>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}>
                    <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>Quantity to Buy:</span>
                    <select
                      value={qty}
                      onChange={(e) => setQty(Number(e.target.value))}
                      style={{
                        padding: '6px 12px',
                        background: 'rgba(255, 255, 255, 0.05)',
                        border: '1px solid var(--border-color)',
                        borderRadius: '6px',
                        width: '80px',
                        cursor: 'pointer',
                      }}
                    >
                      {[...Array(Math.min(product.stock, 10)).keys()].map((x) => (
                        <option key={x + 1} value={x + 1}>
                          {x + 1}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    onClick={onAddToCart}
                    className="btn btn-primary"
                    style={{ width: '100%', padding: '14px', marginTop: '6px' }}
                  >
                    <ShoppingCart size={18} />
                    <span>{addedFlag ? 'Added to Cart Successfully!' : 'Add to Shopping Cart'}</span>
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      <style>{`
        @media (max-width: 768px) {
          .product-details-container {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};

export default ProductDetails;
