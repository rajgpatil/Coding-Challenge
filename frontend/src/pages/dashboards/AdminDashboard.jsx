import React, { useState, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import '../dashboards/AdminDashboard.css';
import { adminAPI } from '../../api/endpoints';
import AdminOverview from './AdminOverview';
import AdminUsers from './AdminUsers';
import AdminStores from './AdminStores';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    console.log("in admin")
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      const response = await adminAPI.getDashboard();
      console.log(response.data)
      setStats(response.data);
    } catch (error) {
      console.error('Failed to fetch dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Admin Dashboard</h1>
      </div>
      {loading ? (
        <div className="loading">Loading dashboard data...</div>
      ) : (
        <>
          <div className="dashboard-nav">
            <button
              className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
              onClick={() => setActiveTab('overview')}
            >
              Overview
            </button>
            <button
              className={`tab-btn ${activeTab === 'users' ? 'active' : ''}`}
              onClick={() => setActiveTab('users')}
            >
              Users
            </button>
            <button
              className={`tab-btn ${activeTab === 'stores' ? 'active' : ''}`}
              onClick={() => setActiveTab('stores')}
            >
              Stores
            </button>
          </div>

          <div className="dashboard-content">
            {activeTab === 'overview' && stats && (
              <AdminOverview stats={stats} onRefresh={fetchDashboardStats} />
            )}
            {activeTab === 'users' && <AdminUsers />}
            {activeTab === 'stores' && <AdminStores />}
          </div>
        </>
      )}
    </div>
  );
};

export default AdminDashboard;
