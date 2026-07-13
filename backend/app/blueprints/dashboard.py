from datetime import datetime, date
from flask import Blueprint, jsonify, request
from app.models import db, Student, Enrollment, Timetable, Attendance, Assignment, Submission, Notification
from app.middleware import require_auth

dashboard_bp = Blueprint('dashboard', __name__)

@dashboard_bp.route('/summary', methods=['GET'])
@require_auth(allowed_roles=['student'])
def get_dashboard_summary():
    try:
        student = request.current_user.student_profile
        if not student:
            return jsonify({"error": "Student profile not found"}), 404
            
        # 1. GPA & CGPA
        gpa = student.gpa
        cgpa = student.cgpa
        
        # 2. Get Enrolled Courses list
        enrollments = Enrollment.query.filter_by(student_id=student.id).all()
        enrolled_course_ids = [e.course_id for e in enrollments]
        
        # 3. Attendance Percentage
        attendance_records = Attendance.query.filter_by(student_id=student.id).all()
        total_attendance = len(attendance_records)
        present_count = sum(1 for r in attendance_records if r.status in ['Present', 'Late'])
        attendance_percentage = round((present_count / total_attendance) * 100, 2) if total_attendance > 0 else 100.0
        
        # 4. Pending Assignments count
        # Get all assignments in enrolled courses
        all_assignments = Assignment.query.filter(Assignment.course_id.in_(enrolled_course_ids)).all() if enrolled_course_ids else []
        # Get submissions by student
        submissions = Submission.query.filter_by(student_id=student.id).all()
        submitted_assignment_ids = {s.assignment_id for s in submissions}
        
        now = datetime.utcnow()
        pending_assignments_count = 0
        upcoming_deadline = None
        
        for a in all_assignments:
            if a.id not in submitted_assignment_ids:
                pending_assignments_count += 1
                if a.due_date > now:
                    if upcoming_deadline is None or a.due_date < upcoming_deadline.due_date:
                        upcoming_deadline = a

        # 5. Today's Timetable
        days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
        today_name = days[date.today().weekday()]
        
        timetable_slots = []
        if enrolled_course_ids:
            timetable_slots = Timetable.query.filter(
                Timetable.course_id.in_(enrolled_course_ids),
                Timetable.day_of_week == today_name
            ).order_by(Timetable.start_time).all()

        # 6. Semester Progress (Average enrollment progress)
        avg_progress = 0
        if enrollments:
            avg_progress = sum(e.progress_percentage for e in enrollments) // len(enrollments)
        else:
            avg_progress = 25 # Initial placeholder

        # 7. Recent Notifications
        notifications = Notification.query.filter_by(
            user_id=request.current_user.id, 
            is_read=False
        ).order_by(Notification.created_at.desc()).limit(5).all()

        return jsonify({
            "student_name": f"{student.first_name} {student.last_name}",
            "department": student.department,
            "current_semester": student.current_semester,
            "academic_year": student.academic_year,
            "profile_pic_url": student.profile_pic_url,
            "metrics": {
                "gpa": gpa,
                "cgpa": cgpa,
                "attendance_percentage": attendance_percentage,
                "pending_assignments": pending_assignments_count,
                "courses_enrolled": len(enrollments),
                "semester_progress": avg_progress
            },
            "today_classes": [slot.to_dict() for slot in timetable_slots],
            "upcoming_deadline": upcoming_deadline.to_dict() if upcoming_deadline else None,
            "recent_notifications": [n.to_dict() for n in notifications]
        }), 200

    except Exception as e:
        return jsonify({"error": f"Failed to retrieve dashboard stats: {str(e)}"}), 500
