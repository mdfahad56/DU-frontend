import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const Inventory = () => {
  const { user } = useAuth();
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    bloodGroup: '',
    availableUnits: 0,
    reservedUnits: 0,
    expiryDate: ''
  });

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

  useEffect(() => {
    fetchInventory();
  }, []);

  const fetchInventory = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/inventory`);
      setInventory(response.data);
    } catch (error) {
      console.error('Fetch inventory error:', error);
      toast.error('Failed to load inventory');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/inventory`, formData);
      toast.success('Inventory updated successfully!');
      setShowForm(false);
      setFormData({ bloodGroup: '', availableUnits: 0, reservedUnits: 0, expiryDate: '' });
      fetchInventory();
    } catch (error) {
      console.error('Update inventory error:', error);
      toast.error(error.response?.data?.message || 'Failed to update inventory');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this inventory item?')) {
      try {
        await axios.delete(`${API_URL}/inventory/${id}`);
        toast.success('Inventory item deleted');
        fetchInventory();
      } catch (error) {
        console.error('Delete inventory error:', error);
        toast.error('Failed to delete inventory item');
      }
    }
  };

  if (user?.role !== 'bloodbank') {
    return (
      <div className="container" style={{ marginTop: '30px' }}>
        <div className="alert alert-warning">
          Only blood banks can manage inventory. You are logged in as {user?.role}.
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>Loading inventory...</p>
      </div>
    );
  }

  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
  const totalAvailable = inventory.reduce((sum, inv) => sum + inv.availableUnits, 0);
  const totalReserved = inventory.reduce((sum, inv) => sum + inv.reservedUnits, 0);

  return (
    <div className="container" style={{ marginTop: '30px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <h1>Blood Inventory Management</h1>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : 'Add/Update Inventory'}
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: '30px' }}>
          <h3>Add/Update Blood Inventory</h3>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
              <div className="form-group">
                <label>Blood Group *</label>
                <select name="bloodGroup" value={formData.bloodGroup} onChange={handleChange} required>
                  <option value="">Select Blood Group</option>
                  {bloodGroups.map(bg => (
                    <option key={bg} value={bg}>{bg}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Available Units *</label>
                <input
                  type="number"
                  name="availableUnits"
                  value={formData.availableUnits}
                  onChange={handleChange}
                  min="0"
                  required
                />
              </div>
              <div className="form-group">
                <label>Reserved Units</label>
                <input
                  type="number"
                  name="reservedUnits"
                  value={formData.reservedUnits}
                  onChange={handleChange}
                  min="0"
                />
              </div>
              <div className="form-group">
                <label>Expiry Date</label>
                <input
                  type="date"
                  name="expiryDate"
                  value={formData.expiryDate}
                  onChange={handleChange}
                />
              </div>
            </div>
            <button type="submit" className="btn btn-primary" style={{ marginTop: '15px' }}>
              Save Inventory
            </button>
          </form>
        </div>
      )}

      <div className="stats-container">
        <div className="stat-card">
          <h3>{totalAvailable}</h3>
          <p>Total Available Units</p>
        </div>
        <div className="stat-card">
          <h3>{totalReserved}</h3>
          <p>Total Reserved Units</p>
        </div>
        <div className="stat-card">
          <h3>{inventory.length}</h3>
          <p>Blood Groups Tracked</p>
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: '20px' }}>Current Inventory</h3>
        {inventory.length === 0 ? (
          <p style={{ textAlign: 'center', color: '#666' }}>No inventory items. Add your first inventory item above.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #ddd' }}>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Blood Group</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Available Units</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Reserved Units</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Expiry Date</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Last Updated</th>
                  <th style={{ padding: '12px', textAlign: 'left' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {inventory.map(item => (
                  <tr key={item._id} style={{ borderBottom: '1px solid #eee' }}>
                    <td style={{ padding: '12px' }}>
                      <strong>{item.bloodGroup}</strong>
                    </td>
                    <td style={{ padding: '12px' }}>
                      <span style={{ color: item.availableUnits > 0 ? '#28a745' : '#dc3545', fontWeight: 'bold' }}>
                        {item.availableUnits}
                      </span>
                    </td>
                    <td style={{ padding: '12px' }}>{item.reservedUnits || 0}</td>
                    <td style={{ padding: '12px' }}>
                      {item.expiryDate ? new Date(item.expiryDate).toLocaleDateString() : 'N/A'}
                    </td>
                    <td style={{ padding: '12px', color: '#666', fontSize: '0.9rem' }}>
                      {new Date(item.lastUpdated).toLocaleString()}
                    </td>
                    <td style={{ padding: '12px' }}>
                      <button
                        className="btn btn-danger"
                        style={{ padding: '5px 10px', fontSize: '14px' }}
                        onClick={() => handleDelete(item._id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Inventory;

















