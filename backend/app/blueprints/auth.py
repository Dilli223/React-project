import jwt
import secrets
from datetime import datetime, timedelta
from flask import Blueprint, jsonify, request
from werkzeug.security import generate_password_hash, check_password_hash
from app.models import db, User, Student, Faculty
from app.config import Config
from app.middleware import require_auth

auth_bp = Blueprint('auth', __name__)

def generate_token(user_id):
    """Generate JWT Access Token for User ID"""
    payload = {
        'sub': user_id,
        'exp': datetime.utcnow() + Config.JWT_ACCESS_TOKEN_EXPIRES,
        'iat': datetime.utcnow()
    }
    return jwt.encode(payload, Config.JWT_SECRET_KEY, algorithm='HS256')

# 1. POST: Register User (Student/Faculty)
@auth_bp.route('/register', methods=['POST'])
def register():
    try:
        data = request.get_json()
        if not data:
            return jsonify({"error": "Missing registration data"}), 400
        
        email = data.get('email', '').strip().lower()
        password = data.get('password')
        role = data.get('role', 'student').strip().lower()
        
        # Validations
        if not email or not password or not role:
            return jsonify({"error": "Email, password and role are required"}), 400
            
        if role not in ['student', 'faculty', 'admin']:
            return jsonify({"error": "Invalid role specified"}), 400
            
        if User.query.filter_by(email=email).first():
            return jsonify({"error": "Email address already registered"}), 409

        # Register depending on role
        if role == 'student':
            first_name = data.get('first_name', '').strip()
            last_name = data.get('last_name', '').strip()
            enrollment_number = data.get('enrollment_number', '').strip()
            department = data.get('department', '').strip()
            academic_year = data.get('academic_year', '').strip()
            
            if not all([first_name, last_name, enrollment_number, department, academic_year]):
                return jsonify({"error": "Missing required student profile fields"}), 400
                
            if Student.query.filter_by(enrollment_number=enrollment_number).first():
                return jsonify({"error": "Enrollment number already registered"}), 409
                
        elif role == 'faculty':
            first_name = data.get('first_name', '').strip()
            last_name = data.get('last_name', '').strip()
            employee_id = data.get('employee_id', '').strip()
            department = data.get('department', '').strip()
            
            if not all([first_name, last_name, employee_id, department]):
                return jsonify({"error": "Missing required faculty profile fields"}), 400
                
            if Faculty.query.filter_by(employee_id=employee_id).first():
                return jsonify({"error": "Employee ID already registered"}), 409

        # Create user
        new_user = User(
            email=email,
            password_hash=generate_password_hash(password),
            role=role
        )
        db.session.add(new_user)
        db.session.flush() # get user.id

        # Create Profile
        if role == 'student':
            profile = Student(
                user_id=new_user.id,
                first_name=first_name,
                last_name=last_name,
                enrollment_number=enrollment_number,
                department=department,
                academic_year=academic_year,
                current_semester=1
            )
            db.session.add(profile)
        elif role == 'faculty':
            profile = Faculty(
                user_id=new_user.id,
                first_name=first_name,
                last_name=last_name,
                employee_id=employee_id,
                department=department
            )
            db.session.add(profile)

        db.session.commit()
        return jsonify({"message": f"Successfully registered new user as {role}"}), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": f"Registration failed: {str(e)}"}), 500

# 2. POST: Login User
@auth_bp.route('/login', methods=['POST'])
def login():
    try:
        data = request.get_json()
        if not data or 'email' not in data or 'password' not in data:
            return jsonify({"error": "Missing email or password"}), 400
            
        email = data.get('email').strip().lower()
        password = data.get('password')
        
        user = User.query.filter_by(email=email).first()
        if not user or not check_password_hash(user.password_hash, password):
            return jsonify({"error": "Invalid email or password"}), 401
            
        # Generate token
        token = generate_token(user.id)
        return jsonify({
            "token": token,
            "user": user.to_dict()
        }), 200
        
    except Exception as e:
        return jsonify({"error": f"Login failed: {str(e)}"}), 500

# 3. GET: Get current logged-in user profile
@auth_bp.route('/me', methods=['GET'])
@require_auth()
def get_me():
    return jsonify(request.current_user.to_dict()), 200

# 4. POST: Logout user (stateless, but client removes token)
@auth_bp.route('/logout', methods=['POST'])
@require_auth()
def logout():
    return jsonify({"message": "Logged out successfully"}), 200

# 5. POST: Forgot Password simulation
@auth_bp.route('/forgot-password', methods=['POST'])
def forgot_password():
    try:
        data = request.get_json()
        if not data or 'email' not in data:
            return jsonify({"error": "Missing email field"}), 400
            
        email = data.get('email').strip().lower()
        user = User.query.filter_by(email=email).first()
        if not user:
            # Avoid leaking user status, return positive but mock message or handle safely
            return jsonify({"message": "If this email exists in our records, a reset token has been generated."}), 200
            
        # Generate a simulation token
        token_str = secrets.token_hex(16)
        user.reset_token = token_str
        user.reset_token_expiry = datetime.utcnow() + timedelta(minutes=15)
        db.session.commit()
        
        # Local console simulation log
        print("\n" + "=" * 60)
        print(f"PASSWORD RESET SIMULATION FOR: {email}")
        print(f"Token: {token_str}")
        print(f"Expiry: 15 minutes")
        print("=" * 60 + "\n")
        
        return jsonify({
            "message": "Password reset token generated.",
            "token": token_str  # Handing back token directly for developer UI ease
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500

# 6. POST: Reset Password
@auth_bp.route('/reset-password', methods=['POST'])
def reset_password():
    try:
        data = request.get_json()
        if not data or not all(k in data for k in ('token', 'new_password')):
            return jsonify({"error": "Missing token or new password"}), 400
            
        token = data.get('token').strip()
        new_password = data.get('new_password')
        
        user = User.query.filter(
            User.reset_token == token,
            User.reset_token_expiry > datetime.utcnow()
        ).first()
        
        if not user:
            return jsonify({"error": "Invalid or expired password reset token"}), 400
            
        user.password_hash = generate_password_hash(new_password)
        user.reset_token = None
        user.reset_token_expiry = None
        db.session.commit()
        
        return jsonify({"message": "Password reset completed successfully. You can now login."}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500
