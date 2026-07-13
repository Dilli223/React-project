import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Calendar, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  Paperclip, 
  Loader2,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import axios from 'axios';
import Card from '../components/Card';
import Toast from '../components/Toast';
import LoadingSkeleton from '../components/LoadingSkeleton';
import './Assignments.css';

const Assignments = () => {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [expandedId, setExpandedId] = useState(null);
  
  // Submission form states
  const [submitTexts, setSubmitTexts] = useState({}); // map of assignmentId -> text
  const [submittingIds, setSubmittingIds] = useState({}); // map of assignmentId -> bool
  
  const [toast, setToast] = useState(null);

  const fetchAssignments = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/assignments');
      setAssignments(res.data);
    } catch (err) {
      console.error('Failed to load assignments:', err);
      setToast({ message: 'Failed to retrieve assignments.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssignments();
  }, []);

  const handleSubmitAssignment = async (e, assignmentId) => {
    e.preventDefault();
    const text = submitTexts[assignmentId] || '';
    if (!text.trim()) {
      setToast({ message: 'Please provide some content for submission.', type: 'warning' });
      return;
    }

    try {
      setSubmittingIds(prev => ({ ...prev, [assignmentId]: true }));
      await axios.post(`/api/assignments/${assignmentId}/submit`, {
        submission_text: text
      });
      
      setToast({ message: 'Assignment submitted successfully!', type: 'success' });
      
      // Clear submission input text
      setSubmitTexts(prev => ({ ...prev, [assignmentId]: '' }));
      
      // Reload assignments list
      await fetchAssignments();
    } catch (err) {
      setToast({ 
        message: err.response?.data?.error || 'Failed to submit assignment.', 
        type: 'error' 
      });
    } finally {
      setSubmittingIds(prev => ({ ...prev, [assignmentId]: false }));
    }
  };

  const handleTextChange = (id, val) => {
    setSubmitTexts(prev => ({ ...prev, [id]: val }));
  };

  const toggleExpand = (id) => {
    setExpandedId(prev => prev === id ? null : id);
  };

  const getFilteredAssignments = () => {
    switch (activeTab) {
      case 'pending':
        return assignments.filter(a => a.status === 'Pending');
      case 'submitted':
        return assignments.filter(a => ['Submitted', 'Graded', 'Late'].includes(a.status));
      case 'overdue':
        return assignments.filter(a => a.status === 'Overdue');
      default:
        return assignments;
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Graded':
        return <span className="status-badge graded">Graded</span>;
      case 'Submitted':
        return <span className="status-badge submitted">Submitted</span>;
      case 'Late':
        return <span className="status-badge late">Late</span>;
      case 'Overdue':
        return <span className="status-badge overdue">Overdue</span>;
      default:
        return <span className="status-badge pending">Pending</span>;
    }
  };

  if (loading && assignments.length === 0) {
    return (
      <div className="assignments-container anim-fade">
        <LoadingSkeleton height="150px" count={3} />
      </div>
    );
  }

  const filtered = getFilteredAssignments();

  return (
    <div className="assignments-container anim-fade">
      {/* 1. Filter tabs */}
      <div className="assignments-filter-tabs glass-panel">
        {['all', 'pending', 'submitted', 'overdue'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`filter-tab-btn ${activeTab === tab ? 'active' : ''}`}
          >
            {tab.toUpperCase()}
          </button>
        ))}
      </div>

      {/* 2. Lists */}
      {filtered.length === 0 ? (
        <div className="empty-state">
          <FileText size={48} className="empty-state-icon" />
          <p>No assignments found matching this filter.</p>
        </div>
      ) : (
        <div className="assignments-list">
          {filtered.map((a) => {
            const isExpanded = expandedId === a.id;
            const subText = submitTexts[a.id] || '';
            const isSubmitting = submittingIds[a.id] || false;
            
            return (
              <div key={a.id} className={`assignment-item-card glass-panel ${a.status}`}>
                {/* Collapsed Header Summary */}
                <div className="assignment-item-header" onClick={() => toggleExpand(a.id)}>
                  <div className="header-meta">
                    {getStatusBadge(a.status)}
                    <span className="course-tag">{a.course_code}</span>
                  </div>
                  <div className="header-title-details">
                    <h3>{a.title}</h3>
                    <p className="due-date-txt">
                      <Clock size={14} />
                      <span>Due: {new Date(a.due_date).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}</span>
                      {a.due_soon && <span className="due-soon-alert">Due soon!</span>}
                    </p>
                  </div>
                  <div className="header-right-actions">
                    <span className="marks-badge">Max Marks: {a.max_marks}</span>
                    {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                  </div>
                </div>

                {/* Expanded Details Body */}
                {isExpanded && (
                  <div className="assignment-item-body anim-slide">
                    <div className="assignment-desc-section">
                      <h4>Description</h4>
                      <p>{a.description || 'No detailed instructions available.'}</p>
                    </div>

                    {/* Graded Details */}
                    {a.status === 'Graded' && a.submission && (
                      <div className="grading-details-box">
                        <div className="grading-scores-row">
                          <CheckCircle className="score-icon" size={18} />
                          <span><strong>Score obtained: </strong>{a.submission.marks_obtained} / {a.max_marks}</span>
                        </div>
                        {a.submission.feedback && (
                          <div className="grading-feedback">
                            <p><strong>Faculty Feedback: </strong></p>
                            <p className="feedback-txt">"{a.submission.feedback}"</p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Pending Submissions Form */}
                    {['Pending', 'Overdue'].includes(a.status) && (
                      <form className="assignment-submission-form" onSubmit={(e) => handleSubmitAssignment(e, a.id)}>
                        <h4 className="submit-form-title">Submit Assignment Solution</h4>
                        <div className="form-group">
                          <textarea 
                            className="form-input submission-textarea"
                            placeholder="Type your submission description or paste a link to your hosted repository/document here..."
                            value={subText}
                            onChange={(e) => handleTextChange(a.id, e.target.value)}
                            required
                          />
                        </div>
                        <button type="submit" className="btn btn-primary submit-btn" disabled={isSubmitting}>
                          {isSubmitting ? (
                            <>
                              <Loader2 size={16} className="spinner-icon" />
                              <span>Submitting solution...</span>
                            </>
                          ) : (
                            <>
                              <Paperclip size={16} />
                              <span>Submit Homework</span>
                            </>
                          )}
                        </button>
                      </form>
                    )}

                    {/* Submitted Status display */}
                    {['Submitted', 'Late'].includes(a.status) && a.submission && (
                      <div className="submission-receipt-box">
                        <p><strong>Submission Receipt: </strong></p>
                        <p className="receipt-text">Submitted on: {new Date(a.submission.submitted_at).toLocaleString()}</p>
                        <p className="receipt-text">Content: {a.submission.file_url}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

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

export default Assignments;
