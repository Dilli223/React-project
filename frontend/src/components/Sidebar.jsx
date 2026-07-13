import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  BookOpen, 
  FileText, 
  Calendar, 
  CheckSquare, 
  Award, 
  User, 
  LogOut,
  GraduationCap,
  X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './Sidebar.css';

const Sidebar = ({ isOpen, toggleSidebar }) => {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/', icon: <LayoutDashboard size={20} /> },
    { name: 'Courses', path: '/courses', icon: <BookOpen size={20} /> },
    { name: 'Assignments', path: '/assignments', icon: <FileText size={20} /> },
    { name: 'Timetable', path: '/timetable', icon: <Calendar size={20} /> },
    { name: 'Attendance', path: '/attendance', icon: <CheckSquare size={20} /> },
    { name: 'Results', path: '/results', icon: <Award size={20} /> },
    { name: 'Profile', path: '/profile', icon: <User size={20} /> },
  ];

  return (
    <aside className={`sidebar-container glass-panel ${isOpen ? 'open' : ''}`}>
      <div className="sidebar-header">
        <div className="logo-section">
          <GraduationCap className="logo-icon" size={28} />
          <span className="logo-text">DashboardPro</span>
        </div>
        <button className="sidebar-close" onClick={toggleSidebar}>
          <X size={20} />
        </button>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <NavLink 
            key={item.name} 
            to={item.path}
            onClick={() => { if (window.innerWidth <= 992) toggleSidebar(); }}
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            end={item.path === '/'}
          >
            {item.icon}
            <span className="link-text">{item.name}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="user-summary">
          <div className="avatar-placeholder">
            {user?.profile?.profile_pic_url ? (
              <img src={user.profile.profile_pic_url} alt="Profile" className="user-avatar" />
            ) : (
              <div className="avatar-text">
                {user?.profile?.first_name?.[0]}{user?.profile?.last_name?.[0]}
              </div>
            )}
          </div>
          <div className="user-info">
            <p className="user-name">{user?.profile?.first_name} {user?.profile?.last_name}</p>
            <p className="user-role">{user?.role?.toUpperCase()}</p>
          </div>
        </div>
        <button className="logout-btn" onClick={handleLogout}>
          <LogOut size={20} />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
