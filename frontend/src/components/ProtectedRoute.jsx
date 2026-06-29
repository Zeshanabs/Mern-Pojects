import React from 'react';
import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

/**
 * Route protection wrapper component
 * @param {object} props
 * @param {React.ReactNode} props.children - Target children route
 * @param {boolean} props.adminOnly - Limit access to admin role accounts
 */
const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { userInfo } = useSelector((state) => state.auth);

  if (!userInfo) {
    // Re-route to login if not logged in
    return <Navigate to="/login" replace />;
  }

  if (adminOnly && userInfo.role !== 'admin') {
    // Re-route to home if administrative privileges are required but user is a standard customer
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;
