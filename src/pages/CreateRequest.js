import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';

const CreateRequest = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    bloodGroup: '',
    units: 1,
    urgency: 'medium',
    location: {
      hospital: '',
      address: {
        street: '',
        city: '',
        state: '',
        zipCode: ''
      }
    },
    patientName: '',
    patientAge: '',
    medicalCondition: '',
    contactPerson: {
      name: '',
      phone: ''
    },
    requiredBy: ''
  });

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name.startsWith('location.')) {
      const parts = name.split('.');
      if (parts[1] === 'hospital') {
        setFormData({
          ...formData,
          location: {
            ...formData.location,
            hospital: value
          }
        });
      } else if (parts[1] === 'address') {
        const addressField = parts[2];
        setFormData({
          ...formData,
          location: {
            ...formData.location,
            address: {
              ...formData.location.address,
              [addressField]: value
            }
          }
        });
      }
    } else if (name.startsWith('contactPerson.')) {
      const field = name.split('.')[1];
      setFormData({
        ...formData,
        contactPerson: {
          ...formData.contactPerson,
          [field]: value
        }
      });
    } else {
      setFormData({
        ...formData,
        [name]: value
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const submitData = {
        ...formData,
        units: parseInt(formData.units),
        patientAge: formData.patientAge ? parseInt(formData.patientAge) : undefined,
        requiredBy: new Date(formData.requiredBy).toISOString()
      };

      await axios.post(`${API_URL}/blood-requests`, submitData);
      toast.success('Blood request created successfully! Donors will be notified immediately. Please send the hospital document to donors who accept your request.');
      navigate('/blood-requests');
    } catch (error) {
      console.error('Create request error:', error);
      toast.error(error.response?.data?.message || 'Failed to create blood request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: '800px', marginTop: '30px' }}>
      <h1>Create Blood Request</h1>
      <p style={{ color: '#666', marginBottom: '30px' }}>
        Fill in the details below to create an urgent blood request. Matching donors will be notified immediately.
      </p>

      <div className="card">
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '15px' }}>
            <div className="form-group">
              <label>Blood Group *</label>
              <select name="bloodGroup" value={formData.bloodGroup} onChange={handleChange} required>
                <option value="">Select Blood Group</option>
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
            <div className="form-group">
              <label>Units Required *</label>
              <input
                type="number"
                name="units"
                value={formData.units}
                onChange={handleChange}
                min="1"
                required
              />
            </div>
            <div className="form-group">
              <label>Urgency Level *</label>
              <select name="urgency" value={formData.urgency} onChange={handleChange} required>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical (Emergency)</option>
              </select>
            </div>
            <div className="form-group">
              <label>Required By *</label>
              <input
                type="datetime-local"
                name="requiredBy"
                value={formData.requiredBy}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <h3 style={{ marginTop: '30px', marginBottom: '15px' }}>Patient Information</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '15px' }}>
            <div className="form-group">
              <label>Patient Name</label>
              <input
                type="text"
                name="patientName"
                value={formData.patientName}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Patient Age</label>
              <input
                type="number"
                name="patientAge"
                value={formData.patientAge}
                onChange={handleChange}
                min="0"
              />
            </div>
            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label>Medical Condition</label>
              <textarea
                name="medicalCondition"
                value={formData.medicalCondition}
                onChange={handleChange}
                rows="3"
              />
            </div>
          </div>

          <h3 style={{ marginTop: '30px', marginBottom: '15px' }}>Location</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '15px' }}>
            <div className="form-group">
              <label>Hospital/Clinic Name</label>
              <input
                type="text"
                name="location.hospital"
                value={formData.location.hospital}
                onChange={handleChange}
              />
            </div>
            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label>Street Address</label>
              <input
                type="text"
                name="location.address.street"
                value={formData.location.address.street}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>City</label>
              <input
                type="text"
                name="location.address.city"
                value={formData.location.address.city}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>State</label>
              <input
                type="text"
                name="location.address.state"
                value={formData.location.address.state}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Zip Code</label>
              <input
                type="text"
                name="location.address.zipCode"
                value={formData.location.address.zipCode}
                onChange={handleChange}
              />
            </div>
          </div>

          <h3 style={{ marginTop: '30px', marginBottom: '15px' }}>Contact Person</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '15px' }}>
            <div className="form-group">
              <label>Contact Name</label>
              <input
                type="text"
                name="contactPerson.name"
                value={formData.contactPerson.name}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label>Contact Phone</label>
              <input
                type="tel"
                name="contactPerson.phone"
                value={formData.contactPerson.phone}
                onChange={handleChange}
              />
            </div>
          </div>

          <div style={{ marginTop: '30px', padding: '15px', background: '#fff3cd', borderRadius: '5px', border: '1px solid #ffc107' }}>
            <h4 style={{ marginBottom: '10px', color: '#856404' }}>📋 Hospital Document Required</h4>
            <p style={{ color: '#856404', marginBottom: '10px' }}>
              Please send a hospital document stating that the patient needs blood. You can send it via:
            </p>
            <ul style={{ color: '#856404', marginLeft: '20px', marginBottom: '10px' }}>
              <li>Email to the donors after they accept your request</li>
              <li>Direct contact with the matched donors</li>
              <li>Through the hospital contact person listed above</li>
            </ul>
            <p style={{ color: '#856404', fontSize: '0.9rem', fontStyle: 'italic' }}>
              Note: The document will be shared with donors who accept your blood request.
            </p>
          </div>

          <div style={{ marginTop: '30px', display: 'flex', gap: '15px' }}>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Creating Request...' : 'Create Blood Request'}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate('/blood-requests')}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateRequest;












