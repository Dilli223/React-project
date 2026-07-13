import os
from flask import Blueprint, jsonify, request, current_app
from werkzeug.utils import secure_filename
from app.models import db, Student, Faculty
from app.config import Config
from app.middleware import require_auth

profile_bp = Blueprint('profile', __name__)

def allowed_file(filename):
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in Config.ALLOWED_EXTENSIONS

# 1. GET: Fetch Profile
@profile_bp.route('', methods=['GET'])
@require_auth()
def get_profile():
    user = request.current_user
    if user.role == 'student':
        if not user.student_profile:
            return jsonify({"error": "Student profile not initialized"}), 404
        return jsonify(user.student_profile.to_dict()), 200
    elif user.role == 'faculty':
        if not user.faculty_profile:
            return jsonify({"error": "Faculty profile not initialized"}), 404
        return jsonify(user.faculty_profile.to_dict()), 200
    else:
        return jsonify({"id": user.id, "email": user.email, "role": user.role}), 200

# 2. PUT: Update Profile
@profile_bp.route('', methods=['PUT'])
@require_auth()
def update_profile():
    try:
        user = request.current_user
        data = request.get_json() or {}
        
        if user.role == 'student':
            student = user.student_profile
            if not student:
                return jsonify({"error": "Student profile not found"}), 404
                
            # Allow updating details
            if 'phone' in data:
                student.phone = data['phone'].strip()
            if 'address' in data:
                student.address = data['address'].strip()
            if 'gender' in data:
                student.gender = data['gender'].strip()
            if 'date_of_birth' in data:
                try:
                    from datetime import datetime
                    student.date_of_birth = datetime.strptime(data['date_of_birth'], '%Y-%m-%d').date()
                except ValueError:
                    return jsonify({"error": "Invalid date format, use YYYY-MM-DD"}), 400
                    
            db.session.commit()
            return jsonify(student.to_dict()), 200
            
        elif user.role == 'faculty':
            faculty = user.faculty_profile
            if not faculty:
                return jsonify({"error": "Faculty profile not found"}), 404
                
            if 'phone' in data:
                faculty.phone = data['phone'].strip()
            if 'designation' in data:
                faculty.designation = data['designation'].strip()
                
            db.session.commit()
            return jsonify(faculty.to_dict()), 200
            
        return jsonify({"message": "Settings updated for admin"}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": f"Failed to update profile: {str(e)}"}), 500

# 3. PUT: Update Student Skills
@profile_bp.route('/skills', methods=['PUT'])
@require_auth(allowed_roles=['student'])
def update_skills():
    try:
        student = request.current_user.student_profile
        data = request.get_json() or {}
        
        if 'skills' not in data or not isinstance(data['skills'], list):
            return jsonify({"error": "Skills must be provided as a list of strings"}), 400
            
        skills_list = [s.strip() for s in data['skills'] if s.strip()]
        student.skills = ",".join(skills_list)
        db.session.commit()
        
        return jsonify(student.to_dict()), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500

# 4. POST: Upload Profile Picture
@profile_bp.route('/avatar', methods=['POST'])
@require_auth()
def upload_avatar():
    try:
        user = request.current_user
        
        # Check if file is part of request
        if 'file' not in request.files:
            return jsonify({"error": "No file part in the request"}), 400
            
        file = request.files['file']
        if file.filename == '':
            return jsonify({"error": "No file selected"}), 400
            
        if file and allowed_file(file.filename):
            # Create upload directory if it does not exist
            upload_dir = Config.UPLOAD_FOLDER
            os.makedirs(upload_dir, exist_ok=True)
            
            # Secure and format filename
            file_ext = file.filename.rsplit('.', 1)[1].lower()
            filename = f"avatar_user_{user.id}.{file_ext}"
            filepath = os.path.join(upload_dir, filename)
            
            # Save file
            file.save(filepath)
            
            # Form static URL path
            pic_url = f"/uploads/{filename}"
            
            # Update correct model
            if user.role == 'student':
                user.student_profile.profile_pic_url = pic_url
            elif user.role == 'faculty':
                user.faculty_profile.profile_pic_url = pic_url
                
            db.session.commit()
            
            return jsonify({
                "message": "Avatar uploaded successfully",
                "profile_pic_url": pic_url
            }), 200
        else:
            return jsonify({"error": "Allowed file types: png, jpg, jpeg, gif"}), 400
            
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": f"Failed to upload photo: {str(e)}"}), 500
