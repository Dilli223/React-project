import os
from datetime import timedelta
from dotenv import load_dotenv

# Load environment variables from parent folder
load_dotenv(os.path.join(os.path.dirname(os.path.dirname(__file__)), '.env'))

class Config:
    SECRET_KEY = os.getenv('SECRET_KEY', 'dev-session-secret-key-12345')
    JWT_SECRET_KEY = os.getenv('JWT_SECRET_KEY', 'dev-jwt-secret-key-67890')
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(hours=2)
    
    # Upload Configurations
    UPLOAD_FOLDER = os.path.join(os.path.dirname(os.path.dirname(__file__)), os.getenv('UPLOAD_FOLDER', 'uploads'))
    MAX_CONTENT_LENGTH = int(os.getenv('MAX_CONTENT_LENGTH', 16 * 1024 * 1024)) # 16 MB limit
    ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif'}
    
    # DB URI formulation
    DB_USER = os.getenv("DB_USER", "root")
    DB_PASSWORD = os.getenv("DB_PASSWORD", "password")
    DB_HOST = os.getenv("DB_HOST", "localhost")
    DB_PORT = os.getenv("DB_PORT", "3306")
    DB_NAME = os.getenv("DB_NAME", "student_dashboard_pro")
    
    # Select database mode
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    
    @classmethod
    def get_database_uri(cls):
        import pymysql
        # Attempt to see if MySQL is alive, otherwise fallback to SQLite
        try:
            conn = pymysql.connect(
                host=cls.DB_HOST,
                user=cls.DB_USER,
                password=cls.DB_PASSWORD,
                port=int(cls.DB_PORT),
                connect_timeout=2
            )
            with conn.cursor() as cursor:
                cursor.execute(f"CREATE DATABASE IF NOT EXISTS {cls.DB_NAME}")
            conn.commit()
            conn.close()
            print(f"MySQL connected. Using database '{cls.DB_NAME}'.")
            return f"mysql+pymysql://{cls.DB_USER}:{cls.DB_PASSWORD}@{cls.DB_HOST}:{cls.DB_PORT}/{cls.DB_NAME}"
        except Exception as e:
            print("\n" + "!" * 70)
            print("WARNING: Could not connect to MySQL server. Falling back to SQLite.")
            print(f"Reason: {e}")
            print("!" * 70 + "\n")
            # Create instance folder path if SQLite
            db_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'instance')
            os.makedirs(db_dir, exist_ok=True)
            return f"sqlite:///{os.path.join(db_dir, 'student_dashboard_pro.db')}"
