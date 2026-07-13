import React, { useState, useEffect } from 'react';
import { CheckSquare, Calendar, AlertTriangle, AlertCircle, FileSpreadsheet } from 'lucide-react';
import axios from 'axios';
import Card from '../components/Card';
import ProgressBar from '../components/ProgressBar';
import LoadingSkeleton from '../components/LoadingSkeleton';
import './Attendance.css';

const Attendance = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchAttendance = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/academics/attendance');
      setData(res.data);
    } catch (err) {
      console.error('Failed to load attendance:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendance();
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case 'Present': return 'present-badge';
      case 'Late': return 'late-badge';
      default: return 'absent-badge';
    }
  };

  const getProgressColor = (pct) => {
    if (pct < 75) return 'danger';
    if (pct < 85) return 'warning';
    return 'success';
  };

  if (loading) {
    return (
      <div className="attendance-layout-grid anim-fade">
        <LoadingSkeleton height="350px" />
        <LoadingSkeleton height="350px" />
      </div>
    );
  }

  const { overall_percentage, subject_breakdown, logs } = data || {};

  return (
    <div className="attendance-container anim-fade">
      {/* 1. Global Summary Stats */}
      <div className="attendance-overview-banner glass-panel">
        <div className="overview-text">
          <h2>Overall Attendance: {overall_percentage}%</h2>
          <p>Minimum required attendance: <strong>75%</strong> per course.</p>
        </div>
        <div className="overview-bar">
          <ProgressBar 
            value={overall_percentage || 0} 
            color={getProgressColor(overall_percentage)} 
          />
        </div>
      </div>

      <div className="attendance-layout-grid">
        {/* 2. Left Column: Subject-wise breakdown */}
        <div className="subject-breakdown-column">
          <Card title="Subject-wise Breakdown" subtitle="Detailed attendance percentage per registered course">
            <div className="subject-progress-list">
              {subject_breakdown?.map((sub) => {
                const isCritical = sub.percentage < 75;
                return (
                  <div key={sub.course_id} className="subject-progress-item">
                    <div className="subject-progress-header">
                      <div>
                        <h4>{sub.course_name}</h4>
                        <span className="subject-code-lbl">{sub.course_code}</span>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <span className="progress-fraction-txt">{sub.attended_classes} / {sub.total_classes} classes</span>
                        {isCritical && (
                          <div className="critical-warning-row">
                            <AlertTriangle size={12} />
                            <span>Shortage Warning</span>
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <ProgressBar 
                      value={sub.percentage} 
                      color={getProgressColor(sub.percentage)} 
                    />
                  </div>
                );
              })}
            </div>
          </Card>
        </div>

        {/* 3. Right Column: Historical logs list */}
        <div className="attendance-logs-column">
          <Card title="Recent Logs" subtitle="Chronological ledger of classroom checks">
            {logs?.length === 0 ? (
              <p className="no-logs-txt">No attendance logs available.</p>
            ) : (
              <div className="table-responsive-wrapper">
                <table className="attendance-logs-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Course</th>
                      <th>Status</th>
                      <th>Remarks</th>
                    </tr>
                  </thead>
                  <tbody>
                    {logs?.slice(0, 15).map((log) => (
                      <tr key={log.id}>
                        <td className="log-date-col">
                          <Calendar size={14} />
                          <span>{new Date(log.date).toLocaleDateString()}</span>
                        </td>
                        <td className="log-course-col">
                          <span className="log-course-code">{log.course_code}</span>
                        </td>
                        <td>
                          <span className={`log-status-badge ${getStatusColor(log.status)}`}>
                            {log.status}
                          </span>
                        </td>
                        <td className="log-remarks-col">{log.remarks || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Attendance;
