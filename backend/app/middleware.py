import jwt
from functools import wraps
from flask import request, jsonify
from app.models import User
from app.config import Config

def require_auth(allowed_roles=None):
    """
    Decorator to protect API routes with JWT.
    Optionally checks if the user has a permitted role.
    """
    def decorator(f):
        @wraps(f)
        def decorated(*args, **kwargs):
            auth_header = request.headers.get('Authorization')
            if not auth_header or not auth_header.startswith('Bearer '):
                return jsonify({"error": "Unauthorized. Missing or invalid Authorization header"}), 401
            
            token = auth_header.split(' ')[1]
            try:
                # Decode the JWT token
                payload = jwt.decode(token, Config.JWT_SECRET_KEY, algorithms=['HS256'])
                user_id = payload.get('sub')
                if not user_id:
                    return jsonify({"error": "Unauthorized. Invalid token payload"}), 401
                
                # Fetch user
                user = User.query.get(user_id)
                if not user:
                    return jsonify({"error": "Unauthorized. User not found"}), 401
                
                # Check roles if necessary
                if allowed_roles and user.role not in allowed_roles:
                    return jsonify({"error": "Forbidden. Insufficient permissions"}), 403
                
                # Attach user to request
                request.current_user = user
                
            except jwt.ExpiredSignatureError:
                return jsonify({"error": "Unauthorized. Token has expired"}), 401
            except jwt.InvalidTokenError:
                return jsonify({"error": "Unauthorized. Invalid token signature or format"}), 401
            except Exception as e:
                return jsonify({"error": f"Unauthorized. Authentication error: {str(e)}"}), 401
                
            return f(*args, **kwargs)
        return decorated
    return decorator
