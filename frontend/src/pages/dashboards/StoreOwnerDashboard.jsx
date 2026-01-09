import React, { useState, useEffect } from 'react';
import { storeOwnerAPI } from '../../api/endpoints';
import CreateStoreModal from '../../components/CreateStoreModal';
import '../dashboards/StoreOwnerDashboard.css';

const StoreOwnerDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showCreateStoreModal, setShowCreateStoreModal] = useState(false);

  useEffect(() => {
    // console.log("Store Owner")
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError('');
      const [dashboardResponse, storesResponse] = await Promise.all([
        storeOwnerAPI.getDashboard(),
        storeOwnerAPI.getStores()
      ]);
      setStats(dashboardResponse.data);
      setStores(storesResponse.data || []);
    } catch (err) {
      setError('Failed to fetch dashboard data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Store Owner Dashboard</h1>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="dashboard-nav">
        <button
          className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          Overview
        </button>
        <button
          className={`tab-btn ${activeTab === 'stores' ? 'active' : ''}`}
          onClick={() => setActiveTab('stores')}
        >
          My Stores
        </button>
        <button
          className={`tab-btn ${activeTab === 'reviews' ? 'active' : ''}`}
          onClick={() => setActiveTab('reviews')}
        >
          Store Reviews
        </button>
        <button
          onClick={() => setShowPasswordModal(true)}
          className="btn-change-password-nav"
        >
          Change Password
        </button>
      </div>

      <div className="dashboard-content">
        {activeTab === 'overview' && stats && (
          <div className="overview-container">
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon">
                  <i className="fa-solid fa-store"></i>
                </div>
                <div className="stat-info">
                  <h3>Total Stores</h3>
                  <p className="stat-value">{stats.storeDetails.length || 0}</p>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon">
                  <i className="fa-solid fa-star"></i>
                </div>
                <div className="stat-info">
                  <h3>Average Rating</h3>
                  <p className="stat-value">{stats.averageRating?.toFixed(2) || 'N/A'}</p>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon">
                  <i className="fa-solid fa-earth-asia"></i>
                </div>
                <div className="stat-info">
                  <h3>Total Ratings</h3>
                  <p className="stat-value">{stats.total || 0}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'stores' && (
          <div className="stores-container">
            <div className="stores-header">
              <h2>My Stores</h2>
              <button
                className="btn-create-store"
                onClick={() => setShowCreateStoreModal(true)}
              >
                <i className="fa-solid fa-plus"></i> Create New Store
              </button>
            </div>
            {stores.length > 0 ? (
              <div className="stores-grid">
                {stores.map((store) => (
                  <div key={store.id} className="store-card">
                    <h3>{store.name}</h3>
                    <p className="store-description">{store.description || 'No description'}</p>
                    <p className="store-address"> <i className="fa-solid fa-location-crosshairs"></i> {store.address}</p>

                    <div className="store-stats">
                      <div className="stat">
                        <span className="stat-label">Rating:</span>
                        <span className="stat-val"> <i className="fa-solid fa-star"></i> {store.averageRating?.toFixed(2) || 'N/A'}</span>
                      </div>
                    </div>

                    <div className="store-dates">
                      <small>Created: {new Date(store.createdAt).toLocaleDateString()}</small>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="no-data">No stores found. Create your first store!</div>
            )}
          </div>
        )}

        {activeTab === 'reviews' && stats && (
          <div className="reviews-container">
            <h2>Store Ratings & Reviews</h2>
            {stats.ratingsData && stats.ratingsData.length > 0 ? (
              <div className="reviews-list">
                <table className="reviews-table">
                  <thead>
                    <tr>
                      <th>Store Name</th>
                      <th>User Name</th>
                      <th>User Email</th>
                      <th>Rating</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.ratingsData.map((rating, index) => (
                      <tr key={index}>
                        <td>{rating.storeName}</td>
                        <td>{rating.userName}</td>
                        <td>{rating.userEmail}</td>
                        <td className="rating-cell"> {rating.rating}/5</td>
                        <td>{new Date(rating.submittedAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="no-data">No ratings yet</div>
            )}
          </div>
        )}
      </div>

      {showPasswordModal && (
        <ChangePasswordModal
          onClose={() => setShowPasswordModal(false)}
          onSuccess={() => {
            setShowPasswordModal(false);
            alert('Password updated successfully!');
          }}
        />
      )}

      <CreateStoreModal
        isOpen={showCreateStoreModal}
        onClose={() => setShowCreateStoreModal(false)}
        onStoreCreated={() => {
          fetchDashboardData();
          setActiveTab('stores');
        }}
      />
    </div>
  );
};

// Change Password Modal Component
const ChangePasswordModal = ({ onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.currentPassword) {
      newErrors.currentPassword = 'Current password is required';
    }

    if (!formData.newPassword) {
      newErrors.newPassword = 'New password is required';
    } else if (formData.newPassword.length < 8 || formData.newPassword.length > 16) {
      newErrors.newPassword = 'Password must be 8-16 characters';
    } else if (!/[A-Z]/.test(formData.newPassword)) {
      newErrors.newPassword = 'Password must contain at least one uppercase letter';
    } else if (!/[!@#$%^&*(),.?":{}|<>]/.test(formData.newPassword)) {
      newErrors.newPassword = 'Password must contain at least one special character';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);
      await storeOwnerAPI.updatePassword(formData.currentPassword, formData.newPassword);
      onSuccess();
    } catch (error) {
      setErrors({ submit: error.response?.data?.message || 'Failed to update password' });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Change Password</h2>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="currentPassword">Current Password*</label>
            <input
              id="currentPassword"
              type="password"
              name="currentPassword"
              value={formData.currentPassword}
              onChange={handleChange}
              placeholder="Enter current password"
              className={errors.currentPassword ? 'input-error' : ''}
            />
            {errors.currentPassword && <span className="error-text">{errors.currentPassword}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="newPassword">New Password (8-16 chars, uppercase + special)*</label>
            <input
              id="newPassword"
              type="password"
              name="newPassword"
              value={formData.newPassword}
              onChange={handleChange}
              placeholder="Enter new password"
              className={errors.newPassword ? 'input-error' : ''}
            />
            {errors.newPassword && <span className="error-text">{errors.newPassword}</span>}
          </div>

          {errors.submit && <div className="error-message">{errors.submit}</div>}

          <div className="modal-actions">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
      </div>
    </div>  );
};

export default StoreOwnerDashboard;