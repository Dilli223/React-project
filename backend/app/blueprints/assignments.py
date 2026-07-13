import os
from flask import Blueprint, jsonify, request
from datetime import datetime
from werkzeug.utils import secure_filename
from app.models import db, Student, Enrollment, Assignment, Submission, Notification
from app.config import Config
from app.middleware import require_auth

assignments_bp = Blueprint('assignments', __name__)

# 1. GET: Fetch Student Assignments
@assignments_bp.route('', methods=['GET'])
@require_auth(allowed_roles=['student'])
def get_assignments():
    try:
        student = request.current_user.student_profile
        enrollments = Enrollment.query.filter_by(student_id=student.id).all()
        course_ids = [e.course_id for e in enrollments]
        
        if not course_ids:
            return jsonify([]), 200
            
        assignments = Assignment.query.filter(Assignment.course_id.in_(course_ids)).all()
        submissions = Submission.query.filter_by(student_id=student.id).all()
        
        # Build map of assignment_id -> submission
        sub_map = {s.assignment_id: s for s in submissions}
        
        result = []
        now = datetime.utcnow()
        for a in assignments:
            sub = sub_map.get(a.id)
            is_submitted = sub is not None
            
            # Check if overdue
            is_overdue = not is_submitted and a.due_date < now
            
            # Check if due soon (within 24 hours)
            due_soon = not is_submitted and (a.due_date - now).total_seconds() < 86400 and a.due_date > now
            
            assignment_data = a.to_dict()
            assignment_data['submission'] = sub.to_dict() if is_submitted else None
            assignment_data['status'] = sub.status if is_submitted else ('Overdue' if is_overdue else 'Pending')
            assignment_data['due_soon'] = due_soon
            
            result.append(assignment_data)
            
        # Sort by due date (closest deadline first)
        result.sort(key=lambda x: x['due_date'])
        
        return jsonify(result), 200
        
    except Exception as e:
        return jsonify({"error": f"Failed to retrieve assignments: {str(e)}"}), 500

# 2. POST: Submit Assignment
@assignments_bp.route('/<int:assignment_id>/submit', methods=['POST'])
@require_auth(allowed_roles=['student'])
def submit_assignment(assignment_id):
    try:
        student = request.current_user.student_profile
        assignment = Assignment.query.get_or_404(assignment_id)
        
        # Verify enrollment
        enrollment = Enrollment.query.filter_by(student_id=student.id, course_id=assignment.course_id).first()
        if not enrollment:
            return jsonify({"error": "Unauthorized. You are not enrolled in this course"}), 403
            
        # Check if already submitted
        existing_sub = Submission.query.filter_by(student_id=student.id, assignment_id=assignment_id).first()
        if existing_sub:
            return jsonify({"error": "Assignment has already been submitted"}), 400
            
        # Check for uploaded file, fallback to text/link
        file_url = None
        if 'file' in request.files:
            file = request.files['file']
            if file and file.filename != '':
                upload_dir = os.path.join(Config.UPLOAD_FOLDER, 'submissions')
                os.makedirs(upload_dir, exist_ok=True)
                
                file_ext = file.filename.rsplit('.', 1)[1].lower()
                filename = f"sub_{assignment_id}_stud_{student.id}.{file_ext}"
                filepath = os.path.join(upload_dir, filename)
                file.save(filepath)
                file_url = f"/uploads/submissions/{filename}"
        else:
            data = request.get_json() or {}
            file_url = data.get('submission_text') or data.get('file_url')
            
        if not file_url:
            return jsonify({"error": "No submission content provided (file upload or link/text expected)"}), 400
            
        # Check if late submission
        now = datetime.utcnow()
        status = 'Late' if now > assignment.due_date else 'Submitted'
        
        new_sub = Submission(
            assignment_id=assignment_id,
            student_id=student.id,
            submitted_at=now,
            file_url=file_url,
            status=status
        )
        db.session.add(new_sub)
        
        # Add notification
        notif = Notification(
            user_id=request.current_user.id,
            title="Assignment Submitted",
            message=f"Your submission for '{assignment.title}' was received successfully.",
            category="Assignment",
            is_read=False
        )
        db.session.add(notif)
        
        db.session.commit()
        return jsonify(new_sub.to_dict()), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": f"Failed to submit assignment: {str(e)}"}), 500
