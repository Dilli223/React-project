from flask import Blueprint, jsonify, request
from app.models import db, Student, Enrollment, Course, Faculty
from app.middleware import require_auth

courses_bp = Blueprint('courses', __name__)

# 1. GET: Fetch Enrolled Courses
@courses_bp.route('', methods=['GET'])
@require_auth(allowed_roles=['student'])
def get_enrolled_courses():
    try:
        student = request.current_user.student_profile
        enrollments = Enrollment.query.filter_by(student_id=student.id).all()
        
        result = []
        for e in enrollments:
            course_data = e.course.to_dict()
            course_data['progress_percentage'] = e.progress_percentage
            course_data['grade'] = e.grade
            result.append(course_data)
            
        return jsonify(result), 200
    except Exception as e:
        return jsonify({"error": f"Failed to retrieve enrolled courses: {str(e)}"}), 500

# 2. GET: Course Details and Materials
@courses_bp.route('/<int:course_id>', methods=['GET'])
@require_auth(allowed_roles=['student'])
def get_course_details(course_id):
    try:
        student = request.current_user.student_profile
        
        # Verify enrollment
        enrollment = Enrollment.query.filter_by(student_id=student.id, course_id=course_id).first()
        if not enrollment:
            return jsonify({"error": "Course not found or student is not enrolled"}), 404
            
        course = enrollment.course
        faculty = course.faculty
        
        # Mock Course Materials
        materials = [
            {
                "id": 1,
                "title": "Syllabus and Course Guideline",
                "type": "pdf",
                "url": "#",
                "uploaded_at": "2026-06-01"
            },
            {
                "id": 2,
                "title": "Lecture Slide 1: Introduction",
                "type": "slides",
                "url": "#",
                "uploaded_at": "2026-06-03"
            },
            {
                "id": 3,
                "title": "Lab Sheet 1: Basic Setup and Commands",
                "type": "docx",
                "url": "#",
                "uploaded_at": "2026-06-10"
            },
            {
                "id": 4,
                "title": "Reference Book Chapter 2 & 3",
                "type": "pdf",
                "url": "#",
                "uploaded_at": "2026-06-15"
            }
        ]
        
        return jsonify({
            "course": course.to_dict(),
            "enrollment_info": {
                "progress_percentage": enrollment.progress_percentage,
                "grade": enrollment.grade,
                "enrolled_at": enrollment.enrolled_at.isoformat() if enrollment.enrolled_at else None
            },
            "faculty": faculty.to_dict() if faculty else None,
            "materials": materials
        }), 200
        
    except Exception as e:
        return jsonify({"error": f"Failed to retrieve course details: {str(e)}"}), 500
