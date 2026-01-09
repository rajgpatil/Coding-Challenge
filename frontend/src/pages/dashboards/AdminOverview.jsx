import React from 'react';

const AdminOverview = ({ stats, onRefresh }) => {
  return (
    <div className="overview-container">
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">
            <i class="fa-solid fa-users"></i>
          </div>
          <div className="stat-info">
            <h3>Total Users</h3>
            <p className="stat-value">{stats?.totalUsers || 0}</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
             <i className="fa-solid fa-store"></i>
          </div>
          <div className="stat-info">
            <h3>Total Stores</h3>
            <p className="stat-value">{stats?.totalStores || 0}</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <i className="fa-solid fa-star"></i>
          </div>
          <div className="stat-info">
            <h3>Total Ratings</h3>
            <p className="stat-value">{stats?.totalRatings || 0}</p>
          </div>
        </div>

      </div>

      <div className="action-section">
        <button className="btn btn-refresh" onClick={onRefresh}>
          <i class="fa-solid fa-arrow-rotate-right"></i> Refresh Stats
        </button>
      </div>
    </div>
  );
};

export default AdminOverview;
