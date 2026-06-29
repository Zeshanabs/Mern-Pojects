import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { ShoppingCart, User, LogOut, LayoutDashboard, Search, Menu, X, ShoppingBag } from 'lucide-react';
import { logout } from '../redux/slices/authSlice';

/**
 * Global Navigation Header Component
 * @param {object} props
 * @param {function} props.setSearchTerm - Callback to update global search query
 */
const Navbar = ({ setSearchTerm }) => {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [searchVal, setSearchVal] = useState('');
  
  const dispatch = useDispatch();
  const navigate = useNavigate();
  
  const { userInfo } = useSelector((state) => state.auth);
  const { cartItems } = useSelector((state) => state.cart);

  const cartTotalQty = cartItems.reduce((acc, item) => acc + item.qty, 0);

  const onLogoutClick = () => {
    dispatch(logout());
    navigate('/');
    setIsMobileOpen(false);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (setSearchTerm) {
      setSearchTerm(searchVal);
    }
    navigate('/');
  };

  return (
    <nav className="glass-card" style={{
      borderRadius: '0 0 16px 16px',
      borderTop: 'none',
      margin: '0 auto 30px auto',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      padding: '14px 24px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
    }}>
      {/* Brand Logo */}
      <Link to="/" className="text-gradient" style={{
        fontSize: '26px',
        fontWeight: 800,
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
      }} onClick={() => { setSearchVal(''); setSearchTerm && setSearchTerm(''); }}>
        <ShoppingBag size={28} color="#6366f1" style={{ filter: 'drop-shadow(0 0 8px rgba(99, 102, 241, 0.4))' }} />
        <span>ShopNest</span>
      </Link>

      {/* Global Search Bar */}
      <form onSubmit={handleSearch} style={{
        display: 'flex',
        alignItems: 'center',
        flexGrow: 1,
        maxWidth: '420px',
        margin: '0 24px',
        position: 'relative',
      }} className="nav-search-form">
        <input
          type="text"
          placeholder="Search products, brands..."
          value={searchVal}
          onChange={(e) => setSearchVal(e.target.value)}
          style={{
            width: '100%',
            padding: '10px 42px 10px 18px',
            borderRadius: '999px',
            fontSize: '14px',
          }}
        />
        <button type="submit" style={{
          position: 'absolute',
          right: '14px',
          background: 'none',
          border: 'none',
          color: 'var(--text-secondary)',
          display: 'flex',
          alignItems: 'center',
        }}>
          <Search size={16} />
        </button>
      </form>

      {/* Desktop Menu Link Options */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '24px',
      }} className="nav-desktop-links">
        <Link to="/cart" style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          position: 'relative',
          fontWeight: 600,
        }}>
          <ShoppingCart size={20} />
          <span>Cart</span>
          {cartTotalQty > 0 && (
            <span style={{
              position: 'absolute',
              top: '-8px',
              right: '-12px',
              background: 'var(--primary-gradient)',
              color: '#ffffff',
              fontSize: '10px',
              fontWeight: 800,
              borderRadius: '50%',
              width: '18px',
              height: '18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: 'var(--glow-shadow)',
            }}>
              {cartTotalQty}
            </span>
          )}
        </Link>

        {userInfo ? (
          <>
            {userInfo.role === 'admin' && (
              <Link to="/admin" style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                color: 'var(--secondary)',
                fontWeight: 600,
              }}>
                <LayoutDashboard size={20} />
                <span>Dashboard</span>
              </Link>
            )}

            <Link to="/profile" style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontWeight: 600,
            }}>
              <User size={20} />
              <span>{userInfo.name.split(' ')[0]}</span>
            </Link>

            <button onClick={onLogoutClick} className="btn-icon-only" title="Sign Out" style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <LogOut size={16} />
            </button>
          </>
        ) : (
          <Link to="/login" className="btn btn-primary" style={{ padding: '8px 20px', fontSize: '14px' }}>
            Sign In
          </Link>
        )}
      </div>

      {/* Mobile Hamburger toggle */}
      <button 
        className="btn-icon-only nav-mobile-hamburger" 
        onClick={() => setIsMobileOpen(!isMobileOpen)}
        style={{ display: 'none' }}
      >
        {isMobileOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Mobile Drawer Panel */}
      {isMobileOpen && (
        <div className="glass-card nav-mobile-drawer" style={{
          position: 'absolute',
          top: '100%',
          right: '24px',
          left: '24px',
          marginTop: '10px',
          padding: '20px',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
          boxShadow: 'var(--glass-shadow)',
          zIndex: 99,
        }}>
          <Link to="/cart" onClick={() => setIsMobileOpen(false)} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ShoppingCart size={18} />
            <span>Cart ({cartTotalQty})</span>
          </Link>

          {userInfo ? (
            <>
              {userInfo.role === 'admin' && (
                <Link to="/admin" onClick={() => setIsMobileOpen(false)} style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--secondary)' }}>
                  <LayoutDashboard size={18} />
                  <span>Dashboard</span>
                </Link>
              )}
              <Link to="/profile" onClick={() => setIsMobileOpen(false)} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <User size={18} />
                <span>My Profile ({userInfo.name})</span>
              </Link>
              <button 
                onClick={onLogoutClick} 
                className="btn btn-danger" 
                style={{ width: '100%', padding: '10px', justifyContent: 'center' }}
              >
                <LogOut size={16} />
                <span>Sign Out</span>
              </button>
            </>
          ) : (
            <Link to="/login" onClick={() => setIsMobileOpen(false)} className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
              Sign In
            </Link>
          )}
        </div>
      )}

      <style>{`
        @media (max-width: 768px) {
          .nav-desktop-links, .nav-search-form {
            display: none !important;
          }
          .nav-mobile-hamburger {
            display: flex !important;
          }
        }
      `}</style>
    </nav>
  );
};

export default Navbar;
