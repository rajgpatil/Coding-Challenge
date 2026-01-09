import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../pages/HomePage.css';

const HomePage = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user, isAdmin, isNormalUser, isStoreOwner } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      if (isAdmin) {
        navigate('/admin');
      } else if (isStoreOwner) {
        navigate('/store-owner');
      } else if (isNormalUser) {
        navigate('/user');
      }
    }
  }, [isAuthenticated, isAdmin, isNormalUser, isStoreOwner, navigate]);

  if (isAuthenticated) {
    return null;
  }

  return (
    <div className="home-container">
      <div className="home-content">
        <h1>Welcome to StoreRate</h1>
        <p className="tagline">Rate and discover the best stores</p>
        
        <div className="features">
          <div className="feature-card">
            <h3>For Customers</h3>
            <p>Search and rate stores. Share your experience with others and find the best places to shop.</p>
          </div>
          
          <div className="feature-card">
            <h3>For Store Owners</h3>
            <p>Manage your stores and track customer ratings. Improve your service based on feedback.</p>
          </div>
          
          <div className="feature-card">
            <h3>For Admins</h3>
            <p>Manage users and stores. Monitor ratings and maintain platform integrity.</p>
          </div>
        </div>

        <div className="cta-section">
          <h2>Get Started</h2>
          <div className="cta-buttons">
            <button 
              className="btn btn-primary" 
              onClick={() => navigate('/signup')}
            >
              Sign Up
            </button>
            <button 
              className="btn btn-primary  " 
              onClick={() => navigate('/login')}
            >
              Log In
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
