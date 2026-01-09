import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import PrivateRoute from './components/PrivateRoute';

import HomePage from './pages/HomePage';
import LoginForm from './pages/auth/LoginForm';
import SignupForm from './pages/auth/SignupForm';
import AdminDashboard from './pages/dashboards/AdminDashboard';
import UserDashboard from './pages/dashboards/UserDashboard';
import StoreOwnerDashboard from './pages/dashboards/StoreOwnerDashboard';

const App = () => {
  return (
    <Router>
      <AuthProvider>
        <Navbar />
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginForm />} />
          <Route path="/signup" element={<SignupForm />} />

          {/* Protected Routes - Admin */}
          <Route
            path="/admin/*"
            element={
              <PrivateRoute requiredRole="admin">
                <AdminDashboard />
              </PrivateRoute>
            }
          />

          {/* Protected Routes - Normal User */}
          <Route
            path="/user/*"
            element={
              <PrivateRoute requiredRole="normal_user">
                <UserDashboard />
              </PrivateRoute>
            }
          />

          {/* Protected Routes - Store Owner */}
          <Route
            path="/store-owner/*"
            element={
              <PrivateRoute requiredRole="store_owner">
                <StoreOwnerDashboard />
              </PrivateRoute>
            }
          />

          {/* Catch-all redirect */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
};

export default App;
