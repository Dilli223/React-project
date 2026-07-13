from flask import Blueprint, jsonify, request
from app.models import db, Student, Enrollment, Course, Timetable, Attendance, Result
from app.middleware import require_auth

academics_bp = Blueprint('academics', __name__)

# 1. GET: Weekly Timetable
@academics_bp.route('/timetable', methods=['GET'])
@require_auth(allowed_roles=['student'])
def get_timetable():
    try:
        student = request.current_user.student_profile
        enrollments = Enrollment.query.filter_by(student_id=student.id).all()
        course_ids = [e.course_id for e in enrollments]
        
        if not course_ids:
            return jsonify([]), 200
            
        slots = Timetable.query.filter(Timetable.course_id.in_(course_ids)).all()
        return jsonify([slot.to_dict() for slot in slots]), 200
        
    except Exception as e:
        return jsonify({"error": f"Failed to retrieve timetable: {str(e)}"}), 500

# 2. GET: Attendance Analysis and Log
@academics_bp.route('/attendance', methods=['GET'])
@require_auth(allowed_roles=['student'])
def get_attendance():
    try:
        student = request.current_user.student_profile
        enrollments = Enrollment.query.filter_by(student_id=student.id).all()
        
        # Breakdown by course
        breakdown = []
        logs = Attendance.query.filter_by(student_id=student.id).order_by(Attendance.date.desc()).all()
        
        for e in enrollments:
            course = e.course
            course_logs = [log for log in logs if log.course_id == course.id]
            total_classes = len(course_logs)
            attended = sum(1 for log in course_logs if log.status in ['Present', 'Late'])
            
            percentage = round((attended / total_classes) * 100, 2) if total_classes > 0 else 100.0
            
            breakdown.append({
                "course_id": course.id,
                "course_code": course.course_code,
                "course_name": course.course_name,
                "credits": course.credits,
                "total_classes": total_classes,
                "attended_classes": attended,
                "percentage": percentage
            })
            
        # Global attendance calculations
        total_all_classes = len(logs)
        attended_all = sum(1 for log in logs if log.status in ['Present', 'Late'])
        overall_percentage = round((attended_all / total_all_classes) * 100, 2) if total_all_classes > 0 else 100.0

        return jsonify({
            "overall_percentage": overall_percentage,
            "subject_breakdown": breakdown,
            "logs": [log.to_dict() for log in logs]
        }), 200
        
    except Exception as e:
        return jsonify({"error": f"Failed to retrieve attendance: {str(e)}"}), 500

# 3. GET: Results Breakdown
@academics_bp.route('/results', methods=['GET'])
@require_auth(allowed_roles=['student'])
def get_results():
    try:
        student = request.current_user.student_profile
        results = Result.query.filter_by(student_id=student.id).all()
        enrollments = Enrollment.query.filter_by(student_id=student.id).all()
        
        # Group by course
        grouped_results = {}
        for r in results:
            cc = r.course.course_code
            if cc not in grouped_results:
                grouped_results[cc] = {
                    "course_name": r.course.course_name,
                    "course_code": cc,
                    "credits": r.course.credits,
                    "components": []
                }
            grouped_results[cc]["components"].append(r.to_dict())

        # Include courses with no grades yet
        for e in enrollments:
            cc = e.course.course_code
            if cc not in grouped_results:
                grouped_results[cc] = {
                    "course_name": e.course.course_name,
                    "course_code": cc,
                    "credits": e.course.credits,
                    "components": [] # No marks posted yet
                }

        # Calculate final letter grade from components if available
        # Simulating GPA calculations in client/server
        return jsonify({
            "gpa": student.gpa,
            "cgpa": student.cgpa,
            "semester_results": list(grouped_results.values())
        }), 200
        
    except Exception as e:
        return jsonify({"error": f"Failed to retrieve results: {str(e)}"}), 500
