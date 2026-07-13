import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

const Layout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  // Resolve dynamic title based on location pathname
  const getPageTitle = () => {
    switch (location.pathname) {
      case '/':
        return 'Overview Dashboard';
      case '/courses':
        return 'My Courses';
      case '/assignments':
        return 'Assignments Manager';
      case '/timetable':
        return 'Weekly Schedule';
      case '/attendance':
        return 'Attendance Tracker';
      case '/results':
        return 'Academic Performance';
      case '/profile':
        return 'Student Profile';
      default:
        if (location.pathname.startsWith('/courses/')) {
          return 'Course Syllabus & Resources';
        }
        return 'Student Dashboard Pro';
    }
  };

  return (
    <div className="app-container anim-fade">
      {/* Collapsible Mobile Overlay */}
      {sidebarOpen && (
        <div 
          className="sidebar-overlay" 
          onClick={toggleSidebar}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.4)',
            backdropFilter: 'blur(4px)',
            zIndex: 90
          }}
        />
      )}

      {/* Sidebar Navigation */}
      <Sidebar isOpen={sidebarOpen} toggleSidebar={toggleSidebar} />

      {/* Main Panel Area */}
      <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
        <Navbar toggleSidebar={toggleSidebar} title={getPageTitle()} />
        <main className="main-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
