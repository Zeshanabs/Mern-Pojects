import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import axios from 'axios';
import { User, Mail, Lock, FileText, CheckCircle2, AlertCircle } from 'lucide-react';
import { updateProfile, clearAuthError } from '../redux/slices/authSlice';
import Spinner from '../components/Spinner';

/**
 * User account profile page showing shipping orders history and credentials settings
 */
const Profile = () => {
  const dispatch = useDispatch();

  const { userInfo, loading, error } = useSelector((state) => state.auth);

  const [name, setName] = useState(userInfo?.name || '');
  const [email, setEmail] = useState(userInfo?.email || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState(null);

  useEffect(() => {
    dispatch(clearAuthError());
    setSuccessMessage('');
    setPasswordError('');

    const fetchMyOrders = async () => {
      try {
        setOrdersLoading(true);
        const config = {
          headers: {
            Authorization: `Bearer ${userInfo.token}`,
          },
        };
        const { data } = await axios.get('/api/orders/my-orders', config);
        setOrders(data);
        setOrdersLoading(false);
      } catch (err) {
        console.error("Error loading user orders:", err);
        setOrdersError(
          err.response && err.response.data.message 
            ? err.response.data.message 
            : err.message
        );
        setOrdersLoading(false);
      }
    };

    if (userInfo) {
      fetchMyOrders();
    }
  }, [userInfo, dispatch]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setPasswordError('');
    setSuccessMessage('');

    if (password !== confirmPassword) {
      setPasswordError('Passwords do not match');
      return;
    }

    try {
      const result = await dispatch(updateProfile({ name, email, password })).unwrap();
      if (result) {
        setSuccessMessage('Profile settings updated successfully!');
        setPassword('');
        setConfirmPassword('');
      }
    } catch (err) {
      // Handled globally by store auth errors
    }
  };

  return (
    <div className="container animate-fade-in" style={{ paddingBottom: '60px' }}>
      <h1 style={{ fontSize: '32px', fontWeight: 800, marginBottom: '24px', textAlign: 'left' }}>
        User Account Profile
      </h1>

      <div className="profile-grid" style={{
        display: 'grid',
        gridTemplateColumns: '1fr 2fr',
        gap: '40px',
        alignItems: 'start',
      }}>
        
        {/* Left Column: Edit Settings panel */}
        <div className="glass-card">
          <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '20px', margin: 0 }}>Update Details</h2>

          {/* Form error warning */}
          {(error || passwordError) && (
            <div className="glass-card" style={{
              background: 'rgba(239, 68, 68, 0.08)',
              borderColor: 'rgba(239, 68, 68, 0.25)',
              color: 'var(--danger)',
              padding: '10px 14px',
              margin: '16px 0',
              fontSize: '14px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}>
              <AlertCircle size={16} style={{ flexShrink: 0 }} />
              <span>{error || passwordError}</span>
            </div>
          )}

          {/* Form success notifier */}
          {successMessage && (
            <div className="glass-card" style={{
              background: 'rgba(16, 185, 129, 0.08)',
              borderColor: 'rgba(16, 185, 129, 0.25)',
              color: 'var(--success)',
              padding: '10px 14px',
              margin: '16px 0',
              fontSize: '14px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}>
              <CheckCircle2 size={16} style={{ flexShrink: 0 }} />
              <span>{successMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '16px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '14px', color: 'var(--text-secondary)', fontWeight: 500 }}>Full Name</label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <User size={16} style={{ position: 'absolute', left: '14px', color: 'var(--text-muted)' }} />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  style={{ width: '100%', paddingLeft: '40px' }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '14px', color: 'var(--text-secondary)', fontWeight: 500 }}>Email Address</label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <Mail size={16} style={{ position: 'absolute', left: '14px', color: 'var(--text-muted)' }} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  style={{ width: '100%', paddingLeft: '40px' }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '14px', color: 'var(--text-secondary)', fontWeight: 500 }}>New Password</label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <Lock size={16} style={{ position: 'absolute', left: '14px', color: 'var(--text-muted)' }} />
                <input
                  type="password"
                  placeholder="Keep blank to remain unchanged"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{ width: '100%', paddingLeft: '40px' }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '14px', color: 'var(--text-secondary)', fontWeight: 500 }}>Confirm New Password</label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <Lock size={16} style={{ position: 'absolute', left: '14px', color: 'var(--text-muted)' }} />
                <input
                  type="password"
                  placeholder="Keep blank to remain unchanged"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  style={{ width: '100%', paddingLeft: '40px' }}
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
              style={{
                padding: '12px',
                marginTop: '10px',
                justifyContent: 'center',
              }}
            >
              {loading ? 'Updating credentials...' : 'Save Settings'}
            </button>
          </form>
        </div>

        {/* Right Column: Order History list */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <h2 style={{ fontSize: '20px', fontWeight: 700, textAlign: 'left', margin: 0 }}>Order History</h2>

          {ordersLoading ? (
            <Spinner />
          ) : ordersError ? (
            <div className="glass-card" style={{ color: 'var(--danger)', padding: '24px' }}>
              <p style={{ fontWeight: 600 }}>{ordersError}</p>
            </div>
          ) : orders.length === 0 ? (
            <div className="glass-card" style={{ textAlign: 'center', padding: '50px 20px', color: 'var(--text-secondary)' }}>
              <FileText size={48} style={{ marginBottom: '16px', opacity: 0.5 }} />
              <p style={{ fontSize: '16px' }}>No order history records were found under this user account.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              {orders.map((order) => (
                <div key={order._id} className="glass-card" style={{ padding: '24px' }}>
                  
                  {/* Order header information */}
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '12px',
                    borderBottom: '1px solid var(--border-color)',
                    paddingBottom: '14px',
                    marginBottom: '18px',
                  }}>
                    <div>
                      <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                        ORDER REF: <span style={{ fontFamily: 'monospace', fontWeight: 700, color: 'var(--text-primary)' }}>{order._id}</span>
                      </p>
                      <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>
                        Date: {new Date(order.createdAt).toLocaleString()}
                      </p>
                    </div>

                    <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                      {/* Payment tag */}
                      {order.isPaid ? (
                        <span className="badge badge-success">
                          Paid
                        </span>
                      ) : (
                        <span className="badge badge-danger">Unpaid</span>
                      )}

                      {/* Delivery tag */}
                      {order.status === 'Delivered' ? (
                        <span className="badge badge-success">Delivered</span>
                      ) : order.status === 'Shipped' ? (
                        <span className="badge badge-warning">Shipped</span>
                      ) : (
                        <span className="badge badge-info">Pending</span>
                      )}
                    </div>
                  </div>

                  {/* Order items lists */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    {order.orderItems.map((item) => (
                      <div key={item.product} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            style={{ width: '45px', height: '45px', borderRadius: '6px', objectFit: 'cover', border: '1px solid var(--border-color)' }}
                          />
                          <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>{item.name} (x{item.qty})</span>
                        </div>
                        <span style={{ fontSize: '14px', fontWeight: 700 }}>₹{(item.price * item.qty).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>

                  {/* Order footer summaries */}
                  <div style={{
                    marginTop: '18px',
                    borderTop: '1px dashed var(--border-color)',
                    paddingTop: '14px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}>
                    <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Method: {order.paymentMethod}</span>
                    <span style={{ fontSize: '16px', fontWeight: 700 }}>
                      Paid Amount: <span className="text-gradient">₹{order.totalPrice.toFixed(2)}</span>
                    </span>
                  </div>

                </div>
              ))}
            </div>
          )}
        </div>

      </div>

      <style>{`
        @media (max-width: 768px) {
          .profile-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};

export default Profile;
