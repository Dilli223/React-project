import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { GraduationCap, Lock, ArrowLeft, Loader2, Key } from 'lucide-react';
import axios from 'axios';
import Toast from '../components/Toast';
import './Auth.css';

const ResetPassword = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const tokenParam = searchParams.get('token');
    if (tokenParam) {
      setToken(tokenParam);
    }
  }, [searchParams]);

  const validateForm = () => {
    if (!token.trim() || !newPassword || !confirmPassword) {
      setToast({ message: 'All fields are required.', type: 'warning' });
      return false;
    }
    if (newPassword.length < 6) {
      setToast({ message: 'Password must be at least 6 characters long.', type: 'warning' });
      return false;
    }
    if (newPassword !== confirmPassword) {
      setToast({ message: 'Passwords do not match.', type: 'warning' });
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    try {
      const res = await axios.post('/api/auth/reset-password', {
        token: token.trim(),
        new_password: newPassword
      });
      setLoading(false);
      setToast({ message: res.data.message || 'Password reset successful!', type: 'success' });
      setTimeout(() => {
        navigate('/login');
      }, 1500);
    } catch (err) {
      setLoading(false);
      setToast({ 
        message: err.response?.data?.error || 'Password reset failed.', 
        type: 'error' 
      });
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
          <h2 className="auth-subtitle">Reset Password</h2>
          <p className="auth-lead">Enter your recovery token and new credentials</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {/* Recovery Token */}
          <div className="form-group">
            <label className="form-label" htmlFor="token">Recovery Token</label>
            <div className="auth-input-wrapper">
              <Key size={18} className="input-icon-left" />
              <input 
                type="text" 
                id="token" 
                className="form-input with-icon-left"
                placeholder="Paste token here" 
                value={token}
                onChange={(e) => setToken(e.target.value)}
                required 
              />
            </div>
          </div>

          {/* New Password */}
          <div className="form-group">
            <label className="form-label" htmlFor="newPassword">New Password</label>
            <div className="auth-input-wrapper">
              <Lock size={18} className="input-icon-left" />
              <input 
                type="password" 
                id="newPassword" 
                className="form-input with-icon-left"
                placeholder="At least 6 characters" 
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required 
              />
            </div>
          </div>

          {/* Confirm Password */}
          <div className="form-group">
            <label className="form-label" htmlFor="confirmPassword">Confirm Password</label>
            <div className="auth-input-wrapper">
              <Lock size={18} className="input-icon-left" />
              <input 
                type="password" 
                id="confirmPassword" 
                className="form-input with-icon-left"
                placeholder="Confirm new password" 
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required 
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary auth-submit-btn" disabled={loading}>
            {loading ? (
              <>
                <Loader2 size={18} className="spinner-icon" />
                <span>Resetting Password...</span>
              </>
            ) : (
              <span>Reset Password</span>
            )}
          </button>
        </form>

        <div className="auth-card-footer" style={{ borderTop: '1px solid var(--border-light)', paddingTop: '20px' }}>
          <Link to="/login" className="auth-link-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            <ArrowLeft size={16} />
            <span>Back to Login</span>
          </Link>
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

export default ResetPassword;
