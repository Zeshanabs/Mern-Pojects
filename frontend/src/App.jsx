import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import ProductDetails from './pages/ProductDetails';
import Cart from './pages/Cart';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Checkout from './pages/Checkout';
import Profile from './pages/Profile';
import AdminDashboard from './pages/AdminDashboard';
import ProtectedRoute from './components/ProtectedRoute';
import './App.css';

/**
 * Main Client Router Entry Point
 */
function App() {
  const [searchTerm, setSearchTerm] = useState('');

  return (
    <Router>
      <div className="main-layout">
        
        {/* Responsive Header Navigation */}
        <Navbar setSearchTerm={setSearchTerm} />
        
        {/* Main Content Area */}
        <main style={{ minHeight: '80vh', padding: '10px 0 40px 0' }}>
          <Routes>
            {/* Public catalogs browsing */}
            <Route path="/" element={<Home searchTerm={searchTerm} />} />
            <Route path="/product/:id" element={<ProductDetails />} />
            <Route path="/cart" element={<Cart />} />
            
            {/* Guest credential gates */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            
            {/* Secure checkout page */}
            <Route
              path="/checkout"
              element={
                <ProtectedRoute>
                  <Checkout />
                </ProtectedRoute>
              }
            />
            
            {/* Secured user profile order records */}
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              }
            />
            
            {/* Secured administration statistics & CRUD panels */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute adminOnly={true}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
          </Routes>
        </main>
        
        {/* Footer */}
        <Footer />
        
      </div>
    </Router>
  );
}

export default App;
