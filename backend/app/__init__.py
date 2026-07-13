import os
from flask import Flask, send_from_directory
from flask_cors import CORS
from flask_migrate import Migrate
from app.config import Config
from app.models import db

def create_app():
    app = Flask(__name__)
    
    # Load settings
    app.config.from_object(Config)
    
    # Configure absolute database URI
    app.config['SQLALCHEMY_DATABASE_URI'] = Config.get_database_uri()
    
    # Initialize DB & Migrations
    db.init_app(app)
    Migrate(app, db)
    
    # Enable CORS
    CORS(app, resources={r"/api/*": {"origins": "*"}})
    
    # Import Blueprints
    from app.blueprints.auth import auth_bp
    from app.blueprints.profile import profile_bp
    from app.blueprints.dashboard import dashboard_bp
    from app.blueprints.courses import courses_bp
    from app.blueprints.assignments import assignments_bp
    from app.blueprints.academics import academics_bp
    from app.blueprints.notifications import notifications_bp
    
    # Register Blueprints
    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(profile_bp, url_prefix='/api/profile')
    app.register_blueprint(dashboard_bp, url_prefix='/api/dashboard')
    app.register_blueprint(courses_bp, url_prefix='/api/courses')
    app.register_blueprint(assignments_bp, url_prefix='/api/assignments')
    app.register_blueprint(academics_bp, url_prefix='/api/academics')
    app.register_blueprint(notifications_bp, url_prefix='/api/notifications')
    
    # Static Uploads Route
    @app.route('/uploads/<path:filename>')
    def serve_uploaded_file(filename):
        return send_from_directory(app.config['UPLOAD_FOLDER'], filename)
        
    return app
