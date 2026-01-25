import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { MapPin, Phone, Mail, Building2, Droplet } from 'lucide-react';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';

const BloodBanks = () => {
  const { user } = useAuth();
  const [bloodBanks, setBloodBanks] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    bloodGroup: '',
    city: '',
    state: ''
  });

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

  useEffect(() => {
    fetchBloodBanks();
    fetchInventory();
  }, [filters]);

  const fetchBloodBanks = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/users/bloodbanks`);
      setBloodBanks(response.data);
    } catch (error) {
      console.error('Fetch blood banks error:', error);
      toast.error('Failed to load blood banks');
    } finally {
      setLoading(false);
    }
  };

  const fetchInventory = async () => {
    try {
      const params = new URLSearchParams();
      if (filters.bloodGroup) params.append('bloodGroup', filters.bloodGroup);
      
      const response = await axios.get(`${API_URL}/inventory?${params.toString()}`);
      setInventory(response.data);
    } catch (error) {
      console.error('Fetch inventory error:', error);
    }
  };

  const getBloodBankInventory = (bloodBankId) => {
    return inventory.filter(inv => 
      inv.bloodBank?._id === bloodBankId || inv.bloodBank?.id === bloodBankId
    );
  };

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value
    });
  };

  const filteredBanks = bloodBanks.filter(bank => {
    if (filters.city && bank.address?.city) {
      if (!bank.address.city.toLowerCase().includes(filters.city.toLowerCase())) {
        return false;
      }
    }
    if (filters.state && bank.address?.state) {
      if (!bank.address.state.toLowerCase().includes(filters.state.toLowerCase())) {
        return false;
      }
    }
    return true;
  });

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>Loading blood banks...</p>
      </div>
    );
  }

  return (
    <div className="container" style={{ marginTop: '30px' }}>
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <h1 style={{ fontSize: '2.5rem', marginBottom: '10px', fontWeight: 800 }}>
          🏥 Blood Banks Directory
        </h1>
        <p style={{ color: '#666', marginBottom: '30px', fontSize: '1.1rem' }}>
          Find blood banks near you and check their available inventory
        </p>
      </motion.div>

      <motion.div
        className="card"
        style={{ marginBottom: '30px' }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.6 }}
      >
        <h3 style={{ marginBottom: '20px', fontSize: '1.5rem' }}>Search Filters</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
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
        </div>
      </motion.div>

      <div style={{ marginBottom: '20px' }}>
        <strong style={{ fontSize: '1.1rem' }}>
          Found {filteredBanks.length} blood bank{filteredBanks.length !== 1 ? 's' : ''}
        </strong>
      </div>

      {filteredBanks.length === 0 ? (
        <div className="card">
          <p style={{ textAlign: 'center', color: '#666', fontSize: '1.1rem' }}>
            No blood banks found matching your criteria
          </p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '24px' }}>
          {filteredBanks.map((bank, index) => {
            const bankInventory = getBloodBankInventory(bank._id || bank.id);
            const hasRequestedBlood = filters.bloodGroup 
              ? bankInventory.some(inv => inv.bloodGroup === filters.bloodGroup && inv.availableUnits > 0)
              : true;

            return (
              <motion.div
                key={bank._id || bank.id}
                className="card"
                style={{
                  background: 'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.9) 100%)',
                  border: '2px solid rgba(220, 53, 69, 0.1)',
                  borderRadius: '20px',
                  padding: '30px',
                  position: 'relative',
                  overflow: 'hidden'
                }}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1, duration: 0.5 }}
                whileHover={{ scale: 1.02, y: -5 }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '15px' }}>
                      <div style={{
                        width: '60px',
                        height: '60px',
                        background: 'linear-gradient(135deg, #dc3545 0%, #ff6b7a 100%)',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 5px 15px rgba(220, 53, 69, 0.3)'
                      }}>
                        <Building2 size={30} color="white" />
                      </div>
                      <div>
                        <h3 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '5px', color: '#333' }}>
                          {bank.hospitalName || bank.name}
                        </h3>
                        {bank.address && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#666' }}>
                            <MapPin size={16} />
                            <span>
                              {bank.address.city || ''} {bank.address.city && bank.address.state ? ',' : ''} {bank.address.state || ''}
                              {bank.address.zipCode && ` ${bank.address.zipCode}`}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px', marginTop: '20px' }}>
                      {bank.phone && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#666' }}>
                          <Phone size={18} />
                          <a href={`tel:${bank.phone}`} style={{ color: '#dc3545', textDecoration: 'none', fontWeight: 500 }}>
                            {bank.phone}
                          </a>
                        </div>
                      )}
                      {bank.email && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#666' }}>
                          <Mail size={18} />
                          <a href={`mailto:${bank.email}`} style={{ color: '#dc3545', textDecoration: 'none', fontWeight: 500 }}>
                            {bank.email}
                          </a>
                        </div>
                      )}
                    </div>

                    {bank.address?.street && (
                      <div style={{ marginTop: '15px', padding: '15px', background: 'rgba(220, 53, 69, 0.05)', borderRadius: '10px' }}>
                        <div style={{ display: 'flex', alignItems: 'start', gap: '10px' }}>
                          <MapPin size={18} color="#dc3545" style={{ marginTop: '2px' }} />
                          <div>
                            <div style={{ fontWeight: 600, marginBottom: '5px' }}>Full Address:</div>
                            <div style={{ color: '#666', lineHeight: '1.6' }}>
                              {bank.address.street}
                              {bank.address.city && `, ${bank.address.city}`}
                              {bank.address.state && `, ${bank.address.state}`}
                              {bank.address.zipCode && ` ${bank.address.zipCode}`}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {bankInventory.length > 0 && (
                  <div style={{ marginTop: '25px', padding: '20px', background: 'linear-gradient(135deg, rgba(220, 53, 69, 0.05) 0%, rgba(255, 107, 122, 0.05) 100%)', borderRadius: '15px', border: '1px solid rgba(220, 53, 69, 0.1)' }}>
                    <h4 style={{ marginBottom: '15px', fontSize: '1.2rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <Droplet size={20} color="#dc3545" />
                      Available Inventory
                    </h4>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: '12px' }}>
                      {bankInventory.map((inv, idx) => (
                        <div
                          key={idx}
                          style={{
                            padding: '12px',
                            background: inv.availableUnits > 0 ? 'white' : 'rgba(0,0,0,0.05)',
                            borderRadius: '10px',
                            textAlign: 'center',
                            border: `2px solid ${inv.availableUnits > 0 ? '#28a745' : '#dc3545'}`,
                            opacity: inv.availableUnits > 0 ? 1 : 0.6
                          }}
                        >
                          <div style={{ fontWeight: 700, fontSize: '1.1rem', color: inv.availableUnits > 0 ? '#28a745' : '#dc3545', marginBottom: '5px' }}>
                            {inv.bloodGroup}
                          </div>
                          <div style={{ fontSize: '0.9rem', color: '#666' }}>
                            {inv.availableUnits > 0 ? (
                              <span style={{ fontWeight: 600, color: '#28a745' }}>{inv.availableUnits} units</span>
                            ) : (
                              <span style={{ color: '#dc3545' }}>Out of stock</span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                    {filters.bloodGroup && !hasRequestedBlood && (
                      <div style={{ marginTop: '15px', padding: '12px', background: 'rgba(255, 193, 7, 0.1)', borderRadius: '8px', color: '#856404' }}>
                        ⚠️ {filters.bloodGroup} blood is currently out of stock at this location
                      </div>
                    )}
                  </div>
                )}

                {bankInventory.length === 0 && (
                  <div style={{ marginTop: '20px', padding: '15px', background: 'rgba(108, 117, 125, 0.1)', borderRadius: '10px', textAlign: 'center', color: '#666' }}>
                    No inventory information available
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default BloodBanks;














