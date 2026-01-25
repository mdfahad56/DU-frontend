import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import PrivateRoute from './components/PrivateRoute';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import BloodRequests from './pages/BloodRequests';
import RequestDetails from './pages/RequestDetails';
import CreateRequest from './pages/CreateRequest';
import Donors from './pages/Donors';
import BloodBanks from './pages/BloodBanks';
import Inventory from './pages/Inventory';
import Notifications from './pages/Notifications';
import Profile from './pages/Profile';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <Router>
          <div className="App">
            <Navbar />
            <div className="main-content">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route
                  path="/dashboard"
                  element={
                    <PrivateRoute>
                      <Dashboard />
                    </PrivateRoute>
                  }
                />
                <Route
                  path="/blood-requests"
                  element={
                    <PrivateRoute>
                      <BloodRequests />
                    </PrivateRoute>
                  }
                />
                <Route
                  path="/blood-requests/:id"
                  element={
                    <PrivateRoute>
                      <RequestDetails />
                    </PrivateRoute>
                  }
                />
                <Route
                  path="/create-request"
                  element={
                    <PrivateRoute>
                      <CreateRequest />
                    </PrivateRoute>
                  }
                />
                <Route
                  path="/donors"
                  element={
                    <PrivateRoute>
                      <Donors />
                    </PrivateRoute>
                  }
                />
                <Route
                  path="/blood-banks"
                  element={
                    <PrivateRoute>
                      <BloodBanks />
                    </PrivateRoute>
                  }
                />
                <Route
                  path="/inventory"
                  element={
                    <PrivateRoute>
                      <Inventory />
                    </PrivateRoute>
                  }
                />
                <Route
                  path="/notifications"
                  element={
                    <PrivateRoute>
                      <Notifications />
                    </PrivateRoute>
                  }
                />
                <Route
                  path="/profile"
                  element={
                    <PrivateRoute>
                      <Profile />
                    </PrivateRoute>
                  }
                />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </div>
            <ToastContainer
              position="top-right"
              autoClose={5000}
              hideProgressBar={false}
              newestOnTop={false}
              closeOnClick
              rtl={false}
              pauseOnFocusLoss
              draggable
              pauseOnHover
            />
          </div>
        </Router>
      </SocketProvider>
    </AuthProvider>
  );
}

export default App;


