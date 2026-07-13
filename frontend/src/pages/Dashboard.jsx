import React, { useState, useEffect } from 'react';
import { 
  Award, 
  CheckSquare, 
  FileText, 
  Calendar, 
  ArrowRight,
  AlertCircle,
  Clock,
  MapPin,
  ChevronRight
} from 'lucide-react';
import axios from 'axios';
import Card from '../components/Card';
import ProgressBar from '../components/ProgressBar';
import LoadingSkeleton from '../components/LoadingSkeleton';
import { Link } from 'react-router-dom';
import './Dashboard.css';

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/dashboard/summary');
      setData(res.data);
    } catch (err) {
      console.error('Failed to load dashboard metrics:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="dashboard-grid anim-fade">
        <div style={{ gridColumn: 'span 3' }}>
          <LoadingSkeleton height="160px" />
        </div>
        <LoadingSkeleton height="140px" />
        <LoadingSkeleton height="140px" />
        <LoadingSkeleton height="140px" />
        <div style={{ gridColumn: 'span 2' }}>
          <LoadingSkeleton height="300px" />
        </div>
        <LoadingSkeleton height="300px" />
      </div>
    );
  }

  const { student_name, department, current_semester, academic_year, metrics, today_classes, upcoming_deadline, recent_notifications } = data || {};

  return (
    <div className="dashboard-grid anim-fade">
      {/* 1. Welcome Greeting Card */}
      <div className="welcome-banner glass-panel" style={{ gridColumn: 'span 3' }}>
        <div className="welcome-banner-content">
          <h2>Welcome Back, {student_name}!</h2>
          <p>Here's a look at your academic status for Semester {current_semester} ({academic_year}).</p>
          <div className="welcome-tags">
            <span className="welcome-tag">{department}</span>
            <span className="welcome-tag">Semester {current_semester}</span>
          </div>
        </div>
        <div className="welcome-banner-progress">
          <p className="progress-title">Semester Progress</p>
          <ProgressBar value={metrics?.semester_progress || 0} color="success" />
        </div>
      </div>

      {/* 2. Key Metrics Cards */}
      <Card title="GPA" subtitle="Current Semester" className="metric-card">
        <div className="metric-content">
          <Award className="metric-icon primary-color" size={28} />
          <span className="metric-value">{metrics?.gpa?.toFixed(2)}</span>
        </div>
      </Card>

      <Card title="CGPA" subtitle="Cumulative GPA" className="metric-card">
        <div className="metric-content">
          <Award className="metric-icon secondary-color" size={28} />
          <span className="metric-value">{metrics?.cgpa?.toFixed(2)}</span>
        </div>
      </Card>

      <Card title="Attendance" subtitle="Overall Percentage" className="metric-card">
        <div className="metric-content">
          <CheckSquare className="metric-icon success-color" size={28} />
          <span className="metric-value">{metrics?.attendance_percentage}%</span>
        </div>
      </Card>

      {/* 3. Today's Classes */}
      <div style={{ gridColumn: 'span 2' }}>
        <Card 
          title="Today's Classes" 
          subtitle="Your schedule for today"
          headerActions={<Link to="/timetable" className="card-link">Full View <ArrowRight size={16} /></Link>}
        >
          {today_classes?.length === 0 ? (
            <div className="empty-state">
              <Calendar size={36} className="empty-state-icon" />
              <p>No classes scheduled for today. Take some rest!</p>
            </div>
          ) : (
            <div className="class-schedule-list">
              {today_classes?.map((slot, index) => (
                <div key={slot.id} className="class-schedule-item">
                  <div className="class-time-block">
                    <Clock size={16} />
                    <span>{slot.start_time} - {slot.end_time}</span>
                  </div>
                  <div className="class-details">
                    <h4>{slot.course_name}</h4>
                    <p className="course-code-txt">{slot.course_code}</p>
                    <div className="class-room">
                      <MapPin size={14} />
                      <span>{slot.room_number}</span>
                    </div>
                  </div>
                  <ChevronRight size={18} className="arrow-details" />
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* 4. Sidebar Panels (Deadlines + Notifications) */}
      <div className="sidebar-widgets-panel">
        {/* Upcoming Deadlines Widget */}
        <Card title="Next Deadline" subtitle="Assignments pending submission">
          {upcoming_deadline ? (
            <div className="deadline-widget-content">
              <div className="deadline-alert-banner">
                <AlertCircle size={18} />
                <span>Due in {Math.round((new Date(upcoming_deadline.due_date) - new Date()) / 3600000)} hours!</span>
              </div>
              <h4 className="deadline-title">{upcoming_deadline.title}</h4>
              <p className="deadline-course">{upcoming_deadline.course_name}</p>
              <div className="deadline-date-info">
                <Clock size={14} />
                <span>Deadline: {new Date(upcoming_deadline.due_date).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}</span>
              </div>
              <Link to="/assignments" className="btn btn-primary deadline-submit-btn">Submit Assignment</Link>
            </div>
          ) : (
            <div className="empty-state sm">
              <FileText size={24} className="empty-state-icon" />
              <p>All assignments submitted!</p>
            </div>
          )}
        </Card>

        {/* Quick Unread Notifications Widget */}
        <Card title="Latest Announcements">
          {recent_notifications?.length === 0 ? (
            <p className="no-notif-txt">No new notifications</p>
          ) : (
            <div className="dash-notifications-list">
              {recent_notifications?.slice(0, 3).map((notif) => (
                <div key={notif.id} className="dash-notification-item">
                  <p className="dash-notification-title">{notif.title}</p>
                  <p className="dash-notification-message">{notif.message}</p>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
