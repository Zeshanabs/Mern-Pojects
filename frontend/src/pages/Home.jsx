import React, { useEffect, useState } from 'react';
import axios from 'axios';
import ProductCard from '../components/ProductCard';
import Spinner from '../components/Spinner';

/**
 * Main Home Landing Page
 * @param {object} props
 * @param {string} props.searchTerm - Search filter text passed from Navbar
 */
const Home = ({ searchTerm }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        let url = `/api/products?keyword=${searchTerm}`;
        if (selectedCategory) {
          url += `&category=${selectedCategory}`;
        }
        const { data } = await axios.get(url);
        setProducts(data);
        
        // Auto-extract distinct categories for dynamic filter pills
        const uniqueCats = [...new Set(data.map((p) => p.category))];
        // Populate if empty or updated
        if (categories.length === 0 && uniqueCats.length > 0) {
          setCategories(uniqueCats);
        }
        
        setLoading(false);
      } catch (err) {
        console.error("Error loading products:", err);
        setError(err.response && err.response.data.message ? err.response.data.message : err.message);
        setLoading(false);
      }
    };

    fetchProducts();
  }, [searchTerm, selectedCategory]);

  return (
    <div className="container animate-fade-in">
      {/* Styled Glassmorphic Hero Banner */}
      <div className="glass-card glow-card" style={{
        background: 'var(--primary-gradient)',
        padding: '50px 30px',
        textAlign: 'center',
        marginBottom: '40px',
        position: 'relative',
        overflow: 'hidden',
        border: 'none',
      }}>
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'radial-gradient(circle, rgba(255,255,255,0.1) 0%, rgba(0,0,0,0) 80%)',
          pointerEvents: 'none',
        }}></div>
        <h1 style={{
          fontSize: '44px',
          fontWeight: 800,
          color: '#ffffff',
          marginBottom: '10px',
          lineHeight: '1.2',
        }}>
          Find Your Perfect Setup
        </h1>
        <p style={{
          fontSize: '18px',
          color: 'rgba(255, 255, 255, 0.85)',
          maxWidth: '650px',
          margin: '0 auto 20px auto',
        }}>
          Welcome to ShopNest. Browse premium quality electronics, fashion essentials, and designer accessories verified for security.
        </p>
      </div>

      {/* Category Pills Filtering Section */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '15px',
        marginBottom: '30px',
      }}>
        <h2 style={{ fontSize: '22px', fontWeight: 700, margin: 0 }}>
          {selectedCategory ? `${selectedCategory} Collection` : 'All Available Items'}
        </h2>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
          <span style={{ fontSize: '13px', color: 'var(--text-secondary)', marginRight: '4px' }}>Categories:</span>
          <button
            onClick={() => setSelectedCategory('')}
            className={`btn ${selectedCategory === '' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '6px 14px', fontSize: '13px', borderRadius: '6px' }}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`btn ${selectedCategory === cat ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '6px 14px', fontSize: '13px', borderRadius: '6px' }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Product Display */}
      {loading ? (
        <Spinner />
      ) : error ? (
        <div className="glass-card" style={{ textAlign: 'center', color: 'var(--danger)', padding: '40px' }}>
          <p style={{ fontWeight: 600 }}>{error}</p>
        </div>
      ) : products.length === 0 ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: '60px', color: 'var(--text-secondary)' }}>
          <p style={{ fontSize: '18px' }}>No products matching your search criteria were found.</p>
        </div>
      ) : (
        <div className="product-grid">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Home;
