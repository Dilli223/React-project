import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, User, Calendar, Award } from 'lucide-react';
import axios from 'axios';
import Card from '../components/Card';
import ProgressBar from '../components/ProgressBar';
import LoadingSkeleton from '../components/LoadingSkeleton';
import './Courses.css';

const Courses = () => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/courses');
      setCourses(res.data);
    } catch (err) {
      console.error('Failed to load courses:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  if (loading) {
    return (
      <div className="courses-grid anim-fade">
        <LoadingSkeleton height="220px" count={3} />
      </div>
    );
  }

  return (
    <div className="courses-container anim-fade">
      {courses.length === 0 ? (
        <div className="empty-state">
          <BookOpen size={48} className="empty-state-icon" />
          <p>You are not enrolled in any courses for the current semester.</p>
        </div>
      ) : (
        <div className="courses-grid">
          {courses.map((c) => (
            <Card 
              key={c.id} 
              title={c.course_name}
              subtitle={c.course_code}
              className="course-list-card"
            >
              <div className="course-card-details">
                {/* 1. Meta Row */}
                <div className="course-meta-grid">
                  <div className="course-meta-item">
                    <Calendar size={15} />
                    <span>Credits: {c.credits}</span>
                  </div>
                  <div className="course-meta-item">
                    <Award size={15} />
                    <span>Grade: {c.grade || 'Pending'}</span>
                  </div>
                </div>

                {/* 2. Faculty */}
                {c.faculty && (
                  <div className="course-faculty-row">
                    <User size={15} />
                    <span>Taught by Prof. {c.faculty.first_name} {c.faculty.last_name}</span>
                  </div>
                )}

                {/* 3. Progress */}
                <div className="course-progress-section">
                  <span className="course-progress-label">Course Progress</span>
                  <ProgressBar value={c.progress_percentage || 0} color="primary" />
                </div>

                {/* 4. Action */}
                <button 
                  className="btn btn-primary course-card-btn"
                  onClick={() => navigate(`/courses/${c.id}`)}
                >
                  View Course Details
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default Courses;
