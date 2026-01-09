import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../api/endpoints';

const AdminStores = () => {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [filters, setFilters] = useState({
    name: '',
    email: '',
    address: '',
    page: 1,
    limit: 10
  });
  const [showAddStoreModal, setShowAddStoreModal] = useState(false);

  useEffect(() => {
    fetchStores();
  }, [filters.page, filters.limit, sortBy, sortOrder, filters.name, filters.email, filters.address]);

  const fetchStores = async () => {
    try {
      setLoading(true);
      setError('');
      const params = {
        page: filters.page,
        limit: filters.limit,
        sortBy,
        sortOrder,
        name: filters.name || undefined,
        email: filters.email || undefined,
        address: filters.address || undefined
      };
      const response = await adminAPI.getStores(params);
      setStores(response.data.data || []);
    } catch (err) {
      setError('Failed to fetch stores');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (field, value) => {
    setFilters({ ...filters, [field]: value, page: 1 });
  };

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  if (loading && stores.length === 0) {
    return <div className="loading">Loading stores...</div>;
  }

  return (
    <div className="table-container">
      <div className="sort-section">
        <div className="filter-group">
          <label htmlFor="nameFilter">Filter by Name:</label>
          <input
            id="nameFilter"
            type="text"
            placeholder="Enter store name..."
            value={filters.name}
            onChange={(e) => handleFilterChange('name', e.target.value)}
            className="filter-input"
          />
        </div>

        <div className="filter-group">
          <label htmlFor="emailFilter">Filter by Email:</label>
          <input
            id="emailFilter"
            type="text"
            placeholder="Enter email..."
            value={filters.email}
            onChange={(e) => handleFilterChange('email', e.target.value)}
            className="filter-input"
          />
        </div>

        <div className="filter-group">
          <label htmlFor="addressFilter">Filter by Address:</label>
          <input
            id="addressFilter"
            type="text"
            placeholder="Enter address..."
            value={filters.address}
            onChange={(e) => handleFilterChange('address', e.target.value)}
            className="filter-input"
          />
        </div>

        <div className="filter-group">
          <label htmlFor="sortSelect">Sort by:</label>
          <select
            id="sortSelect"
            value={sortBy}
            onChange={(e) => handleSort(e.target.value)}
            className="sort-select"
          >
            <option value="name">Store Name</option>
            <option value="averageRating">Average Rating</option>
            <option value="createdAt">Created Date</option>
          </select>
          <button
            onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
            className="sort-btn"
          >
            {sortOrder === 'asc' ? '↑' : '↓'}
          </button>
        </div>

        <button
          onClick={() => setShowAddStoreModal(true)}
          className="add-btn"
        >
          + Add New Store
        </button>
      </div>

      {showAddStoreModal && (
        <AddStoreModal
          onClose={() => setShowAddStoreModal(false)}
          onSuccess={() => {
            setShowAddStoreModal(false);
            fetchStores();
          }}
        />
      )}

      {error && <div className="error-message">{error}</div>}

      {stores.length > 0 ? (
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Store Name</th>
              <th>Email</th>
              <th>Address</th>
            </tr>
          </thead>
          <tbody>
            {stores.map((store) => (
              <tr key={store.id}>
                <td>{store.id}</td>
                <td>{store.name}</td>
                <td>{store.email || 'N/A'}</td>
                <td>{store.address || 'N/A'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="no-data">No stores found</div>
      )}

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
    </div>
  );
};

// Add Store Modal Component
const AddStoreModal = ({ onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    address: '',
    ownerId: ''
  });
  const [owners, setOwners] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchStoreOwners();
  }, []);

  const fetchStoreOwners = async () => {
    try {
      const params = {
        role: 'store_owner',
        limit: 1000
      };
      const response = await adminAPI.getUsers(params);
      setOwners(response.data.data || []);
    } catch (error) {
      console.error('Failed to fetch store owners:', error);
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name || formData.name.length < 20 || formData.name.length > 60) {
      newErrors.name = 'Name must be between 20-60 characters';
    }

    if (!formData.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Invalid email format';
    }

    if (!formData.address || formData.address.length > 400) {
      newErrors.address = 'Address must not exceed 400 characters';
    }

    if (!formData.ownerId) {
      newErrors.ownerId = 'Please select a store owner';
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
      await adminAPI.createStore(formData);
      onSuccess();
    } catch (error) {
      setErrors({ submit: error.response?.data?.message || 'Failed to create store' });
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
          <h2>Add New Store</h2>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="storeName">Store Name (20-60 chars)*</label>
            <input
              id="storeName"
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter store name"
              className={errors.name ? 'input-error' : ''}
            />
            {errors.name && <span className="error-text">{errors.name}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="storeEmail">Email*</label>
            <input
              id="storeEmail"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter store email"
              className={errors.email ? 'input-error' : ''}
            />
            {errors.email && <span className="error-text">{errors.email}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="storeAddress">Address (max 400 chars)*</label>
            <textarea
              id="storeAddress"
              name="address"
              value={formData.address}
              onChange={handleChange}
              placeholder="Enter store address"
              rows="3"
              className={errors.address ? 'input-error' : ''}
            />
            {errors.address && <span className="error-text">{errors.address}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="owner">Store Owner*</label>
            <select
              id="owner"
              name="ownerId"
              value={formData.ownerId}
              onChange={handleChange}
              className={errors.ownerId ? 'input-error' : ''}
            >
              <option value="">Select an owner</option>
              {owners.map(owner => (
                <option key={owner.id} value={owner.id}>
                  {owner.name} ({owner.email})
                </option>
              ))}
            </select>
            {errors.ownerId && <span className="error-text">{errors.ownerId}</span>}
          </div>

          {errors.submit && <div className="error-message">{errors.submit}</div>}

          <div className="modal-actions">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? 'Creating...' : 'Create Store'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminStores;
