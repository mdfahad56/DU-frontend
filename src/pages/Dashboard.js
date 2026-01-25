import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { toast } from 'react-toastify';

const Dashboard = () => {
  const { user } = useAuth();
  const { notifications } = useSocket();
  const [stats, setStats] = useState({
    totalRequests: 0,
    activeRequests: 0,
    matchedRequests: 0,
    availableDonors: 0
  });
  const [loading, setLoading] = useState(true);
  const [recentRequests, setRecentRequests] = useState([]);

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

  useEffect(() => {
    fetchDashboardData();
  }, [user]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch stats based on user role
      if (user?.role === 'user') {
        const [requestsRes, donorsRes] = await Promise.all([
          axios.get(`${API_URL}/blood-requests?status=pending&bloodGroup=${user.bloodGroup}`),
          axios.get(`${API_URL}/users/donors?bloodGroup=${user.bloodGroup}`)
        ]);
        
        setStats({
          totalRequests: requestsRes.data.length,
          activeRequests: requestsRes.data.filter(r => r.status === 'pending').length,
          matchedRequests: requestsRes.data.filter(r => r.status === 'matched').length,
          availableDonors: donorsRes.data.length
        });
        setRecentRequests(requestsRes.data.slice(0, 5));
      } else if (['hospital'].includes(user?.role)) {
        const [requestsRes, donorsRes] = await Promise.all([
          axios.get(`${API_URL}/blood-requests`),
          axios.get(`${API_URL}/users/donors`)
        ]);
        
        setStats({
          totalRequests: requestsRes.data.length,
          activeRequests: requestsRes.data.filter(r => r.status === 'pending').length,
          matchedRequests: requestsRes.data.filter(r => r.status === 'matched').length,
          availableDonors: donorsRes.data.length
        });
        setRecentRequests(requestsRes.data.slice(0, 5));
      } else if (user?.role === 'bloodbank') {
        const [inventoryRes, requestsRes] = await Promise.all([
          axios.get(`${API_URL}/inventory`),
          axios.get(`${API_URL}/blood-requests`)
        ]);
        
        const totalUnits = inventoryRes.data.reduce((sum, inv) => sum + inv.availableUnits, 0);
        
        setStats({
          totalRequests: requestsRes.data.length,
          activeRequests: requestsRes.data.filter(r => r.status === 'pending').length,
          matchedRequests: requestsRes.data.filter(r => r.status === 'matched').length,
          availableDonors: totalUnits
        });
        setRecentRequests(requestsRes.data.slice(0, 5));
      }
    } catch (error) {
      console.error('Fetch dashboard error:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const unreadNotifications = notifications.filter(n => !n.isRead).length;

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="container" style={{ marginTop: '30px' }}>
      <h1>Welcome, {user?.name}!</h1>
      <p style={{ color: '#666', marginBottom: '30px' }}>
        {user?.role === 'user' && 'Donate blood and create requests - help save lives!'}
        {user?.role === 'hospital' && 'Manage blood requests and coordinate with donors'}
        {user?.role === 'bloodbank' && 'Track inventory and manage blood availability'}
      </p>

      {unreadNotifications > 0 && (
        <div className="alert alert-info">
          You have {unreadNotifications} unread notification{unreadNotifications > 1 ? 's' : ''}. 
          <Link to="/notifications" style={{ marginLeft: '10px' }}>View all</Link>
        </div>
      )}

      <div className="stats-container">
        <div className="stat-card">
          <h3>{stats.totalRequests}</h3>
          <p>Total Requests</p>
        </div>
        <div className="stat-card">
          <h3>{stats.activeRequests}</h3>
          <p>Active Requests</p>
        </div>
        <div className="stat-card">
          <h3>{stats.matchedRequests}</h3>
          <p>Matched Requests</p>
        </div>
        <div className="stat-card">
          <h3>{stats.availableDonors}</h3>
          <p>{user?.role === 'bloodbank' ? 'Available Units' : 'Available Donors'}</p>
        </div>
      </div>

      <div style={{ marginTop: '40px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2>Recent Blood Requests</h2>
          {['user', 'hospital'].includes(user?.role) && (
            <Link to="/create-request" className="btn btn-primary">Create Request</Link>
          )}
        </div>

        {recentRequests.length === 0 ? (
          <div className="card">
            <p style={{ textAlign: 'center', color: '#666' }}>No requests found</p>
          </div>
        ) : (
          recentRequests.map(request => (
            <div key={request._id} className={`request-card ${request.urgency}`}>
              <div className="request-header">
                <div>
                  <div className="request-title">
                    {request.bloodGroup} - {request.units} units
                  </div>
                  <div style={{ marginTop: '5px', color: '#666' }}>
                    Requested by: {request.requestedBy?.name || 'Unknown'}
                  </div>
                </div>
                <div>
                  <span className={`badge badge-${request.urgency}`}>
                    {request.urgency.toUpperCase()}
                  </span>
                  <span className={`badge`} style={{ marginLeft: '10px', background: '#6c757d', color: 'white' }}>
                    {request.status}
                  </span>
                </div>
              </div>
              <div className="request-details">
                <div className="request-detail">
                  <label>Location</label>
                  <span>{request.location?.city || 'N/A'}, {request.location?.state || 'N/A'}</span>
                </div>
                <div className="request-detail">
                  <label>Required By</label>
                  <span>{new Date(request.requiredBy).toLocaleDateString()}</span>
                </div>
                <div className="request-detail">
                  <label>Patient</label>
                  <span>{request.patientName || 'N/A'}</span>
                </div>
              </div>
              <div className="request-actions">
                <Link to={`/blood-requests/${request._id}`} className="btn btn-secondary">
                  View Details
                </Link>
                {user?.role === 'user' && request.status === 'pending' && (
                  <Link to={`/blood-requests/${request._id}`} className="btn btn-primary">
                    Respond
                  </Link>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Dashboard;











