import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const RequestDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [responding, setResponding] = useState(false);
    const [availableBloodBanks, setAvailableBloodBanks] = useState([]);
  const [loadingBanks, setLoadingBanks] = useState(false);
  const [unitsOffered, setUnitsOffered] = useState(request?.units || 1);

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

  useEffect(() => {
    fetchRequestDetails();
  }, [id]);
    useEffect(() => {
    if (request?.bloodGroup) {
      fetchAvailableBloodBanks();
    }
  }, [request?.bloodGroup]);

  const fetchRequestDetails = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/blood-requests/${id}`);
      setRequest(response.data);
    } catch (error) {
      console.error('Fetch request details error:', error);
      toast.error('Failed to load request details');
      navigate('/blood-requests');
    } finally {
      setLoading(false);
    }
  };

  const handleRespond = async (response) => {
    if (!window.confirm(`Are you sure you want to ${response === 'accept' ? 'accept' : 'reject'} this blood request?`)) {
      return;
    }

    try {
      setResponding(true);
      await axios.post(`${API_URL}/blood-requests/${id}/respond`, { response });
      toast.success(`Request ${response === 'accept' ? 'accepted' : 'rejected'} successfully!`);
      fetchRequestDetails(); // Refresh to see updated status
    } catch (error) {
      console.error('Respond to request error:', error);
      toast.error(error.response?.data?.message || 'Failed to respond to request');
    } finally {
      setResponding(false);
    }
  };

  const handleFulfill = async () => {
    const fulfilledUnits = window.prompt('Enter fulfilled units:', request.units);
    if (fulfilledUnits === null) return;

    try {
      await axios.put(`${API_URL}/blood-requests/${id}/fulfill`, {
        fulfilledUnits: parseInt(fulfilledUnits)
      });
      toast.success('Request marked as fulfilled!');
      fetchRequestDetails();
    } catch (error) {
      console.error('Fulfill request error:', error);
      toast.error('Failed to mark request as fulfilled');
    }
  };

  const handleCancel = async () => {
    if (!window.confirm('Are you sure you want to cancel this request?')) {
      return;
    }

    try {
      await axios.delete(`${API_URL}/blood-requests/${id}`);
      toast.success('Request cancelled');
      navigate('/blood-requests');
    } catch (error) {
      console.error('Cancel request error:', error);
      toast.error('Failed to cancel request');
    }
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>Loading request details...</p>
      </div>
    );
  }

  if (!request) {
    return (
      <div className="container" style={{ marginTop: '30px' }}>
        <div className="alert alert-danger">Request not found</div>
        <Link to="/blood-requests" className="btn btn-secondary">Back to Requests</Link>
      </div>
    );
  }





  const fetchAvailableBloodBanks = async () => {
    try {
      setLoadingBanks(true);
      const response = await axios.get(
        `${API_URL}/inventory?bloodGroup=${request.bloodGroup}&minUnits=1`
      );
      setAvailableBloodBanks(response.data);
    } catch (error) {
      console.error('Fetch blood banks error:', error);
    } finally {
      setLoadingBanks(false);
    }
  };

  const isUser = user?.role === 'user';
  const isBloodBank = user?.role === 'bloodbank';
  const userId = user?.id || user?._id;
  const requesterId = request.requestedBy?._id || request.requestedBy?.id || request.requestedBy;
  const isRequester = requesterId?.toString() === userId?.toString();
  const hasResponded = request.matchedDonors?.some(
    match => {
      const donorId = match.donor?._id || match.donor?.id || match.donor;
      return donorId?.toString() === userId?.toString();
    }
  );
  const donorResponse = request.matchedDonors?.find(
    match => {
      const donorId = match.donor?._id || match.donor?.id || match.donor;
      return donorId?.toString() === userId?.toString();
    }
  );
  const hasBloodBankResponded = request.matchedBloodBanks?.some(
    match => {
      const bankId = match.bloodBank?._id || match.bloodBank?.id || match.bloodBank;
      return bankId?.toString() === userId?.toString();
    }
  );
  const bloodBankResponse = request.matchedBloodBanks?.find(
    match => {
      const bankId = match.bloodBank?._id || match.bloodBank?.id || match.bloodBank;
      return bankId?.toString() === userId?.toString();
    }
  );

  const canRespond = isUser && 
                     request.status === 'pending' && 
                     request.bloodGroup === user?.bloodGroup && 
                     !hasResponded;

  const canBloodBankRespond = isBloodBank && 
                              request.status === 'pending' && 
                              !hasBloodBankResponded;

  const handleBloodBankRespond = async (response) => {
    if (response === 'accept' && (!unitsOffered || unitsOffered < 1)) {
      toast.error('Please specify the number of units you can provide');
      return;
    }

    if (!window.confirm(`Are you sure you want to ${response === 'accept' ? 'accept' : 'reject'} this blood request?`)) {
      return;
    }

    try {
      setResponding(true);
      await axios.post(`${API_URL}/blood-requests/${id}/respond-bloodbank`, { 
        response,
        unitsOffered: response === 'accept' ? parseInt(unitsOffered) : 0
      });
      toast.success(`Request ${response === 'accept' ? 'accepted' : 'rejected'} successfully!`);
      fetchRequestDetails(); // Refresh to see updated status
    } catch (error) {
      console.error('Blood bank respond error:', error);
      toast.error(error.response?.data?.message || 'Failed to respond to request');
    } finally {
      setResponding(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: '900px', marginTop: '30px' }}>
      <div style={{ marginBottom: '20px' }}>
        <Link to="/blood-requests" className="btn btn-secondary" style={{ marginBottom: '20px' }}>
          ← Back to Requests
        </Link>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', marginBottom: '30px' }}>
        <button 
          onClick={() => navigate('/blood-requests')}
          style={{
            padding: '15px 40px',
            fontSize: '1.1rem',
            fontWeight: '600',
            color: 'white',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            border: 'none',
            borderRadius: '12px',
            cursor: 'pointer',
            boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)',
            transition: 'all 0.3s ease',
            textTransform: 'uppercase',
            letterSpacing: '0.5px'
          }}
          onMouseEnter={(e) => {
            e.target.style.transform = 'translateY(-2px)';
            e.target.style.boxShadow = '0 6px 20px rgba(102, 126, 234, 0.6)';
          }}
          onMouseLeave={(e) => {
            e.target.style.transform = 'translateY(0)';
            e.target.style.boxShadow = '0 4px 15px rgba(102, 126, 234, 0.4)';
          }}
        >
          Donate
        </button>

        <button 
          onClick={() => navigate('/create-request')}
          style={{
            padding: '15px 40px',
            fontSize: '1.1rem',
            fontWeight: '600',
            color: 'white',
            background: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)',
            border: 'none',
            borderRadius: '12px',
            cursor: 'pointer',
            boxShadow: '0 4px 15px rgba(17, 153, 142, 0.4)',
            transition: 'all 0.3s ease',
            textTransform: 'uppercase',
            letterSpacing: '0.5px'
          }}
          onMouseEnter={(e) => {
            e.target.style.transform = 'translateY(-2px)';
            e.target.style.boxShadow = '0 6px 20px rgba(17, 153, 142, 0.6)';
          }}
          onMouseLeave={(e) => {
            e.target.style.transform = 'translateY(0)';
            e.target.style.boxShadow = '0 4px 15px rgba(17, 153, 142, 0.4)';
          }}
        >
          Request
        </button>
      </div>

      <div className={`request-card ${request.urgency}`}>
        <div className="request-header">
          <div>
            <div className="request-title">
              Blood Request: {request.bloodGroup} - {request.units} units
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
            <label>Blood Group</label>
            <span style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#dc3545' }}>
              {request.bloodGroup}
            </span>
          </div>
          <div className="request-detail">
            <label>Units Required</label>
            <span style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>{request.units}</span>
          </div>
          <div className="request-detail">
            <label>Required By</label>
            <span>{new Date(request.requiredBy).toLocaleString()}</span>
          </div>
          <div className="request-detail">
            <label>Status</label>
            <span>{request.status.charAt(0).toUpperCase() + request.status.slice(1)}</span>
          </div>
        </div>

        {request.patientName && (
          <div style={{ marginTop: '20px', padding: '15px', background: '#f8f9fa', borderRadius: '5px' }}>
            <h4 style={{ marginBottom: '10px' }}>Patient Information</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
              <div>
                <strong>Name:</strong> {request.patientName}
              </div>
              {request.patientAge && (
                <div>
                  <strong>Age:</strong> {request.patientAge}
                </div>
              )}
            </div>
            {request.medicalCondition && (
              <div style={{ marginTop: '10px' }}>
                <strong>Medical Condition:</strong> {request.medicalCondition}
              </div>
            )}
          </div>
        )}

        {request.location && (
          <div style={{ marginTop: '20px', padding: '15px', background: '#f8f9fa', borderRadius: '5px' }}>
            <h4 style={{ marginBottom: '10px' }}>📍 Location</h4>
            {request.location.hospital && (
              <div><strong>Hospital:</strong> {request.location.hospital}</div>
            )}
            {request.location.address && (
              <div style={{ marginTop: '5px' }}>
                {request.location.address.street && <span>{request.location.address.street}, </span>}
                {request.location.address.city && <span>{request.location.address.city}, </span>}
                {request.location.address.state && <span>{request.location.address.state} </span>}
                {request.location.address.zipCode && <span>{request.location.address.zipCode}</span>}
              </div>
            )}
          </div>
        )}

        {request.contactPerson && (request.contactPerson.name || request.contactPerson.phone) && (
          <div style={{ marginTop: '20px', padding: '15px', background: '#f8f9fa', borderRadius: '5px' }}>
            <h4 style={{ marginBottom: '10px' }}>Contact Person</h4>
            <div>
              {request.contactPerson.name && <div><strong>Name:</strong> {request.contactPerson.name}</div>}
              {request.contactPerson.phone && <div><strong>Phone:</strong> {request.contactPerson.phone}</div>}
            </div>
          </div>
        )}

        {request.hospitalDocument && (
          <div style={{ marginTop: '20px', padding: '15px', background: '#fff3cd', borderRadius: '5px', border: '1px solid #ffc107' }}>
            <h4 style={{ marginBottom: '10px' }}>📋 Hospital Document</h4>
            <p style={{ marginBottom: '10px', fontSize: '0.9rem', color: '#666' }}>
              Please send the hospital document confirming the patient's need for blood to donors who accept your request.
            </p>
            <p style={{ fontSize: '0.9rem', color: '#856404', fontStyle: 'italic' }}>
              You can share the document via email or direct contact with the matched donors.
            </p>
          </div>
        )}

        {/* Available Blood Banks */}
        {!isBloodBank && request?.bloodGroup && (
          <div style={{ marginTop: '20px' }}>
            <h4 style={{ marginBottom: '15px' }}>
              🏥 Available Blood Banks ({availableBloodBanks.length})
            </h4>
            {loadingBanks ? (
              <div className="loading" style={{ padding: '20px' }}>
                <div className="spinner"></div>
                <p>Loading blood banks...</p>
              </div>
            ) : availableBloodBanks.length === 0 ? (
              <div className="alert alert-info">
                No blood banks currently have {request.bloodGroup} blood in stock.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {availableBloodBanks.map((inv, index) => (
                  <div key={index} style={{ padding: '15px', background: '#e7f3ff', borderRadius: '5px', border: '1px solid #b3d9ff' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div style={{ flex: 1 }}>
                        <strong style={{ fontSize: '1.1rem' }}>
                          {inv.bloodBank?.hospitalName || inv.bloodBank?.name || 'Blood Bank'}
                        </strong>
                        <div style={{ marginTop: '8px' }}>
                          <div><strong>Available Units:</strong> <span style={{ color: '#28a745', fontWeight: 'bold' }}>{inv.availableUnits}</span> units of {inv.bloodGroup}</div>
                          {inv.bloodBank?.phone && (
                            <div style={{ marginTop: '5px' }}>
                              <strong>📞 Phone:</strong> 
                              <a href={`tel:${inv.bloodBank.phone}`} style={{ marginLeft: '10px', color: '#007bff', textDecoration: 'none' }}>
                                {inv.bloodBank.phone}
                              </a>
                            </div>
                          )}
                          {inv.bloodBank?.email && (
                            <div>
                              <strong>📧 Email:</strong> 
                              <a href={`mailto:${inv.bloodBank.email}`} style={{ marginLeft: '10px', color: '#007bff', textDecoration: 'none' }}>
                                {inv.bloodBank.email}
                              </a>
                            </div>
                          )}
                          {inv.bloodBank?.address && (inv.bloodBank.address.city || inv.bloodBank.address.state) && (
                            <div style={{ marginTop: '5px', color: '#666' }}>
                              <strong>📍 Location:</strong> {inv.bloodBank.address.city || ''} {inv.bloodBank.address.city && inv.bloodBank.address.state ? ',' : ''} {inv.bloodBank.address.state || ''}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Matched Blood Banks */}
        {request.matchedBloodBanks && request.matchedBloodBanks.length > 0 && (
          <div style={{ marginTop: '20px' }}>
            <h4 style={{ marginBottom: '15px' }}>
              🏥 Blood Bank Responses ({request.matchedBloodBanks.filter(m => m.status === 'accepted').length} accepted)
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {request.matchedBloodBanks.map((match, index) => (
                <div 
                  key={index} 
                  style={{ 
                    padding: '15px', 
                    background: match.status === 'accepted' ? '#d4edda' : '#f8f9fa', 
                    borderRadius: '5px',
                    border: match.status === 'accepted' ? '2px solid #28a745' : '1px solid #ddd'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                        <strong style={{ fontSize: '1.1rem' }}>
                          {match.bloodBank?.hospitalName || match.bloodBank?.name || 'Blood Bank'}
                        </strong>
                        <span className={`badge ${
                          match.status === 'accepted' ? 'badge-success' :
                          match.status === 'rejected' ? 'badge-danger' :
                          'badge-medium'
                        }`}>
                          {match.status.toUpperCase()}
                        </span>
                      </div>
                      {match.status === 'accepted' && (
                        <div style={{ marginTop: '10px', padding: '10px', background: 'white', borderRadius: '5px' }}>
                          <div style={{ marginBottom: '5px' }}>
                            <strong>Units Offered:</strong> {match.unitsOffered || request.units} units
                          </div>
                          {match.bloodBank?.phone && (
                            <div style={{ marginTop: '5px' }}>
                              <strong>📞 Phone:</strong> 
                              <a href={`tel:${match.bloodBank.phone}`} style={{ marginLeft: '10px', color: '#007bff', textDecoration: 'none' }}>
                                {match.bloodBank.phone}
                              </a>
                            </div>
                          )}
                          {match.bloodBank?.email && (
                            <div>
                              <strong>📧 Email:</strong> 
                              <a href={`mailto:${match.bloodBank.email}`} style={{ marginLeft: '10px', color: '#007bff', textDecoration: 'none' }}>
                                {match.bloodBank.email}
                              </a>
                            </div>
                          )}
                          {match.bloodBank?.address && (match.bloodBank.address.city || match.bloodBank.address.state) && (
                            <div style={{ marginTop: '5px', color: '#666' }}>
                              <strong>📍 Location:</strong> {match.bloodBank.address.city || ''} {match.bloodBank.address.city && match.bloodBank.address.state ? ',' : ''} {match.bloodBank.address.state || ''}
                            </div>
                          )}
                          <div style={{ marginTop: '10px', padding: '8px', background: '#fff3cd', borderRadius: '5px', fontSize: '0.9rem' }}>
                            💡 <strong>Next Step:</strong> Contact the blood bank to coordinate blood pickup/delivery
                          </div>
                        </div>
                      )}
                      {match.matchedAt && (
                        <div style={{ marginTop: '5px', fontSize: '0.85rem', color: '#999' }}>
                          Responded: {new Date(match.matchedAt).toLocaleString()}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {request.matchedDonors && request.matchedDonors.length > 0 && (
          <div style={{ marginTop: '20px' }}>
            <h4 style={{ marginBottom: '15px' }}>
              Matched Donors ({request.matchedDonors.filter(m => m.status === 'accepted').length} accepted)
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {request.matchedDonors.map((match, index) => (
                <div 
                  key={index} 
                  style={{ 
                    padding: '15px', 
                    background: match.status === 'accepted' ? '#d4edda' : '#f8f9fa', 
                    borderRadius: '5px',
                    border: match.status === 'accepted' ? '2px solid #28a745' : '1px solid #ddd'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                        <strong style={{ fontSize: '1.1rem' }}>{match.donor?.name || 'Unknown Donor'}</strong>
                        <span className={`badge ${
                          match.status === 'accepted' ? 'badge-success' :
                          match.status === 'rejected' ? 'badge-danger' :
                          'badge-medium'
                        }`}>
                          {match.status.toUpperCase()}
                        </span>
                      </div>
                      {match.status === 'accepted' ? (
                        <div style={{ marginTop: '10px', padding: '10px', background: 'white', borderRadius: '5px' }}>
                          <div style={{ marginBottom: '5px' }}>
                            <strong>📞 Phone:</strong> 
                            <a href={`tel:${match.donor?.phone}`} style={{ marginLeft: '10px', color: '#007bff', textDecoration: 'none' }}>
                              {match.donor?.phone || 'N/A'}
                            </a>
                          </div>
                          {match.donor?.email && (
                            <div>
                              <strong>📧 Email:</strong> 
                              <a href={`mailto:${match.donor.email}`} style={{ marginLeft: '10px', color: '#007bff', textDecoration: 'none' }}>
                                {match.donor.email}
                              </a>
                            </div>
                          )}
                          {match.donor?.address && (match.donor.address.city || match.donor.address.state) && (
                            <div style={{ marginTop: '5px', color: '#666' }}>
                              <strong>📍 Location:</strong> {match.donor.address.city || ''} {match.donor.address.city && match.donor.address.state ? ',' : ''} {match.donor.address.state || ''}
                            </div>
                          )}
                          {match.donor?.address?.street && (
                            <div style={{ marginTop: '5px', color: '#666', fontSize: '0.9rem' }}>
                              <strong>Address:</strong> {match.donor.address.street}
                            </div>
                          )}
                          <div style={{ marginTop: '10px', padding: '8px', background: '#fff3cd', borderRadius: '5px', fontSize: '0.9rem' }}>
                            💡 <strong>Next Step:</strong> Contact the donor to coordinate donation time and location
                          </div>
                        </div>
                      ) : (
                        <div style={{ marginTop: '10px', padding: '10px', background: '#f8f9fa', borderRadius: '5px', fontSize: '0.9rem', color: '#666' }}>
                          {match.status === 'pending' && '⏳ Waiting for donor to accept the request...'}
                          {match.status === 'rejected' && '❌ Donor has declined this request'}
                        </div>
                      )}
                      {match.matchedAt && (
                        <div style={{ marginTop: '5px', fontSize: '0.85rem', color: '#999' }}>
                          Responded: {new Date(match.matchedAt).toLocaleString()}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            {request.matchedDonors.filter(m => m.status === 'accepted').length > 0 && (
              <div className="alert alert-success" style={{ marginTop: '15px' }}>
                ✅ You have {request.matchedDonors.filter(m => m.status === 'accepted').length} donor(s) ready to help! 
                Contact them using the information above to coordinate the donation.
              </div>
            )}
          </div>
        )}

        <div className="request-actions" style={{ marginTop: '30px' }}>
          {canRespond && (
            <>
              <button
                className="btn btn-success"
                onClick={() => handleRespond('accept')}
                disabled={responding}
              >
                {responding ? 'Processing...' : '✓ Accept Request'}
              </button>
              <button
                className="btn btn-danger"
                onClick={() => handleRespond('reject')}
                disabled={responding}
              >
                {responding ? 'Processing...' : '✗ Reject Request'}
              </button>
            </>
          )}

          {canBloodBankRespond && (
            <div style={{ padding: '15px', background: '#f8f9fa', borderRadius: '5px', marginBottom: '15px' }}>
              <h4 style={{ marginBottom: '10px' }}>Respond as Blood Bank</h4>
              <div className="form-group" style={{ marginBottom: '15px' }}>
                <label>Units I can provide:</label>
                <input
                  type="number"
                  min="1"
                  max={request.units}
                  value={unitsOffered}
                  onChange={(e) => setUnitsOffered(e.target.value)}
                  style={{ width: '100%', maxWidth: '200px' }}
                />
                <small style={{ display: 'block', marginTop: '5px', color: '#666' }}>
                  Requested: {request.units} units
                </small>
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  className="btn btn-success"
                  onClick={() => handleBloodBankRespond('accept')}
                  disabled={responding}
                >
                  {responding ? 'Processing...' : '✓ Accept & Provide Blood'}
                </button>
                <button
                  className="btn btn-danger"
                  onClick={() => handleBloodBankRespond('reject')}
                  disabled={responding}
                >
                  {responding ? 'Processing...' : '✗ Reject Request'}
                </button>
              </div>
            </div>
          )}

          {hasResponded && donorResponse && (
            <div className="alert alert-info">
              You have {donorResponse.status === 'accepted' ? 'accepted' : 'rejected'} this request.
            </div>
          )}

          {hasBloodBankResponded && bloodBankResponse && (
            <div className="alert alert-info">
              Your blood bank has {bloodBankResponse.status === 'accepted' ? 'accepted' : 'rejected'} this request.
              {bloodBankResponse.status === 'accepted' && bloodBankResponse.unitsOffered && (
                <span> Offering {bloodBankResponse.unitsOffered} units.</span>
              )}
            </div>
          )}

          {isRequester && request.status === 'pending' && (
            <button
              className="btn btn-danger"
              onClick={handleCancel}
            >
              Cancel Request
            </button>
          )}

          {isRequester && request.status === 'matched' && (
            <button
              className="btn btn-success"
              onClick={handleFulfill}
            >
              Mark as Fulfilled
            </button>
          )}

          {!canRespond && !hasResponded && !isRequester && isUser && (
            <div className="alert alert-warning">
              {request.bloodGroup !== user?.bloodGroup 
                ? 'This request does not match your blood group.'
                : 'You cannot respond to this request at this time.'}
            </div>
          )}
        </div>

        <div style={{ marginTop: '20px', fontSize: '0.85rem', color: '#999' }}>
          Created: {new Date(request.createdAt).toLocaleString()}
          {request.updatedAt && (
            <span style={{ marginLeft: '15px' }}>
              Last updated: {new Date(request.updatedAt).toLocaleString()}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default RequestDetails;

