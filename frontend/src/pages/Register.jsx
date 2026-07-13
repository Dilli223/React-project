import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { GraduationCap, Mail, Lock, User, Hash, School, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Toast from '../components/Toast';
import './Auth.css';

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState('student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  // Profile Fields
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [identifier, setIdentifier] = useState(''); // Enrollment No or Employee ID
  const [department, setDepartment] = useState('');
  const [academicYear, setAcademicYear] = useState('2025-2026');

  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const validateForm = () => {
    if (!email.trim() || !password || !firstName.trim() || !lastName.trim() || !identifier.trim() || !department.trim()) {
      setToast({ message: 'Please fill in all required fields.', type: 'warning' });
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setToast({ message: 'Please enter a valid email address.', type: 'warning' });
      return false;
    }
    if (password.length < 6) {
      setToast({ message: 'Password must be at least 6 characters long.', type: 'warning' });
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    
    // Prepare registration payload matching Flask expectancies
    const payload = {
      email,
      password,
      role,
      first_name: firstName,
      last_name: lastName,
      department
    };

    if (role === 'student') {
      payload.enrollment_number = identifier;
      payload.academic_year = academicYear;
    } else {
      payload.employee_id = identifier;
    }

    const res = await register(payload);
    setLoading(false);

    if (res.success) {
      setToast({ message: 'Account created! Redirecting to login...', type: 'success' });
      setTimeout(() => {
        navigate('/login');
      }, 1500);
    } else {
      setToast({ message: res.error || 'Registration failed.', type: 'error' });
    }
  };

  return (
    <div className="auth-page-container">
      <div className="auth-background-gradients">
        <div className="gradient-sphere sphere-1" />
        <div className="gradient-sphere sphere-2" />
      </div>

      <div className="auth-card-wrapper glass-panel anim-slide" style={{ maxWidth: '600px' }}>
        <div className="auth-card-header">
          <div className="auth-logo">
            <GraduationCap size={44} className="auth-logo-icon" />
            <h1 className="auth-logo-text">DashboardPro</h1>
          </div>
          <h2 className="auth-subtitle">Create your account</h2>
          <p className="auth-lead">Get access to courses, assignments, and schedules</p>
        </div>

        {/* Role Tab Selectors */}
        <div className="auth-role-tabs">
          <button 
            type="button"
            className={`role-tab-btn ${role === 'student' ? 'active' : ''}`}
            onClick={() => { setRole('student'); setIdentifier(''); }}
          >
            Student Sign Up
          </button>
          <button 
            type="button"
            className={`role-tab-btn ${role === 'faculty' ? 'active' : ''}`}
            onClick={() => { setRole('faculty'); setIdentifier(''); }}
          >
            Faculty Sign Up
          </button>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {/* Name Row */}
          <div className="form-row-grid">
            <div className="form-group">
              <label className="form-label">First Name</label>
              <div className="auth-input-wrapper">
                <User size={18} className="input-icon-left" />
                <input 
                  type="text" 
                  className="form-input with-icon-left"
                  placeholder="John" 
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  required 
                />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Last Name</label>
              <div className="auth-input-wrapper">
                <User size={18} className="input-icon-left" />
                <input 
                  type="text" 
                  className="form-input with-icon-left"
                  placeholder="Doe" 
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  required 
                />
              </div>
            </div>
          </div>

          {/* Email */}
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <div className="auth-input-wrapper">
              <Mail size={18} className="input-icon-left" />
              <input 
                type="email" 
                className="form-input with-icon-left"
                placeholder="john.doe@university.com" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required 
              />
            </div>
          </div>

          {/* Password */}
          <div className="form-group">
            <label className="form-label">Password</label>
            <div className="auth-input-wrapper">
              <Lock size={18} className="input-icon-left" />
              <input 
                type="password" 
                className="form-input with-icon-left"
                placeholder="At least 6 characters" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required 
              />
            </div>
          </div>

          {/* Identification & Academic Details */}
          <div className="form-row-grid">
            <div className="form-group">
              <label className="form-label">
                {role === 'student' ? 'Enrollment Number' : 'Employee ID'}
              </label>
              <div className="auth-input-wrapper">
                <Hash size={18} className="input-icon-left" />
                <input 
                  type="text" 
                  className="form-input with-icon-left"
                  placeholder={role === 'student' ? 'STU2026001' : 'FAC2026001'} 
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  required 
                />
              </div>
            </div>
            
            <div className="form-group">
              <label className="form-label">Department</label>
              <div className="auth-input-wrapper">
                <School size={18} className="input-icon-left" />
                <select 
                  className="form-input with-icon-left"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  required
                >
                  <option value="">Select Dept...</option>
                  <option value="Computer Science & Engineering">CSE</option>
                  <option value="Electronics & Communication">ECE</option>
                  <option value="Mechanical Engineering">Mechanical</option>
                  <option value="Electrical Engineering">EEE</option>
                  <option value="Civil Engineering">Civil</option>
                </select>
              </div>
            </div>
          </div>

          {role === 'student' && (
            <div className="form-group">
              <label className="form-label">Academic Year</label>
              <select 
                className="form-input"
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
              >
                <option value="2025-2026">2025-2026</option>
                <option value="2026-2027">2026-2027</option>
                <option value="2027-2028">2027-2028</option>
              </select>
            </div>
          )}

          {/* Submit */}
          <button type="submit" className="btn btn-primary auth-submit-btn" disabled={loading}>
            {loading ? (
              <>
                <Loader2 size={18} className="spinner-icon" />
                <span>Creating Account...</span>
              </>
            ) : (
              <span>Create Account</span>
            )}
          </button>
        </form>

        <div className="auth-card-footer">
          <p>Already have an account? <Link to="/login" className="auth-link">Sign in instead</Link></p>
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

export default Register;
