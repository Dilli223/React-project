import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  FileText, 
  Download, 
  User, 
  Mail, 
  Phone, 
  ShieldAlert, 
  Video,
  ExternalLink,
  BookOpen
} from 'lucide-react';
import axios from 'axios';
import Card from '../components/Card';
import ProgressBar from '../components/ProgressBar';
import LoadingSkeleton from '../components/LoadingSkeleton';
import './CourseDetails.css';

const CourseDetails = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const fetchCourseDetails = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`/api/courses/${courseId}`);
      setData(res.data);
    } catch (err) {
      console.error('Failed to load course details:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourseDetails();
  }, [courseId]);

  if (loading) {
    return (
      <div className="details-layout-grid anim-fade">
        <div style={{ gridColumn: 'span 2' }}>
          <LoadingSkeleton height="350px" />
        </div>
        <LoadingSkeleton height="350px" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="empty-state anim-fade">
        <ShieldAlert size={48} className="empty-state-icon" />
        <p>Could not retrieve details for this course. Access may be unauthorized.</p>
        <button className="btn btn-primary" onClick={() => navigate('/courses')}>
          <ArrowLeft size={16} /> Back to Courses
        </button>
      </div>
    );
  }

  const { course, enrollment_info, faculty, materials } = data;

  const handleDownload = (fileName) => {
    alert(`Starting simulated secure download for file: "${fileName}"`);
  };

  const getMaterialIcon = (type) => {
    switch (type) {
      case 'pdf':
        return <FileText className="mat-icon pdf" size={24} />;
      case 'slides':
        return <Video className="mat-icon slides" size={24} />;
      default:
        return <BookOpen className="mat-icon docs" size={24} />;
    }
  };

  return (
    <div className="details-container anim-fade">
      {/* Back navigation Row */}
      <div className="back-nav-bar">
        <button className="btn btn-secondary back-btn" onClick={() => navigate('/courses')}>
          <ArrowLeft size={16} />
          <span>Back to Enrolled Courses</span>
        </button>
      </div>

      <div className="details-layout-grid">
        {/* Left Column: Syllabus + Materials */}
        <div className="details-main-column">
          {/* 1. Description */}
          <Card title="Course Information" subtitle={course.course_code}>
            <div className="course-desc-box">
              <h4 className="desc-title">Course Description</h4>
              <p className="desc-text">{course.description || 'No detailed syllabus description supplied.'}</p>
            </div>
            
            <div className="course-syllabus-breakdown">
              <h4 className="desc-title">Key Academic Syllabus Topics</h4>
              <ul className="syllabus-list">
                <li>Unit I: Fundamentals, historical context and introductory concepts.</li>
                <li>Unit II: Core mathematical paradigms, logical reasoning, and algorithmic flows.</li>
                <li>Unit III: Real-world structural design frameworks, optimizations, and scaling.</li>
                <li>Unit IV: System deployments, operations maintenance, and future trends.</li>
              </ul>
            </div>
          </Card>

          {/* 2. Materials List */}
          <Card title="Course Materials" subtitle="Syllabus references and lecture slides">
            {materials?.length === 0 ? (
              <p className="empty-materials-txt">No materials uploaded yet.</p>
            ) : (
              <div className="materials-list">
                {materials?.map((m) => (
                  <div key={m.id} className="material-item">
                    {getMaterialIcon(m.type)}
                    <div className="material-info">
                      <h4>{m.title}</h4>
                      <p>Uploaded: {m.uploaded_at} | File type: {m.type.toUpperCase()}</p>
                    </div>
                    <button 
                      className="btn btn-secondary mat-download-btn"
                      onClick={() => handleDownload(m.title)}
                      title="Download Resource"
                    >
                      <Download size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Right Column: Faculty details */}
        <div className="details-side-column">
          {/* 1. Progress Stats Widget */}
          <Card title="Enrollment Progress" subtitle="Academic progression tracker">
            <div className="side-progress-details">
              <div className="progress-bar-block">
                <div className="progress-bar-headers">
                  <span>Current Progress</span>
                  <span>{enrollment_info?.progress_percentage}%</span>
                </div>
                <ProgressBar value={enrollment_info?.progress_percentage || 0} color="primary" showLabel={false} />
              </div>
              
              <div className="progress-details-rows">
                <div className="details-row">
                  <span className="row-lbl">Enrolled Date</span>
                  <span className="row-val">{new Date(enrollment_info?.enrolled_at).toLocaleDateString()}</span>
                </div>
                <div className="details-row">
                  <span className="row-lbl">Final Evaluated Grade</span>
                  <span className="row-val font-highlight">{enrollment_info?.grade || 'In Progress'}</span>
                </div>
              </div>
            </div>
          </Card>

          {/* 2. Faculty Contact Card */}
          <Card title="Course Faculty" subtitle="Primary Instructor details">
            {faculty ? (
              <div className="instructor-card-content">
                <div className="instructor-avatar-row">
                  <div className="instructor-avatar">
                    <User size={32} />
                  </div>
                  <div className="instructor-headings">
                    <h4>Prof. {faculty.first_name} {faculty.last_name}</h4>
                    <p>{faculty.designation}</p>
                    <p className="inst-dept-txt">{faculty.department}</p>
                  </div>
                </div>

                <div className="instructor-contact-list">
                  <div className="contact-item">
                    <Mail size={16} />
                    <span>{faculty.user_email || 'einstein@university.edu'}</span>
                  </div>
                  {faculty.phone && (
                    <div className="contact-item">
                      <Phone size={16} />
                      <span>{faculty.phone}</span>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <p className="no-faculty-txt">No faculty allocated to this course.</p>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};

export default CourseDetails;
