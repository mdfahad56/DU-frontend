import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { Heart, Zap, MapPin, Activity, AlertCircle, Users } from 'lucide-react';
import './Home.css';

const Home = () => {
  const token =localStorage.getItem("token");
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15
      }
    }
  };

  const itemVariants = {
    hidden: { y: 30, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.6,
        ease: [0.6, -0.05, 0.01, 0.99]
      }
    }
  };

  return (
    <div className="home">
      <motion.div 
        className="header"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1 }}
      >
        <div className="header-content">
          <motion.div
            className="blood-drop-icon"
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
          >
            <Heart className="heart-icon" />
          </motion.div>
          
          <motion.h1
            initial={{ scale: 0.8, opacity: 0, y: -50 }}
            animate={{ 
              scale: [1, 1.05, 1],
              opacity: 1, 
              y: 0,
            }}
            transition={{ 
              delay: 0.4, 
              duration: 0.8, 
              type: "spring", 
              stiffness: 100,
              scale: {
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut"
              }
            }}
            className="main-title"
          >
            LifeStream
          </motion.h1>
          
          
          
          <motion.div 
            style={{ display: 'flex', justifyContent: 'center',
               gap: '20px', marginTop: '40px',
              marginBottom:'40px'
              
              }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1, duration: 0.8 }}
          >

            {
              token && <motion.button 
              onClick={() => navigate('/blood-requests')}
              style={{
                padding: '18px 45px',
                fontSize: '1.2rem',
                fontWeight: '700',
                color: 'white',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                border: 'none',
                borderRadius: '50px',
                cursor: 'pointer',
                boxShadow: '0 8px 25px rgba(102, 126, 234, 0.5)',
                textTransform: 'uppercase',
                letterSpacing: '1px',
                position: 'relative',
                overflow: 'hidden'
              }}
              whileHover={{ 
                scale: 1.1, 
                y: -5,
                boxShadow: '0 12px 35px rgba(102, 126, 234, 0.7)',
                rotate: [0, -2, 2, -2, 0]
              }}
              whileTap={{ scale: 0.95 }}
              animate={{
                boxShadow: [
                  '0 8px 25px rgba(102, 126, 234, 0.5)',
                  '0 12px 35px rgba(102, 126, 234, 0.7)',
                  '0 8px 25px rgba(102, 126, 234, 0.5)'
                ]
              }}
              transition={{
                boxShadow: {
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut"
                }
              }}
            >
              <motion.span
                initial={{ x: -100, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 1.2 }}
              >
                Donate
              </motion.span>
            </motion.button>
            }
            

            {
              token && <motion.button 
              onClick={() => navigate('/create-request')}
              style={{
                padding: '18px 45px',
                fontSize: '1.2rem',
                fontWeight: '700',
                color: 'white',
                background: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)',
                border: 'none',
                borderRadius: '50px',
                cursor: 'pointer',
                boxShadow: '0 8px 25px rgba(17, 153, 142, 0.5)',
                textTransform: 'uppercase',
                letterSpacing: '1px',
                position: 'relative',
                overflow: 'hidden',
                
              }}
              whileHover={{ 
                scale: 1.1, 
                y: -5,
                boxShadow: '0 12px 35px rgba(17, 153, 142, 0.7)',
                rotate: [0, 2, -2, 2, 0]
              }}
              whileTap={{ scale: 0.95 }}
              animate={{
                boxShadow: [
                  '0 8px 25px rgba(17, 153, 142, 0.5)',
                  '0 12px 35px rgba(17, 153, 142, 0.7)',
                  '0 8px 25px rgba(17, 153, 142, 0.5)'
                ]
              }}
              transition={{
                boxShadow: {
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: 0.5
                }
              }}
            >
              <motion.span
                initial={{ x: 100, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 1.4 }}
              >
                Request
              </motion.span>
            </motion.button>
            }
          </motion.div>
          <motion.p
            className="subtitle"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.8 }}
          >
            Real-Time Blood Donation Platform
          </motion.p>
          
          <motion.p
            className="description"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8, duration: 0.8 }}
          >
            Connecting users, hospitals, and blood banks instantly during emergencies
          </motion.p>
          
          {!isAuthenticated && (
            <motion.div 
              className="header-actions"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1, duration: 0.8 }}
            >
              <Link to="/register" className="btn btn-primary btn-hero">
                <span>Get Started</span>
                <motion.span
                  animate={{ x: [0, 5, 0] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                >
                  →
                </motion.span>
              </Link>
              <Link to="/login" className="btn btn-secondary btn-hero">
                Login
              </Link>
            </motion.div>
          )}
        </div>
        
        <div className="floating-elements">
          {[...Array(12)].map((_, i) => (
            <motion.div
              key={i}
              className="floating-circle"
              style={{
                left: `${10 + (i % 4) * 25}%`,
                top: `${15 + Math.floor(i / 4) * 35}%`,
                width: `${20 + (i % 3) * 10}px`,
                height: `${20 + (i % 3) * 10}px`,
              }}
              animate={{
                y: [0, -30, 0],
                x: [0, Math.sin(i) * 20, 0],
                opacity: [0.2, 0.7, 0.2],
                scale: [1, 1.3, 1],
                rotate: [0, 180, 360],
              }}
              transition={{
                duration: 4 + i * 0.3,
                repeat: Infinity,
                delay: i * 0.2,
                ease: "easeInOut"
              }}
            />
          ))}
        </div>
      </motion.div>

      <div className="container">
        <motion.section 
          className="features"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={containerVariants}
        >
          <motion.h2 variants={itemVariants} className="section-title">
            Powerful Features
          </motion.h2>
          <div className="grid grid-3">
            <motion.div 
              className="feature-card"
              variants={itemVariants}
              whileHover={{ 
                scale: 1.08, 
                rotateY: 10, 
                z: 50,
                boxShadow: "0 20px 40px rgba(0,0,0,0.2)"
              }}
              transition={{ type: "spring", stiffness: 300 }}
              initial={{ rotateX: -90 }}
              whileInView={{ rotateX: 0 }}
              viewport={{ once: true }}
            >
              <motion.div 
                className="feature-icon-wrapper"
                whileHover={{ rotate: 360, scale: 1.2 }}
                transition={{ duration: 0.6 }}
              >
                <Zap className="feature-icon" />
              </motion.div>
              <h3>Real-Time Matching</h3>
              <p>Instant notifications connect users with urgent blood requests in critical situations.</p>
            </motion.div>
            
            <motion.div 
              className="feature-card"
              variants={itemVariants}
              whileHover={{ 
                scale: 1.08, 
                rotateY: 10, 
                z: 50,
                boxShadow: "0 20px 40px rgba(0,0,0,0.2)"
              }}
              transition={{ type: "spring", stiffness: 300 }}
              initial={{ rotateX: -90 }}
              whileInView={{ rotateX: 0 }}
              viewport={{ once: true }}
            >
              <motion.div 
                className="feature-icon-wrapper"
                whileHover={{ rotate: -360, scale: 1.2 }}
                transition={{ duration: 0.6 }}
              >
                <MapPin className="feature-icon" />
              </motion.div>
              <h3>Location-Based Search</h3>
              <p>Find nearby users and blood banks quickly during emergencies.</p>
            </motion.div>
            
            <motion.div 
              className="feature-card"
              variants={itemVariants}
              whileHover={{ 
                scale: 1.08, 
                rotateY: 10, 
                z: 50,
                boxShadow: "0 20px 40px rgba(0,0,0,0.2)"
              }}
              transition={{ type: "spring", stiffness: 300 }}
              initial={{ rotateX: -90 }}
              whileInView={{ rotateX: 0 }}
              viewport={{ once: true }}
            >
              <motion.div 
                className="feature-icon-wrapper"
                whileHover={{ rotate: 360, scale: 1.2 }}
                transition={{ duration: 0.6 }}
              >
                <Activity className="feature-icon" />
              </motion.div>
              <h3>Live Inventory Tracking</h3>
              <p>Real-time blood availability tracking across all registered blood banks.</p>
            </motion.div>
            
            <motion.div 
              className="feature-card"
              variants={itemVariants}
              whileHover={{ 
                scale: 1.08, 
                rotateY: 10, 
                z: 50,
                boxShadow: "0 20px 40px rgba(0,0,0,0.2)"
              }}
              transition={{ type: "spring", stiffness: 300 }}
              initial={{ rotateX: -90 }}
              whileInView={{ rotateX: 0 }}
              viewport={{ once: true }}
            >
              <motion.div 
                className="feature-icon-wrapper"
                whileHover={{ rotate: -360, scale: 1.2 }}
                transition={{ duration: 0.6 }}
              >
                <AlertCircle className="feature-icon" />
              </motion.div>
              <h3>Emergency Alerts</h3>
              <p>Critical blood requests trigger immediate notifications to all matching users.</p>
            </motion.div>
            
            <motion.div 
              className="feature-card"
              variants={itemVariants}
              whileHover={{ 
                scale: 1.08, 
                rotateY: 10, 
                z: 50,
                boxShadow: "0 20px 40px rgba(0,0,0,0.2)"
              }}
              transition={{ type: "spring", stiffness: 300 }}
              initial={{ rotateX: -90 }}
              whileInView={{ rotateX: 0 }}
              viewport={{ once: true }}
            >
              <motion.div 
                className="feature-icon-wrapper"
                whileHover={{ rotate: 360, scale: 1.2 }}
                transition={{ duration: 0.6 }}
              >
                <Heart className="feature-icon" />
              </motion.div>
              <h3>Hospital Integration</h3>
              <p>Seamless coordination between hospitals, users, and blood banks.</p>
            </motion.div>
            
            <motion.div 
              className="feature-card"
              variants={itemVariants}
              whileHover={{ 
                scale: 1.08, 
                rotateY: 10, 
                z: 50,
                boxShadow: "0 20px 40px rgba(0,0,0,0.2)"
              }}
              transition={{ type: "spring", stiffness: 300 }}
              initial={{ rotateX: -90 }}
              whileInView={{ rotateX: 0 }}
              viewport={{ once: true }}
            >
              <motion.div 
                className="feature-icon-wrapper"
                whileHover={{ rotate: -360, scale: 1.2 }}
                transition={{ duration: 0.6 }}
              >
                <Users className="feature-icon" />
              </motion.div>
              <h3>Multi-Role Support</h3>
              <p>Platform for users, hospitals, and blood banks to work together seamlessly.</p>
            </motion.div>
          </div>
        </motion.section>

        <motion.section 
          className="how-it-works"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={containerVariants}
        >
          <motion.h2 variants={itemVariants} className="section-title">How It Works</motion.h2>
          <div className="steps">
            <motion.div 
              className="step"
              variants={itemVariants}
              whileHover={{ scale: 1.1, y: -10 }}
            >
              <div className="step-number">1</div>
              <h3>Register</h3>
              <p>Create an account as a user (donate & request), hospital, or blood bank.</p>
            </motion.div>
            <motion.div 
              className="step"
              variants={itemVariants}
              whileHover={{ scale: 1.1, y: -10 }}
            >
              <div className="step-number">2</div>
              <h3>Create Request</h3>
              <p>Users or hospitals create blood requests with urgency levels.</p>
            </motion.div>
            <motion.div 
              className="step"
              variants={itemVariants}
              whileHover={{ scale: 1.1, y: -10 }}
            >
              <div className="step-number">3</div>
              <h3>Instant Matching</h3>
              <p>System automatically matches requests with available donors and sends notifications.</p>
            </motion.div>
            <motion.div 
              className="step"
              variants={itemVariants}
              whileHover={{ scale: 1.1, y: -10 }}
            >
              <div className="step-number">4</div>
              <h3>Quick Response</h3>
              <p>Users receive real-time alerts and can respond immediately to help save lives.</p>
            </motion.div>
          </div>
        </motion.section>
      </div>
    </div>
  );
};

export default Home;
