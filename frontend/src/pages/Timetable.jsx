import React, { useState, useEffect } from 'react';
import { Calendar, MapPin, Clock, ToggleLeft, ToggleRight, List, Grid } from 'lucide-react';
import axios from 'axios';
import Card from '../components/Card';
import LoadingSkeleton from '../components/LoadingSkeleton';
import './Timetable.css';

const Timetable = () => {
  const [timetable, setTimetable] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'

  const fetchTimetable = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/academics/timetable');
      setTimetable(res.data);
    } catch (err) {
      console.error('Failed to load timetable:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTimetable();
  }, []);

  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
  
  // Standard time slots for our university
  const timeSlots = [
    { start: "09:00", end: "10:30" },
    { start: "11:00", end: "12:30" },
    { start: "14:00", end: "15:30" }
  ];

  // Helper to find a class at a specific day/time
  const getClassSlot = (day, start) => {
    return timetable.find(slot => slot.day_of_week === day && slot.start_time === start);
  };

  if (loading) {
    return (
      <div className="timetable-container anim-fade">
        <LoadingSkeleton height="400px" />
      </div>
    );
  }

  return (
    <div className="timetable-container anim-fade">
      {/* 1. Header View Toggles */}
      <div className="timetable-actions-row">
        <div className="view-toggle-buttons glass-panel">
          <button 
            className={`toggle-btn ${viewMode === 'grid' ? 'active' : ''}`}
            onClick={() => setViewMode('grid')}
          >
            <Grid size={16} />
            <span>Weekly Grid</span>
          </button>
          <button 
            className={`toggle-btn ${viewMode === 'list' ? 'active' : ''}`}
            onClick={() => setViewMode('list')}
          >
            <List size={16} />
            <span>Daily Schedule</span>
          </button>
        </div>
      </div>

      {/* 2. Main content depends on viewMode */}
      {viewMode === 'grid' ? (
        <Card title="Weekly Timetable Matrix" subtitle="View your class layouts for the week">
          <div className="table-responsive-wrapper">
            <table className="timetable-grid-table">
              <thead>
                <tr>
                  <th>Time Slot</th>
                  {days.map(d => <th key={d}>{d}</th>)}
                </tr>
              </thead>
              <tbody>
                {timeSlots.map((slot) => (
                  <tr key={slot.start}>
                    <td className="time-slot-label">
                      <Clock size={14} />
                      <span>{slot.start} - {slot.end}</span>
                    </td>
                    {days.map((day) => {
                      const classItem = getClassSlot(day, slot.start);
                      return (
                        <td key={`${day}-${slot.start}`} className="grid-cell-container">
                          {classItem ? (
                            <div className="grid-class-box">
                              <span className="grid-class-code">{classItem.course_code}</span>
                              <h5 className="grid-class-name">{classItem.course_name}</h5>
                              <div className="grid-class-room">
                                <MapPin size={12} />
                                <span>{classItem.room_number}</span>
                              </div>
                            </div>
                          ) : (
                            <div className="grid-empty-slot">Free</div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        <div className="timetable-list-days">
          {days.map((day) => {
            const dayClasses = timetable.filter(slot => slot.day_of_week === day)
              .sort((a, b) => a.start_time.localeCompare(b.start_time));
              
            return (
              <Card key={day} title={day} subtitle={`Schedules for ${day}`}>
                {dayClasses.length === 0 ? (
                  <p className="no-classes-day-txt">No classes scheduled. Enjoy your day off!</p>
                ) : (
                  <div className="day-schedule-list">
                    {dayClasses.map((item) => (
                      <div key={item.id} className="day-schedule-item">
                        <div className="schedule-time">
                          <Clock size={16} />
                          <span>{item.start_time} - {item.end_time}</span>
                        </div>
                        <div className="schedule-subject">
                          <h4>{item.course_name}</h4>
                          <span className="subject-code-tag">{item.course_code}</span>
                        </div>
                        <div className="schedule-room">
                          <MapPin size={14} />
                          <span>{item.room_number}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Timetable;
