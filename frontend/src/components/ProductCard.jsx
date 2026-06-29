import React from 'react';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { ShoppingCart, Eye } from 'lucide-react';
import { addToCart } from '../redux/slices/cartSlice';

/**
 * Interactive product card display component
 * @param {object} props
 * @param {object} props.product - The product database object
 */
const ProductCard = ({ product }) => {
  const dispatch = useDispatch();

  const handleAddToCart = (e) => {
    e.preventDefault(); // Prevent linking to details page on button click
    dispatch(
      addToCart({
        product: product._id,
        name: product.name,
        imageUrl: product.imageUrl,
        price: product.price,
        qty: 1,
        stock: product.stock,
      })
    );
  };

  return (
    <div className="glass-card glow-card" style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      padding: '18px',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Product Image Frame */}
      <Link to={`/product/${product._id}`} style={{
        display: 'block',
        width: '100%',
        height: '210px',
        borderRadius: '12px',
        overflow: 'hidden',
        background: 'rgba(255, 255, 255, 0.01)',
        marginBottom: '16px',
        position: 'relative',
      }} className="product-image-link">
        <img
          src={product.imageUrl}
          alt={product.name}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transition: 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
          }}
          className="product-card-img"
        />
        {/* Quick view hover cover */}
        <div style={{
          position: 'absolute',
          inset: 0,
          background: 'rgba(99, 102, 241, 0.15)',
          opacity: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'all 0.3s ease',
        }} className="quick-view-overlay">
          <div style={{
            background: 'var(--primary-gradient)',
            borderRadius: '50%',
            padding: '10px',
            color: '#fff',
            boxShadow: 'var(--glow-shadow)',
          }}>
            <Eye size={20} />
          </div>
        </div>
      </Link>

      {/* Category Header */}
      <span style={{
        fontSize: '11px',
        textTransform: 'uppercase',
        letterSpacing: '1.5px',
        color: 'var(--secondary)',
        fontWeight: 700,
        marginBottom: '8px',
      }}>
        {product.category}
      </span>

      {/* Product Title */}
      <Link to={`/product/${product._id}`} style={{ marginBottom: '8px' }}>
        <h3 style={{
          fontSize: '18px',
          fontWeight: 600,
          color: 'var(--text-primary)',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }} title={product.name}>
          {product.name}
        </h3>
      </Link>

      {/* Description Text */}
      <p style={{
        fontSize: '13px',
        color: 'var(--text-secondary)',
        marginBottom: '16px',
        display: '-webkit-box',
        WebkitLineClamp: 2,
        WebkitBoxOrient: 'vertical',
        overflow: 'hidden',
        height: '38px',
        lineHeight: '1.4',
      }}>
        {product.description}
      </p>

      {/* Card Purchase controls footer */}
      <div style={{
        marginTop: 'auto',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: '14px',
        borderTop: '1px solid var(--border-color)',
      }}>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Price</span>
          <span style={{ fontSize: '20px', fontWeight: 800, color: 'var(--text-primary)' }}>
            ₹{product.price.toFixed(2)}
          </span>
        </div>

        {product.stock > 0 ? (
          <button
            onClick={handleAddToCart}
            className="btn btn-primary"
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              fontSize: '13px',
            }}
          >
            <ShoppingCart size={14} />
            <span>Add</span>
          </button>
        ) : (
          <span className="badge badge-danger">Sold Out</span>
        )}
      </div>

      <style>{`
        .product-image-link:hover .product-card-img {
          transform: scale(1.08);
        }
        .product-image-link:hover .quick-view-overlay {
          opacity: 1;
        }
      `}</style>
    </div>
  );
};

export default ProductCard;
