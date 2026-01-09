import React, { useState, useEffect } from 'react';
import { userAPI } from '../../api/endpoints';
import '../dashboards/UserDashboard.css';
import RatingModal from '../../components/RatingModal';

const UserDashboard = () => {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [selectedStore, setSelectedStore] = useState(null);
  const [filters, setFilters] = useState({
    page: 1,
    limit: 10
  });

  useEffect(() => {
    console.log("User")
    fetchStores();

  }, [filters.page, filters.limit, searchQuery, sortBy]);

  const fetchStores = async () => {
    try {
      setLoading(true);
      setError('');
      const params = {
        search: searchQuery,
        sortBy,
        page: filters.page,
        limit: filters.limit
      };
      const response = await userAPI.searchStores(params);
      setStores(response.data.data || []);
    } catch (err) {
      setError('Failed to fetch stores');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRateClick = (store) => {
    setSelectedStore(store);
    setShowRatingModal(true);
  };

  const handleRatingSubmit = async (rating, comment) => {
    try {
      await userAPI.submitRating({
        storeId: selectedStore.id,
        rating,
        comment
      });
      setShowRatingModal(false);
      setSelectedStore(null);
      fetchStores();
    } catch (err) {
      console.error('Failed to submit rating:', err);
      alert('Failed to submit rating');
    }
  };

  if (loading && stores.length === 0) {
    return <div className="loading">Loading stores...</div>;
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Store Directory</h1>
        <p>Search and rate your favorite stores</p>
      </div>

      <div className="search-section">
        <input
          type="text"
          placeholder="Search stores..."
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setFilters({ ...filters, page: 1 });
          }}
          className="search-input"
        />

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="sort-select"
        >
          <option value="name">Sort by Name</option>
          <option value="averageRating">Sort by Rating</option>
          <option value="createdAt">Sort by Newest</option>
        </select>

        <button
          onClick={() => setShowPasswordModal(true)}
          className="btn-change-password"
        >
          Change Password
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      {stores.length > 0 ? (
        <>
          <div className="stores-grid">
            {stores.map((store) => (
              <div key={store.id} className="store-card">
                <div className="store-header">
                  <h3>{store.name}</h3>
                  <div className="store-rating">
                    <span className="rating-stars"> <i className="fa-solid fa-star"></i> {store.averageRating?.toFixed(1) || 'N/A'}</span>
                  </div>
                </div>

                <p className="store-description">{store.description || 'No description available'}</p>

                <div className="store-address">
                  <span>{store.address || 'Address not provided'}</span>
                </div>

                <div className="store-owner">
                  <span>Owner: {store.owner?.name || 'Unknown'}</span>
                </div>

                <button
                  onClick={() => handleRateClick(store)}
                  className="btn-rate"
                >
                  Rate Store
                </button>
              </div>
            ))}
          </div>

          <div className="pagination">
            <button
              onClick={() => setFilters({ ...filters, page: filters.page - 1 })}
              disabled={filters.page === 1}
              className="pagination-btn"
            >
              Previous
            </button>
            <span>Page {filters.page}</span>
            <button
              onClick={() => setFilters({ ...filters, page: filters.page + 1 })}
              disabled={stores.length < filters.limit}
              className="pagination-btn"
            >
              Next
            </button>
          </div>
        </>
      ) : (
        <div className="no-data">No stores found. Try adjusting your search.</div>
      )}

      {showRatingModal && selectedStore && (
        <RatingModal
          store={selectedStore}
          onSubmit={handleRatingSubmit}
          onClose={() => {
            setShowRatingModal(false);
            setSelectedStore(null);
          }}
        />
      )}

      {showPasswordModal && (
        <ChangePasswordModal
          onClose={() => setShowPasswordModal(false)}
          onSuccess={() => {
            setShowPasswordModal(false);
            alert('Password updated successfully!');
          }}
        />
      )}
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
      await userAPI.updatePassword(formData.currentPassword, formData.newPassword);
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
    </div>
  );
};

export default UserDashboard;
