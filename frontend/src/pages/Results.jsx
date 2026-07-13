import React, { useState, useEffect } from 'react';
import { Award, BookOpen, GraduationCap, ChevronRight } from 'lucide-react';
import axios from 'axios';
import Card from '../components/Card';
import LoadingSkeleton from '../components/LoadingSkeleton';
import './Results.css';

const Results = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchResults = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/academics/results');
      setData(res.data);
    } catch (err) {
      console.error('Failed to load results:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResults();
  }, []);

  const calculateFinalGrade = (components) => {
    if (components.length === 0) return 'In Progress';
    
    // Simulate weighted score calculation
    let totalWeightedScore = 0;
    let totalWeightage = 0;
    
    for (const c of components) {
      const pct = (c.marks_obtained / c.max_marks) * 100;
      totalWeightedScore += pct * (c.weightage / 100);
      totalWeightage += c.weightage;
    }
    
    // If not all components graded, scale it
    const finalPct = totalWeightage > 0 ? (totalWeightedScore / (totalWeightage / 100)) : 0;

    if (finalPct >= 90) return 'A';
    if (finalPct >= 80) return 'B';
    if (finalPct >= 70) return 'C';
    if (finalPct >= 60) return 'D';
    return 'F';
  };

  if (loading) {
    return (
      <div className="results-container anim-fade">
        <LoadingSkeleton height="150px" count={3} />
      </div>
    );
  }

  const { gpa, cgpa, semester_results } = data || {};

  return (
    <div className="results-container anim-fade">
      {/* 1. Header GPA Badges */}
      <div className="results-gpa-summary-banner glass-panel">
        <div className="gpa-summary-card">
          <GraduationCap className="gpa-icon" size={32} />
          <div className="gpa-summary-text">
            <span>SEMESTER GPA</span>
            <h3>{gpa?.toFixed(2)}</h3>
          </div>
        </div>
        <div className="gpa-summary-card">
          <Award className="gpa-icon secondary" size={32} />
          <div className="gpa-summary-text">
            <span>CUMULATIVE CGPA</span>
            <h3>{cgpa?.toFixed(2)}</h3>
          </div>
        </div>
      </div>

      {/* 2. Course Marks Breakdown */}
      <div className="course-results-list">
        {semester_results?.length === 0 ? (
          <div className="empty-state">
            <BookOpen size={48} className="empty-state-icon" />
            <p>No results records available.</p>
          </div>
        ) : (
          semester_results?.map((course) => {
            const finalGrade = calculateFinalGrade(course.components);
            return (
              <Card 
                key={course.course_code}
                title={course.course_name}
                subtitle={`${course.course_code} | Credits: ${course.credits}`}
                headerActions={
                  <span className={`final-grade-badge ${finalGrade.replace(' ', '-').toLowerCase()}`}>
                    Grade: {finalGrade}
                  </span>
                }
              >
                {course.components.length === 0 ? (
                  <p className="no-marks-txt">No assessments evaluated for this course yet.</p>
                ) : (
                  <div className="table-responsive-wrapper">
                    <table className="results-breakdown-table">
                      <thead>
                        <tr>
                          <th>Component</th>
                          <th>Score</th>
                          <th>Percentage</th>
                          <th>Weightage Contribution</th>
                        </tr>
                      </thead>
                      <tbody>
                        {course.components.map((comp) => (
                          <tr key={comp.id}>
                            <td className="comp-name-col">
                              <ChevronRight size={14} />
                              <span>{comp.component}</span>
                            </td>
                            <td className="comp-score-col">
                              <strong>{comp.marks_obtained}</strong> / {comp.max_marks}
                            </td>
                            <td>
                              <span className="comp-pct-val">{comp.percentage}%</span>
                            </td>
                            <td className="comp-weight-col">{comp.weightage}%</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
};

export default Results;
