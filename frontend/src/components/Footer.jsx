import React from 'react';
import { ShoppingBag } from 'lucide-react';

/**
 * Common Footer component
 */
const Footer = () => {
  return (
    <footer className="glass-card" style={{
      borderRadius: '16px 16px 0 0',
      borderBottom: 'none',
      marginTop: '60px',
      padding: '30px 20px',
      textAlign: 'center',
    }}>
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '12px',
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          fontWeight: 700,
          fontSize: '20px',
        }} className="text-gradient">
          <ShoppingBag size={22} />
          <span>ShopNest</span>
        </div>
        <p style={{
          fontSize: '14px',
          color: 'var(--text-secondary)',
          maxWidth: '500px',
          lineHeight: '1.6',
        }}>
          A premium monolithic MERN stack project featuring JWT validation, Redux state storage, Razorpay checkout gateway, Cloudinary image hosting, and Nodemailer email triggers.
        </p>
        <p style={{
          fontSize: '12px',
          color: 'var(--text-muted)',
          marginTop: '15px',
        }}>
          ShopNest E-Commerce Platform &copy; {new Date().getFullYear()}. Created in pair-programming with Antigravity.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
