import React from 'react';

/**
 * Standard progress spinner loading indicator
 */
const Spinner = () => {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '50px 20px',
      width: '100%',
    }}>
      <div className="spinner-loader" style={{
        width: '45px',
        height: '45px',
        border: '3px solid rgba(255, 255, 255, 0.08)',
        borderRadius: '50%',
        borderTop: '3px solid var(--primary)',
        animation: 'spin 0.8s linear infinite',
      }}></div>
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default Spinner;
