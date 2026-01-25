import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const BloodRequests = () => {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    status: '',
    bloodGroup: '',
    urgency: ''
  });

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

  useEffect(() => {
    fetchRequests();
  }, [filters, user]);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filters.status) params.append('status', filters.status);
      if (filters.bloodGroup) params.append('bloodGroup', filters.bloodGroup);
      if (filters.urgency) params.append('urgency', filters.urgency);

      const response = await axios.get(`${API_URL}/blood-requests?${params.toString()}`);
      setRequests(response.data);
    } catch (error) {
      console.error('Fetch requests error:', error);
      toast.error('Failed to load blood requests');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value
    });
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>Loading requests...</p>
      </div>
    );
  }

  return (
    <div className="container" style={{ marginTop: '30px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <h1>Blood Requests</h1>
        {['patient', 'hospital'].includes(user?.role) && (
          <Link to="/create-request" className="btn btn-primary">Create New Request</Link>
        )}
      </div>

      <div className="card" style={{ marginBottom: '30px' }}>
        <h3 style={{ marginBottom: '15px' }}>Filters</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Status</label>
            <select name="status" value={filters.status} onChange={handleFilterChange}>
              <option value="">All Status</option>
              <option value="pending">Pending</option>
              <option value="matched">Matched</option>
              <option value="fulfilled">Fulfilled</option>
            </select>
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Blood Group</label>
            <select name="bloodGroup" value={filters.bloodGroup} onChange={handleFilterChange}>
              <option value="">All Blood Groups</option>
              <option value="A+">A+</option>
              <option value="A-">A-</option>
              <option value="B+">B+</option>
              <option value="B-">B-</option>
              <option value="AB+">AB+</option>
              <option value="AB-">AB-</option>
              <option value="O+">O+</option>
              <option value="O-">O-</option>
            </select>
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Urgency</label>
            <select name="urgency" value={filters.urgency} onChange={handleFilterChange}>
              <option value="">All Urgency Levels</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
        </div>
      </div>

      {requests.length === 0 ? (
        <div className="card">
          <p style={{ textAlign: 'center', color: '#666' }}>No blood requests found</p>
        </div>
      ) : (
        requests.map(request => (
          <div key={request._id} className={`request-card ${request.urgency}`}>
            <div className="request-header">
              <div>
                <div className="request-title">
                  {request.bloodGroup} - {request.units} units
                </div>
                <div style={{ marginTop: '5px', color: '#666' }}>
                  Requested by: {request.requestedBy?.name || 'Unknown'} 
                  {request.requestedBy?.hospitalName && ` (${request.requestedBy.hospitalName})`}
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
              <div className="request-detail">
                <label>Matched Donors</label>
                <span>{request.matchedDonors?.filter(m => m.status === 'accepted').length || 0}</span>
              </div>
            </div>
            {request.medicalCondition && (
              <div style={{ marginTop: '15px', padding: '10px', background: '#f8f9fa', borderRadius: '5px' }}>
                <strong>Medical Condition:</strong> {request.medicalCondition}
              </div>
            )}
            <div className="request-actions">
              <Link to={`/blood-requests/${request._id}`} className="btn btn-secondary">
                View Details
              </Link>
              {user?.role === 'user' && request.status === 'pending' && (
                <Link to={`/blood-requests/${request._id}`} className="btn btn-primary">
                  Respond to Request
                </Link>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default BloodRequests;











