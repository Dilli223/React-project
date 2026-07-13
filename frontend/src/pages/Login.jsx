import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { GraduationCap, Mail, Lock, Eye, EyeOff, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Toast from '../components/Toast';
import './Auth.css';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const validateForm = () => {
    if (!email.trim() || !password) {
      setToast({ message: 'Please fill in all fields.', type: 'warning' });
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setToast({ message: 'Please enter a valid email address.', type: 'warning' });
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    const res = await login(email, password);
    setLoading(false);

    if (res.success) {
      setToast({ message: 'Login successful! Redirecting...', type: 'success' });
      setTimeout(() => {
        navigate('/');
      }, 1000);
    } else {
      setToast({ message: res.error || 'Invalid credentials.', type: 'error' });
    }
  };

  return (
    <div className="auth-page-container">
      <div className="auth-background-gradients">
        <div className="gradient-sphere sphere-1" />
        <div className="gradient-sphere sphere-2" />
      </div>

      <div className="auth-card-wrapper glass-panel anim-slide">
        <div className="auth-card-header">
          <div className="auth-logo">
            <GraduationCap size={44} className="auth-logo-icon" />
            <h1 className="auth-logo-text">DashboardPro</h1>
          </div>
          <h2 className="auth-subtitle">Sign in to your portal</h2>
          <p className="auth-lead">Enter your academic credentials below</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {/* Email Input */}
          <div className="form-group">
            <label className="form-label" htmlFor="email">Email Address</label>
            <div className="auth-input-wrapper">
              <Mail size={18} className="input-icon-left" />
              <input 
                type="email" 
                id="email" 
                className="form-input with-icon-left"
                placeholder="student@example.com" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required 
              />
            </div>
          </div>

          {/* Password Input */}
          <div className="form-group">
            <div className="form-label-row">
              <label className="form-label" htmlFor="password">Password</label>
              <Link to="/forgot-password" className="auth-link-sm">Forgot password?</Link>
            </div>
            <div className="auth-input-wrapper">
              <Lock size={18} className="input-icon-left" />
              <input 
                type={showPassword ? 'text' : 'password'} 
                id="password" 
                className="form-input with-icon-left with-icon-right"
                placeholder="••••••••" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required 
              />
              <button 
                type="button" 
                className="input-icon-right-btn"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <button type="submit" className="btn btn-primary auth-submit-btn" disabled={loading}>
            {loading ? (
              <>
                <Loader2 size={18} className="spinner-icon" />
                <span>Verifying Credentials...</span>
              </>
            ) : (
              <span>Sign In</span>
            )}
          </button>
        </form>

        <div className="auth-card-footer">
          <p>Don't have an account? <Link to="/register" className="auth-link">Create one here</Link></p>
        </div>
      </div>

      {toast && (
        <Toast 
          message={toast.message} 
          type={toast.type} 
          onClose={() => setToast(null)} 
        />
      )}
    </div>
  );
};

export default Login;
