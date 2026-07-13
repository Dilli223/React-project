import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

// Layout & Shell components
import Layout from './components/Layout';

// Public pages
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';

// Protected pages
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import Courses from './pages/Courses';
import CourseDetails from './pages/CourseDetails';
import Assignments from './pages/Assignments';
import Timetable from './pages/Timetable';
import Attendance from './pages/Attendance';
import Results from './pages/Results';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        background: 'var(--bg-primary)',
        color: 'var(--text-primary)',
        fontSize: '1.1rem',
        fontWeight: '600',
        fontFamily: 'var(--font-heading)'
      }}>
        Loading Student Dashboard Pro...
      </div>
    );
  }

  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

function App() {
  return (
    <Routes>
      {/* Public Pages */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      {/* Protected Pages under Layout Frame */}
      <Route 
        path="/*" 
        element={
          <ProtectedRoute>
            <Routes>
              <Route element={<Layout />}>
                <Route path="/" element={<Dashboard />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/courses" element={<Courses />} />
                <Route path="/courses/:courseId" element={<CourseDetails />} />
                <Route path="/assignments" element={<Assignments />} />
                <Route path="/timetable" element={<Timetable />} />
                <Route path="/attendance" element={<Attendance />} />
                <Route path="/results" element={<Results />} />
                
                {/* Redirect any unmatched path to dashboard home */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Route>
            </Routes>
          </ProtectedRoute>
        } 
      />
    </Routes>
  );
}

export default App;
