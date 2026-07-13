import React, { useState, useEffect, useRef } from 'react';
import { 
  User, 
  Phone, 
  MapPin, 
  Calendar, 
  Upload, 
  Plus, 
  X, 
  Loader2,
  Lock,
  Mail,
  GraduationCap
} from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import Card from '../components/Card';
import Toast from '../components/Toast';
import './Profile.css';

const Profile = () => {
  const { user, updateUserProfile } = useAuth();
  const fileInputRef = useRef(null);

  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [profile, setProfile] = useState(null);
  
  // Form States
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [gender, setGender] = useState('Male');
  const [dob, setDob] = useState('');
  
  // Skills States
  const [newSkill, setNewSkill] = useState('');
  
  const [toast, setToast] = useState(null);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/profile');
      setProfile(res.data);
      
      // Load form values
      setPhone(res.data.phone || '');
      setAddress(res.data.address || '');
      setGender(res.data.gender || 'Male');
      setDob(res.data.date_of_birth || '');
    } catch (err) {
      console.error('Failed to load profile details:', err);
      setToast({ message: 'Failed to retrieve profile data.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const res = await axios.put('/api/profile', {
        phone,
        address,
        gender,
        date_of_birth: dob
      });
      setProfile(res.data);
      updateUserProfile(res.data); // sync context
      setToast({ message: 'Profile updated successfully!', type: 'success' });
    } catch (err) {
      setToast({ 
        message: err.response?.data?.error || 'Failed to update profile.', 
        type: 'error' 
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate size (limit to 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setToast({ message: 'File size must be under 5MB.', type: 'warning' });
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    try {
      setUploading(true);
      const res = await axios.post('/api/profile/avatar', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      setProfile(prev => ({ ...prev, profile_pic_url: res.data.profile_pic_url }));
      
      // Sync auth context
      if (user) {
        updateUserProfile({
          ...user.profile,
          profile_pic_url: res.data.profile_pic_url
        });
      }

      setToast({ message: 'Avatar updated successfully!', type: 'success' });
    } catch (err) {
      setToast({ 
        message: err.response?.data?.error || 'Avatar upload failed.', 
        type: 'error' 
      });
    } finally {
      setUploading(false);
    }
  };

  const handleAddSkill = async (e) => {
    e.preventDefault();
    if (!newSkill.trim()) return;

    const skillToAdd = newSkill.trim();
    if (profile.skills.includes(skillToAdd)) {
      setToast({ message: 'Skill already exists.', type: 'warning' });
      return;
    }

    const updatedSkills = [...profile.skills, skillToAdd];
    try {
      const res = await axios.put('/api/profile/skills', { skills: updatedSkills });
      setProfile(res.data);
      updateUserProfile(res.data); // sync context
      setNewSkill('');
      setToast({ message: 'Skill added!', type: 'success' });
    } catch (err) {
      setToast({ message: 'Failed to update skills.', type: 'error' });
    }
  };

  const handleRemoveSkill = async (skillToRemove) => {
    const updatedSkills = profile.skills.filter(s => s !== skillToRemove);
    try {
      const res = await axios.put('/api/profile/skills', { skills: updatedSkills });
      setProfile(res.data);
      updateUserProfile(res.data); // sync context
      setToast({ message: 'Skill removed.', type: 'success' });
    } catch (err) {
      setToast({ message: 'Failed to delete skill.', type: 'error' });
    }
  };

  if (!profile) {
    return (
      <div className="profile-layout-grid anim-fade">
        <LoadingSkeleton height="350px" />
        <LoadingSkeleton height="500px" />
      </div>
    );
  }

  return (
    <div className="profile-layout-grid anim-fade">
      {/* 1. Left Summary Card */}
      <div className="profile-left-column">
        <Card>
          <div className="profile-avatar-section">
            <div className="avatar-preview-box">
              {profile.profile_pic_url ? (
                <img src={profile.profile_pic_url} alt="Profile" className="large-avatar-img" />
              ) : (
                <div className="large-avatar-text">
                  {profile.first_name?.[0]}{profile.last_name?.[0]}
                </div>
              )}
              {uploading && (
                <div className="avatar-loading-overlay">
                  <Loader2 className="spinner-icon" size={24} />
                </div>
              )}
            </div>
            
            <button 
              className="btn btn-secondary avatar-upload-btn"
              onClick={() => fileInputRef.current.click()}
              disabled={uploading}
            >
              <Upload size={16} />
              <span>Change Photo</span>
            </button>
            <input 
              type="file" 
              ref={fileInputRef} 
              style={{ display: 'none' }} 
              accept="image/*"
              onChange={handleAvatarUpload}
            />
          </div>

          <div className="profile-summary-details">
            <h2>{profile.name}</h2>
            <p className="student-dept-tag">{profile.department}</p>
            <div className="student-meta-fields">
              <div className="meta-field-row">
                <HashIcon size={16} />
                <span>{profile.enrollment_number}</span>
              </div>
              <div className="meta-field-row">
                <GraduationCap size={16} />
                <span>Semester {profile.current_semester} ({profile.academic_year})</span>
              </div>
            </div>
          </div>

          <div className="profile-gpa-badge-grid">
            <div className="gpa-summary-box">
              <span className="gpa-label">GPA</span>
              <span className="gpa-val">{profile.gpa.toFixed(2)}</span>
            </div>
            <div className="gpa-summary-box">
              <span className="gpa-label">CGPA</span>
              <span className="gpa-val">{profile.cgpa.toFixed(2)}</span>
            </div>
          </div>
        </Card>

        {/* 2. Skills Tags Card */}
        <Card title="Skills & Tags" subtitle="Add or remove your core technical abilities">
          <form className="add-skill-form" onSubmit={handleAddSkill}>
            <input 
              type="text" 
              className="form-input" 
              placeholder="e.g. React Native, AWS" 
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
            />
            <button type="submit" className="btn btn-primary add-skill-btn">
              <Plus size={16} />
            </button>
          </form>

          <div className="skills-tags-list">
            {profile.skills.length === 0 ? (
              <p className="no-skills-txt">No skills added yet.</p>
            ) : (
              profile.skills.map((skill) => (
                <span key={skill} className="skill-tag">
                  <span>{skill}</span>
                  <button className="remove-skill-tag" onClick={() => handleRemoveSkill(skill)}>
                    <X size={12} />
                  </button>
                </span>
              ))
            )}
          </div>
        </Card>
      </div>

      {/* 3. Right Details Edit Form */}
      <div className="profile-right-column">
        <Card title="Personal Details" subtitle="Edit your personal and contact details">
          <form className="profile-details-form" onSubmit={handleUpdateProfile}>
            {/* Read-Only Academic Section */}
            <div className="readonly-alert-banner">
              <Lock size={16} />
              <span>Academic parameters are managed by university administration.</span>
            </div>

            <div className="form-row-grid">
              <div className="form-group">
                <label className="form-label">First Name</label>
                <input type="text" className="form-input" value={profile.first_name} disabled />
              </div>
              <div className="form-group">
                <label className="form-label">Last Name</label>
                <input type="text" className="form-input" value={profile.last_name} disabled />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Enrollment Number</label>
              <input type="text" className="form-input" value={profile.enrollment_number} disabled />
            </div>

            <div className="form-group">
              <label className="form-label">University Email</label>
              <div className="auth-input-wrapper">
                <Mail size={16} className="input-icon-left" />
                <input type="text" className="form-input with-icon-left" value={user?.email} disabled />
              </div>
            </div>

            {/* Editable Fields */}
            <div className="form-row-grid" style={{ borderTop: '1px solid var(--border-light)', paddingTop: '24px', marginTop: '10px' }}>
              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <div className="auth-input-wrapper">
                  <Phone size={16} className="input-icon-left" />
                  <input 
                    type="tel" 
                    className="form-input with-icon-left"
                    placeholder="+1 (123) 456-7890" 
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Date of Birth</label>
                <div className="auth-input-wrapper">
                  <Calendar size={16} className="input-icon-left" />
                  <input 
                    type="date" 
                    className="form-input with-icon-left"
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Gender</label>
              <select 
                className="form-input"
                value={gender}
                onChange={(e) => setGender(e.target.value)}
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Permanent Address</label>
              <div className="auth-input-wrapper">
                <MapPin size={16} className="input-icon-left" style={{ top: '16px' }} />
                <textarea 
                  className="form-input with-icon-left"
                  style={{ minHeight: '100px', resize: 'vertical', paddingTop: '10px' }}
                  placeholder="Street, City, Postal Code" 
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary profile-save-btn" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 size={16} className="spinner-icon" />
                  <span>Saving Updates...</span>
                </>
              ) : (
                <span>Save Changes</span>
              )}
            </button>
          </form>
        </Card>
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

// Internal Hash Icon replacement because Lucide has distinct naming structures
const HashIcon = ({ size }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round"
  >
    <line x1="4" y1="9" x2="20" y2="9"></line>
    <line x1="4" y1="15" x2="20" y2="15"></line>
    <line x1="10" y1="3" x2="8" y2="21"></line>
    <line x1="16" y1="3" x2="14" y2="21"></line>
  </svg>
);

export default Profile;
