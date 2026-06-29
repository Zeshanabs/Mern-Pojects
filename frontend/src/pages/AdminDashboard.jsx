import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import axios from 'axios';
import { Plus, Edit2, Trash2, Users, ShoppingBag, DollarSign, Upload, AlertCircle } from 'lucide-react';
import Spinner from '../components/Spinner';

/**
 * Administrative panel dashboard
 */
const AdminDashboard = () => {
  const { userInfo } = useSelector((state) => state.auth);

  // Analytics
  const [analytics, setAnalytics] = useState(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(true);

  // Catalog Products
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);

  // Orders
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);

  // UI state
  const [activeTab, setActiveTab] = useState('products'); // 'products' | 'orders'
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Add/Edit Product Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null); // null when creating, product object when modifying
  const [prodName, setProdName] = useState('');
  const [prodDescription, setProdDescription] = useState('');
  const [prodPrice, setProdPrice] = useState('');
  const [prodCategory, setProdCategory] = useState('');
  const [prodStock, setProdStock] = useState('');
  const [prodImage, setProdImage] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);

  const requestConfig = {
    headers: {
      Authorization: `Bearer ${userInfo.token}`,
    },
  };

  const fetchAnalytics = async () => {
    try {
      setAnalyticsLoading(true);
      const { data } = await axios.get('/api/orders/admin/analytics', requestConfig);
      setAnalytics(data);
      setAnalyticsLoading(false);
    } catch (err) {
      console.error("Error loading admin metrics:", err);
      setAnalyticsLoading(false);
    }
  };

  const fetchProducts = async () => {
    try {
      setProductsLoading(true);
      const { data } = await axios.get('/api/products');
      setProducts(data);
      setProductsLoading(false);
    } catch (err) {
      console.error("Error loading products catalog:", err);
      setProductsLoading(false);
    }
  };

  const fetchOrders = async () => {
    try {
      setOrdersLoading(true);
      const { data } = await axios.get('/api/orders', requestConfig);
      setOrders(data);
      setOrdersLoading(false);
    } catch (err) {
      console.error("Error loading global orders list:", err);
      setOrdersLoading(false);
    }
  };

  useEffect(() => {
    if (userInfo) {
      fetchAnalytics();
      fetchProducts();
      fetchOrders();
    }
  }, [userInfo]);

  const handleOpenAddModal = () => {
    setEditingProduct(null);
    setProdName('');
    setProdDescription('');
    setProdPrice('');
    setProdCategory('');
    setProdStock('');
    setProdImage(null);
    setErrorMsg('');
    setModalOpen(true);
  };

  const handleOpenEditModal = (product) => {
    setEditingProduct(product);
    setProdName(product.name);
    setProdDescription(product.description);
    setProdPrice(product.price);
    setProdCategory(product.category);
    setProdStock(product.stock);
    setProdImage(null); // Keep old unless new one selected
    setErrorMsg('');
    setModalOpen(true);
  };

  const handleModalSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setModalLoading(true);

    const formData = new FormData();
    formData.append('name', prodName);
    formData.append('description', prodDescription);
    formData.append('price', prodPrice);
    formData.append('category', prodCategory);
    formData.append('stock', prodStock);
    if (prodImage) {
      formData.append('image', prodImage);
    }

    try {
      const multipartConfig = {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${userInfo.token}`,
        },
      };

      if (editingProduct) {
        // Edit existing product
        await axios.put(`/api/products/${editingProduct._id}`, formData, multipartConfig);
        setSuccessMsg('Product details modified successfully!');
      } else {
        // Add new product
        if (!prodImage) {
          setErrorMsg('An image file is required to create a new product');
          setModalLoading(false);
          return;
        }
        await axios.post('/api/products', formData, multipartConfig);
        setSuccessMsg('New product published successfully!');
      }

      // Reload admin resources
      fetchProducts();
      fetchAnalytics();
      setModalOpen(false);
      setModalLoading(false);
    } catch (err) {
      console.error(err);
      setErrorMsg(err.response && err.response.data.message ? err.response.data.message : err.message);
      setModalLoading(false);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Delete this product? This action is irreversible.')) return;
    setErrorMsg('');
    setSuccessMsg('');
    try {
      await axios.delete(`/api/products/${id}`, requestConfig);
      setSuccessMsg('Product catalog record deleted successfully');
      fetchProducts();
      fetchAnalytics();
    } catch (err) {
      console.error(err);
      setErrorMsg(err.response && err.response.data.message ? err.response.data.message : err.message);
    }
  };

  const handleOrderStatusChange = async (orderId, newStatus) => {
    setErrorMsg('');
    setSuccessMsg('');
    try {
      await axios.put(`/api/orders/${orderId}/status`, { status: newStatus }, requestConfig);
      setSuccessMsg(`Order status updated to "${newStatus}"`);
      fetchOrders();
      fetchAnalytics();
    } catch (err) {
      console.error(err);
      setErrorMsg(err.response && err.response.data.message ? err.response.data.message : err.message);
    }
  };

  return (
    <div className="container animate-fade-in" style={{ paddingBottom: '60px' }}>
      <h1 style={{ fontSize: '32px', fontWeight: 800, marginBottom: '30px', textAlign: 'left' }}>
        Admin Dashboard
      </h1>

      {/* Metrics analytics cards row */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '24px',
        marginBottom: '40px',
      }}>
        
        {/* Total Revenue */}
        <div className="glass-card glow-card" style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{ background: 'rgba(99, 102, 241, 0.1)', padding: '14px', borderRadius: '12px' }}>
            <DollarSign size={26} color="#6366f1" />
          </div>
          <div>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Total Revenue</p>
            <h3 style={{ fontSize: '24px', fontWeight: 800, margin: 0 }} className="text-gradient">
              {analyticsLoading ? '...' : `₹${analytics?.totalRevenue?.toFixed(2) || '0.00'}`}
            </h3>
          </div>
        </div>

        {/* Total Orders */}
        <div className="glass-card glow-card" style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{ background: 'rgba(6, 182, 212, 0.1)', padding: '14px', borderRadius: '12px' }}>
            <ShoppingBag size={26} color="#06b6d4" />
          </div>
          <div>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Total Orders</p>
            <h3 style={{ fontSize: '24px', fontWeight: 800, margin: 0 }}>
              {analyticsLoading ? '...' : analytics?.totalOrders || 0}
            </h3>
          </div>
        </div>

        {/* Total Users */}
        <div className="glass-card glow-card" style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{ background: 'rgba(139, 92, 246, 0.1)', padding: '14px', borderRadius: '12px' }}>
            <Users size={26} color="#8b5cf6" />
          </div>
          <div>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Active Customers</p>
            <h3 style={{ fontSize: '24px', fontWeight: 800, margin: 0 }}>
              {analyticsLoading ? '...' : analytics?.totalUsers || 0}
            </h3>
          </div>
        </div>

      </div>

      {/* Feedback banner messages */}
      {successMsg && (
        <div className="glass-card" style={{
          background: 'rgba(16, 185, 129, 0.08)',
          borderColor: 'rgba(16, 185, 129, 0.25)',
          color: 'var(--success)',
          padding: '12px 16px',
          marginBottom: '25px',
        }}>
          <p style={{ fontWeight: 600, margin: 0 }}>{successMsg}</p>
        </div>
      )}

      {errorMsg && (
        <div className="glass-card" style={{
          background: 'rgba(239, 68, 68, 0.08)',
          borderColor: 'rgba(239, 68, 68, 0.25)',
          color: 'var(--danger)',
          padding: '12px 16px',
          marginBottom: '25px',
        }}>
          <p style={{ fontWeight: 600, margin: 0 }}>{errorMsg}</p>
        </div>
      )}

      {/* Tabs controllers */}
      <div style={{
        display: 'flex',
        borderBottom: '1px solid var(--border-color)',
        marginBottom: '24px',
        gap: '24px',
      }}>
        <button
          onClick={() => setActiveTab('products')}
          style={{
            background: 'none',
            border: 'none',
            color: activeTab === 'products' ? 'var(--primary)' : 'var(--text-secondary)',
            fontSize: '16px',
            fontWeight: 700,
            padding: '10px 4px',
            cursor: 'pointer',
            borderBottom: activeTab === 'products' ? '3px solid var(--primary)' : '3px solid transparent',
          }}
        >
          Catalog Management
        </button>

        <button
          onClick={() => setActiveTab('orders')}
          style={{
            background: 'none',
            border: 'none',
            color: activeTab === 'orders' ? 'var(--primary)' : 'var(--text-secondary)',
            fontSize: '16px',
            fontWeight: 700,
            padding: '10px 4px',
            cursor: 'pointer',
            borderBottom: activeTab === 'orders' ? '3px solid var(--primary)' : '3px solid transparent',
          }}
        >
          Delivery Management
        </button>
      </div>

      {/* Products catalog list panel */}
      {activeTab === 'products' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: '20px', fontWeight: 700, margin: 0 }}>Catalog Items</h2>
            <button onClick={handleOpenAddModal} className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '13px' }}>
              <Plus size={16} />
              <span>Add Catalog Item</span>
            </button>
          </div>

          {productsLoading ? (
            <Spinner />
          ) : (
            <div className="table-container">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Item Details</th>
                    <th>Category</th>
                    <th style={{ textAlign: 'right' }}>Price</th>
                    <th style={{ textAlign: 'center' }}>Inventory</th>
                    <th style={{ textAlign: 'center' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => (
                    <tr key={p._id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <img
                            src={p.imageUrl}
                            alt={p.name}
                            style={{ width: '45px', height: '45px', borderRadius: '6px', objectFit: 'cover', border: '1px solid var(--border-color)' }}
                          />
                          <span style={{ fontWeight: 600 }}>{p.name}</span>
                        </div>
                      </td>
                      <td>{p.category}</td>
                      <td style={{ textAlign: 'right', fontWeight: 700 }}>₹{p.price.toFixed(2)}</td>
                      <td style={{ textAlign: 'center' }}>
                        {p.stock > 0 ? (
                          <span className="badge badge-success">{p.stock} Units</span>
                        ) : (
                          <span className="badge badge-danger">Out of Stock</span>
                        )}
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <div style={{ display: 'inline-flex', gap: '8px' }}>
                          <button
                            onClick={() => handleOpenEditModal(p)}
                            className="btn-icon-only"
                            style={{ color: 'var(--secondary)' }}
                            title="Edit"
                          >
                            <Edit2 size={13} />
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(p._id)}
                            className="btn-icon-only"
                            style={{ color: 'var(--danger)' }}
                            title="Delete"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Orders list panel */}
      {activeTab === 'orders' && (
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '20px', margin: 0 }}>Placed Orders List</h2>

          {ordersLoading ? (
            <Spinner style={{ marginTop: '20px' }} />
          ) : (
            <div className="table-container" style={{ marginTop: '20px' }}>
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Order Ref ID</th>
                    <th>Customer details</th>
                    <th>Order Date</th>
                    <th style={{ textAlign: 'right' }}>Total Cost</th>
                    <th style={{ textAlign: 'center' }}>Payment</th>
                    <th style={{ textAlign: 'center' }}>Status Selector</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o._id}>
                      <td style={{ fontFamily: 'monospace', fontSize: '13px' }}>{o._id}</td>
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <span style={{ fontWeight: 600 }}>{o.user?.name || 'Guest customer'}</span>
                          <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{o.user?.email || ''}</span>
                        </div>
                      </td>
                      <td style={{ fontSize: '13px' }}>{new Date(o.createdAt).toLocaleDateString()}</td>
                      <td style={{ textAlign: 'right', fontWeight: 700 }}>₹{o.totalPrice.toFixed(2)}</td>
                      <td style={{ textAlign: 'center' }}>
                        {o.isPaid ? (
                          <span className="badge badge-success">Paid</span>
                        ) : (
                          <span className="badge badge-danger">Pending</span>
                        )}
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <select
                          value={o.status}
                          onChange={(e) => handleOrderStatusChange(o._id, e.target.value)}
                          style={{
                            padding: '4px 8px',
                            fontSize: '13px',
                            background: 'rgba(255, 255, 255, 0.05)',
                            borderRadius: '6px',
                            cursor: 'pointer',
                          }}
                        >
                          <option value="Pending">Pending</option>
                          <option value="Shipped">Shipped</option>
                          <option value="Delivered">Delivered</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Add / Edit Frosted Glass Modal Overlay */}
      {modalOpen && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.7)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 200,
          padding: '20px',
        }}>
          <div className="glass-card animate-fade-in" style={{
            width: '100%',
            maxWidth: '520px',
            maxHeight: '90vh',
            overflowY: 'auto',
            padding: '28px',
            background: 'var(--bg-color)',
            border: '1px solid var(--border-color)',
          }}>
            <h2 style={{ fontSize: '22px', fontWeight: 800, marginBottom: '20px', margin: 0 }}>
              {editingProduct ? 'Edit Catalog Product' : 'Add Catalog Product'}
            </h2>

            <form onSubmit={handleModalSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '20px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 500 }}>Product Name</label>
                <input
                  type="text"
                  value={prodName}
                  onChange={(e) => setProdName(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 500 }}>Category</label>
                <input
                  type="text"
                  placeholder="e.g. Electronics, Fashion, Shoes"
                  value={prodCategory}
                  onChange={(e) => setProdCategory(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <label style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 500 }}>Price (₹)</label>
                  <input
                    type="number"
                    value={prodPrice}
                    onChange={(e) => setProdPrice(e.target.value)}
                    required
                    min={0}
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <label style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 500 }}>Stock Qty</label>
                  <input
                    type="number"
                    value={prodStock}
                    onChange={(e) => setProdStock(e.target.value)}
                    required
                    min={0}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 500 }}>Product Description</label>
                <textarea
                  rows={3}
                  value={prodDescription}
                  onChange={(e) => setProdDescription(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 500 }}>Upload Product Image</label>
                <div style={{
                  border: '2px dashed var(--border-color)',
                  borderRadius: '10px',
                  padding: '18px',
                  textAlign: 'center',
                  cursor: 'pointer',
                  position: 'relative',
                  background: 'rgba(255, 255, 255, 0.01)',
                }}>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setProdImage(e.target.files[0])}
                    style={{
                      position: 'absolute',
                      inset: 0,
                      opacity: 0,
                      cursor: 'pointer',
                      width: '100%',
                    }}
                  />
                  <Upload size={24} color="var(--primary)" style={{ marginBottom: '8px', display: 'inline-block' }} />
                  <p style={{ fontSize: '12px', color: 'var(--text-secondary)', margin: 0 }}>
                    {prodImage ? prodImage.name : 'Choose or drop product image file'}
                  </p>
                </div>
                {editingProduct && !prodImage && (
                  <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px', margin: 0 }}>
                    Note: Leave file selector empty to retain old uploaded image asset.
                  </p>
                )}
              </div>

              <div style={{
                display: 'flex',
                gap: '12px',
                marginTop: '15px',
                justifyContent: 'flex-end',
              }}>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="btn btn-secondary"
                  style={{ padding: '10px 18px' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={modalLoading}
                  style={{ padding: '10px 18px' }}
                >
                  {modalLoading ? 'Publishing...' : 'Save Catalog Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
