import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { GraduationCap, Mail, ArrowLeft, Loader2, Key } from 'lucide-react';
import axios from 'axios';
import Toast from '../components/Toast';
import './Auth.css';

const ForgotPassword = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [resetToken, setResetToken] = useState(null);
  const [toast, setToast] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      setToast({ message: 'Email address is required.', type: 'warning' });
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post('/api/auth/forgot-password', { email });
      setLoading(false);
      
      // Token is returned directly in json for simulation/convenience
      if (res.data.token) {
        setResetToken(res.data.token);
        setToast({ message: 'Reset token generated successfully!', type: 'success' });
      } else {
        setToast({ message: res.data.message, type: 'info' });
      }
    } catch (err) {
      setLoading(false);
      setToast({ 
        message: err.response?.data?.error || 'Failed to request reset token.', 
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
          <h2 className="auth-subtitle">Forgot Password</h2>
          <p className="auth-lead">Enter your email to receive a password reset token</p>
        </div>

        {!resetToken ? (
          <form className="auth-form" onSubmit={handleSubmit}>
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

            <button type="submit" className="btn btn-primary auth-submit-btn" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 size={18} className="spinner-icon" />
                  <span>Requesting Token...</span>
                </>
              ) : (
                <span>Request Reset Token</span>
              )}
            </button>
          </form>
        ) : (
          <div className="simulation-success-panel" style={{ display: 'flex', flexDirection: 'column', gap: '20px', textAlign: 'center' }}>
            <div className="token-display-box" style={{ 
              background: 'var(--primary-glow)', 
              border: '1px dashed var(--primary)',
              padding: '16px',
              borderRadius: 'var(--radius-sm)',
              fontFamily: 'monospace',
              fontSize: '1.1rem',
              color: 'var(--primary)',
              fontWeight: 700,
              wordBreak: 'break-all'
            }}>
              {resetToken}
            </div>
            
            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
              <p><strong>[DEVELOPMENT MODE SIMULATION]</strong></p>
              <p>In a live production setting, this security token would be mailed to you. For local testing, copy the key above and proceed to the reset screen.</p>
            </div>

            <button 
              type="button" 
              className="btn btn-primary"
              onClick={() => navigate(`/reset-password?token=${resetToken}`)}
            >
              <Key size={18} />
              <span>Reset Password Now</span>
            </button>
          </div>
        )}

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

export default ForgotPassword;
