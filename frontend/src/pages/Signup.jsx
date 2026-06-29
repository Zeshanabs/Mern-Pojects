import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Mail, Lock, User, Key, AlertCircle, ArrowRight, CheckCircle } from 'lucide-react';
import { sendOtp, signup, resetOtpState, clearAuthError } from '../redux/slices/authSlice';

/**
 * Signup registration page featuring OTP email validation
 */
const Signup = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [otpVal, setOtpVal] = useState('');
  const [pwdMatchError, setPwdMatchError] = useState('');

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const { userInfo, loading, error, otpSent, otpLoading, otpError } = useSelector(
    (state) => state.auth
  );

  const redirect = new URLSearchParams(location.search).get('redirect') || '/';

  useEffect(() => {
    dispatch(clearAuthError());
    dispatch(resetOtpState());
    
    if (userInfo) {
      navigate(redirect);
    }
  }, [userInfo, navigate, redirect, dispatch]);

  const onSendOtp = (e) => {
    e.preventDefault();
    setPwdMatchError('');
    if (password !== confirmPassword) {
      setPwdMatchError('Password validation failed: password fields do not match');
      return;
    }
    dispatch(sendOtp(email));
  };

  const onRegisterUser = (e) => {
    e.preventDefault();
    dispatch(signup({ name, email, password, otp: otpVal }));
  };

  return (
    <div className="container animate-fade-in" style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '40px 20px',
      minHeight: '80vh',
    }}>
      <div className="glass-card glow-card" style={{
        width: '100%',
        maxWidth: '430px',
        padding: '36px',
      }}>
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <h2 style={{ fontSize: '26px', fontWeight: 800, marginBottom: '6px' }}>Create Account</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Complete signup to access secure checkout.</p>
        </div>

        {/* Display validation or connection errors */}
        {(error || pwdMatchError || otpError) && (
          <div className="glass-card" style={{
            background: 'rgba(239, 68, 68, 0.08)',
            borderColor: 'rgba(239, 68, 68, 0.25)',
            color: 'var(--danger)',
            padding: '12px 16px',
            marginBottom: '20px',
            fontSize: '14px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
          }}>
            <AlertCircle size={16} style={{ flexShrink: 0 }} />
            <span>{error || pwdMatchError || otpError}</span>
          </div>
        )}

        {!otpSent ? (
          /* Step 1: Collect user credentials */
          <form onSubmit={onSendOtp} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            
            {/* Name */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '14px', color: 'var(--text-secondary)', fontWeight: 500 }}>Full Name</label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <User size={16} style={{ position: 'absolute', left: '14px', color: 'var(--text-muted)' }} />
                <input
                  type="text"
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  style={{ width: '100%', paddingLeft: '40px' }}
                />
              </div>
            </div>

            {/* Email */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '14px', color: 'var(--text-secondary)', fontWeight: 500 }}>Email Address</label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <Mail size={16} style={{ position: 'absolute', left: '14px', color: 'var(--text-muted)' }} />
                <input
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  style={{ width: '100%', paddingLeft: '40px' }}
                />
              </div>
            </div>

            {/* Password */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '14px', color: 'var(--text-secondary)', fontWeight: 500 }}>Password</label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <Lock size={16} style={{ position: 'absolute', left: '14px', color: 'var(--text-muted)' }} />
                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  style={{ width: '100%', paddingLeft: '40px' }}
                />
              </div>
            </div>

            {/* Confirm Password */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '14px', color: 'var(--text-secondary)', fontWeight: 500 }}>Confirm Password</label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <Lock size={16} style={{ position: 'absolute', left: '14px', color: 'var(--text-muted)' }} />
                <input
                  type="password"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  style={{ width: '100%', paddingLeft: '40px' }}
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={otpLoading}
              style={{
                padding: '12px',
                marginTop: '10px',
                justifyContent: 'center',
              }}
            >
              {otpLoading ? 'Requesting One-Time Password...' : (
                <>
                  <span>Send OTP Code</span>
                  <ArrowRight size={15} />
                </>
              )}
            </button>
          </form>
        ) : (
          /* Step 2: Validate Email Verification OTP */
          <form onSubmit={onRegisterUser} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div className="glass-card" style={{
              background: 'rgba(16, 185, 129, 0.08)',
              borderColor: 'rgba(16, 185, 129, 0.25)',
              color: 'var(--success)',
              padding: '12px 16px',
              fontSize: '14px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
            }}>
              <CheckCircle size={16} style={{ flexShrink: 0 }} />
              <span>OTP verification code dispatched to <strong>{email}</strong>.</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '14px', color: 'var(--text-secondary)', fontWeight: 500 }}>Enter 6-Digit OTP</label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <Key size={16} style={{ position: 'absolute', left: '14px', color: 'var(--text-muted)' }} />
                <input
                  type="text"
                  placeholder="123456"
                  maxLength={6}
                  value={otpVal}
                  onChange={(e) => setOtpVal(e.target.value)}
                  required
                  style={{
                    width: '100%',
                    paddingLeft: '40px',
                    letterSpacing: '5px',
                    textAlign: 'center',
                    fontWeight: 'bold',
                    fontSize: '18px',
                  }}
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
              {loading ? 'Creating account...' : 'Verify OTP & Complete Sign Up'}
            </button>

            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => dispatch(sendOtp(email))}
              disabled={otpLoading}
              style={{ justifyContent: 'center' }}
            >
              {otpLoading ? 'Re-sending...' : 'Resend Verification Code'}
            </button>
            
            <button
              type="button"
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--text-secondary)',
                fontSize: '13px',
                marginTop: '6px',
                alignSelf: 'center',
                cursor: 'pointer',
              }}
              onClick={() => dispatch(resetOtpState())}
            >
              Modify Signup Details
            </button>
          </form>
        )}

        <p style={{
          textAlign: 'center',
          marginTop: '24px',
          fontSize: '14px',
          color: 'var(--text-secondary)',
        }}>
          Already registered?{' '}
          <Link to={redirect !== '/' ? `/login?redirect=${redirect}` : '/login'} style={{
            color: 'var(--primary)',
            fontWeight: 600,
          }}>
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Signup;
