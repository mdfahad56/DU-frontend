import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import './Navbar.css';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const { notifications } = useSocket();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="container">
        <div className="navbar-content">
          <Link to="/" className="navbar-brand"  style={{ transform: "translateX(-70px)" }}>
        <span className="brand-icon">🩸</span>
            LifeStream
          </Link>

          {isAuthenticated ? (
            <>
              <div className="navbar-links">
                <Link to="/dashboard">Dashboard</Link>
                <Link to="/blood-requests">Requests</Link>
                {user?.role === 'user' && <Link to="/blood-requests">Available Requests</Link>}
                {['user', 'hospital'].includes(user?.role) && (
                  <Link to="/create-request">Create Request</Link>
                )}
                <Link to="/donors">Donors</Link>
                {['user', 'hospital'].includes(user?.role) && <Link to="/blood-banks">Blood Banks</Link>}
                {user?.role === 'bloodbank' && <Link to="/inventory">Inventory</Link>}
                <Link to="/notifications" className="notification-link">
                  Notifications
                  {unreadCount > 0 && <span className="badge">{unreadCount}</span>}
                </Link>
                <Link to="/profile">Profile</Link>
                <button onClick={handleLogout} className="btn-logout">
                  Logout
                </button>
              </div>
              <button
                className="menu-toggle"
                onClick={() => setMenuOpen(!menuOpen)}
              >
                ☰
              </button>
            </>
          ) : (
            <div className="navbar-links">
              <Link to="/login">Login</Link>
              <Link to="/register" className="btn-register">
                Register
              </Link>
            </div>
          )}
        </div>

        {menuOpen && isAuthenticated && (
          <div className="mobile-menu">
            <Link to="/dashboard" onClick={() => setMenuOpen(false)}>Dashboard</Link>
            <Link to="/blood-requests" onClick={() => setMenuOpen(false)}>Requests</Link>
            {user?.role === 'user' && (
              <Link to="/blood-requests" onClick={() => setMenuOpen(false)}>Available Requests</Link>
            )}
            {['user', 'hospital'].includes(user?.role) && (
              <Link to="/create-request" onClick={() => setMenuOpen(false)}>Create Request</Link>
            )}
            <Link to="/donors" onClick={() => setMenuOpen(false)}>Donors</Link>
            {['user', 'hospital'].includes(user?.role) && (
              <Link to="/blood-banks" onClick={() => setMenuOpen(false)}>Blood Banks</Link>
            )}
            {user?.role === 'bloodbank' && (
              <Link to="/inventory" onClick={() => setMenuOpen(false)}>Inventory</Link>
            )}
            <Link to="/notifications" onClick={() => setMenuOpen(false)}>
              Notifications {unreadCount > 0 && <span className="badge">{unreadCount}</span>}
            </Link>
            <Link to="/profile" onClick={() => setMenuOpen(false)}>Profile</Link>
            <button onClick={handleLogout}>Logout</button>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;




