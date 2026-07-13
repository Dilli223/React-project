import os
from app import create_app, db
from app.seeder import seed_database

app = create_app()

# Auto create database schema and seed tables on start
with app.app_context():
    try:
        print("Initializing database schema...")
        db.create_all()
        print("Database schema loaded successfully.")
        
        # Seed mock values
        seed_database()
        
    except Exception as e:
        print("\n" + "!" * 70)
        print("DATABASE INIT ERROR: Could not create tables or seed values.")
        print(f"Details: {e}")
        print("!" * 70 + "\n")

if __name__ == '__main__':
    # Retrieve port and debug mode
    flask_port = int(os.getenv("FLASK_PORT", 5000))
    flask_debug = os.getenv("FLASK_DEBUG", "True").lower() == "true"
    
    print(f"Starting Student Dashboard Pro backend on port {flask_port}...")
    app.run(host='0.0.0.0', port=flask_port, debug=flask_debug)
