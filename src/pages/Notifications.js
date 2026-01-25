import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useSocket } from '../context/SocketContext';
import { toast } from 'react-toastify';
import { formatDistanceToNow } from 'date-fns';

const Notifications = () => {
  const { notifications: socketNotifications, setNotifications } = useSocket();
  const [localNotifications, setLocalNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, unread

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

  useEffect(() => {
    fetchNotifications();
  }, [filter]);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const params = filter === 'unread' ? '?unreadOnly=true' : '';
      const response = await axios.get(`${API_URL}/notifications${params}`);
      setLocalNotifications(response.data);
    } catch (error) {
      console.error('Fetch notifications error:', error);
      toast.error('Failed to load notifications');
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (id) => {
    try {
      await axios.put(`${API_URL}/notifications/${id}/read`);
      setLocalNotifications(prev =>
        prev.map(n => n._id === id ? { ...n, isRead: true } : n)
      );
      setNotifications(prev =>
        prev.map(n => n._id === id ? { ...n, isRead: true } : n)
      );
    } catch (error) {
      console.error('Mark as read error:', error);
      toast.error('Failed to mark notification as read');
    }
  };

  const markAllAsRead = async () => {
    try {
      await axios.put(`${API_URL}/notifications/read-all`);
      setLocalNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      toast.success('All notifications marked as read');
    } catch (error) {
      console.error('Mark all as read error:', error);
      toast.error('Failed to mark all as read');
    }
  };

  const deleteNotification = async (id) => {
    try {
      await axios.delete(`${API_URL}/notifications/${id}`);
      setLocalNotifications(prev => prev.filter(n => n._id !== id));
      setNotifications(prev => prev.filter(n => n._id !== id));
      toast.success('Notification deleted');
    } catch (error) {
      console.error('Delete notification error:', error);
      toast.error('Failed to delete notification');
    }
  };

  const allNotifications = [...socketNotifications, ...localNotifications].filter(
    (n, index, self) => index === self.findIndex(t => t._id === n._id)
  ).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const unreadCount = allNotifications.filter(n => !n.isRead).length;

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>Loading notifications...</p>
      </div>
    );
  }

  return (
    <div className="container" style={{ marginTop: '30px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <h1>Notifications</h1>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          {unreadCount > 0 && (
            <button className="btn btn-secondary" onClick={markAllAsRead}>
              Mark All as Read
            </button>
          )}
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            style={{ padding: '8px', borderRadius: '5px', border: '1px solid #ddd' }}
          >
            <option value="all">All Notifications</option>
            <option value="unread">Unread Only</option>
          </select>
        </div>
      </div>

      {unreadCount > 0 && (
        <div className="alert alert-info">
          You have {unreadCount} unread notification{unreadCount > 1 ? 's' : ''}
        </div>
      )}

      {allNotifications.length === 0 ? (
        <div className="card">
          <p style={{ textAlign: 'center', color: '#666' }}>No notifications found</p>
        </div>
      ) : (
        allNotifications
          .filter(n => filter === 'all' || !n.isRead)
          .map(notification => (
            <div
              key={notification._id}
              className="card"
              style={{
                borderLeft: notification.isRead ? '4px solid #ddd' : '4px solid #dc3545',
                opacity: notification.isRead ? 0.8 : 1
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                    <h3 style={{ margin: 0 }}>{notification.title}</h3>
                    {!notification.isRead && (
                      <span className="badge badge-urgent" style={{ fontSize: '10px' }}>NEW</span>
                    )}
                    <span className={`badge badge-${notification.priority || 'medium'}`}>
                      {notification.priority || 'medium'}
                    </span>
                  </div>
                  <p style={{ color: '#666', marginBottom: '10px' }}>{notification.message}</p>
                  <div style={{ display: 'flex', gap: '15px', fontSize: '0.85rem', color: '#999' }}>
                    <span>Type: {notification.type}</span>
                    <span>
                      {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                    </span>
                  </div>
                  {notification.relatedRequest && (
                    <div style={{ marginTop: '10px' }}>
                      <Link
                        to={`/blood-requests/${notification.relatedRequest._id || notification.relatedRequest}`}
                        className="btn btn-secondary"
                        style={{ padding: '5px 15px', fontSize: '14px' }}
                      >
                        View Request
                      </Link>
                    </div>
                  )}
                </div>
                <div style={{ display: 'flex', gap: '10px', flexDirection: 'column' }}>
                  {!notification.isRead && (
                    <button
                      className="btn btn-success"
                      style={{ padding: '5px 10px', fontSize: '12px' }}
                      onClick={() => markAsRead(notification._id)}
                    >
                      Mark Read
                    </button>
                  )}
                  <button
                    className="btn btn-danger"
                    style={{ padding: '5px 10px', fontSize: '12px' }}
                    onClick={() => deleteNotification(notification._id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))
      )}
    </div>
  );
};

export default Notifications;

















