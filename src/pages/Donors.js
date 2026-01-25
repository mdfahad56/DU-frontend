import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const Donors = () => {
  const [donors, setDonors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    bloodGroup: '',
    city: '',
    state: '',
    available: 'true'
  });

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

  useEffect(() => {
    fetchDonors();
  }, [filters]);

  const fetchDonors = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filters.bloodGroup) params.append('bloodGroup', filters.bloodGroup);
      if (filters.city) params.append('city', filters.city);
      if (filters.state) params.append('state', filters.state);
      if (filters.available) params.append('available', filters.available);

      const response = await axios.get(`${API_URL}/users/donors?${params.toString()}`);
      setDonors(response.data);
    } catch (error) {
      console.error('Fetch donors error:', error);
      toast.error('Failed to load donors');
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
        <p>Loading donors...</p>
      </div>
    );
  }

  return (
    <div className="container" style={{ marginTop: '30px' }}>
      <h1>Find Donors</h1>
      <p style={{ color: '#666', marginBottom: '30px' }}>
        Search for available blood donors by blood group and location
      </p>

      <div className="card" style={{ marginBottom: '30px' }}>
        <h3 style={{ marginBottom: '15px' }}>Search Filters</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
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
            <label>City</label>
            <input
              type="text"
              name="city"
              value={filters.city}
              onChange={handleFilterChange}
              placeholder="Enter city"
            />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>State</label>
            <input
              type="text"
              name="state"
              value={filters.state}
              onChange={handleFilterChange}
              placeholder="Enter state"
            />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Availability</label>
            <select name="available" value={filters.available} onChange={handleFilterChange}>
              <option value="true">Available</option>
              <option value="false">Unavailable</option>
              <option value="">All</option>
            </select>
          </div>
        </div>
      </div>

      <div style={{ marginBottom: '20px' }}>
        <strong>Found {donors.length} donor{donors.length !== 1 ? 's' : ''}</strong>
      </div>

      {donors.length === 0 ? (
        <div className="card">
          <p style={{ textAlign: 'center', color: '#666' }}>No donors found matching your criteria</p>
        </div>
      ) : (
        donors.map(donor => (
          <div key={donor._id} className="donor-card">
            <div className="donor-info">
              <h4>{donor.name}</h4>
              <p>
                <strong>Blood Group:</strong> {donor.bloodGroup}
              </p>
              {donor.lastDonationDate && (
                <p style={{ color: '#666', fontSize: '0.85rem', marginTop: '5px' }}>
                  Last donation: {new Date(donor.lastDonationDate).toLocaleDateString()}
                </p>
              )}
              <p style={{ color: '#666', fontSize: '0.9rem', marginTop: '10px', fontStyle: 'italic' }}>
                🔒 Contact information is only shared after a donor accepts a blood request
              </p>
            </div>
            <div className="donor-status">
              <div className={`status-indicator ${donor.isAvailable ? '' : 'unavailable'}`}></div>
              <span>{donor.isAvailable ? 'Available' : 'Unavailable'}</span>
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default Donors;












