from datetime import datetime, timedelta
from werkzeug.security import generate_password_hash
from app.models import db, User, Student, Faculty, Course, Enrollment, Timetable, Attendance, Assignment, Submission, Result, Notification

def seed_database():
    """Seeds the database with high-quality mock data for testing."""
    # Check if data already exists
    if User.query.count() > 0:
        print("Database already contains data. Skipping seeder.")
        return

    print("Seeding database with mock records...")
    
    # 1. Create Users
    student_pw = generate_password_hash("password123")
    faculty_pw = generate_password_hash("password123")
    admin_pw = generate_password_hash("admin123")
    
    student_user = User(email="student@example.com", password_hash=student_pw, role="student")
    faculty_user = User(email="professor@example.com", password_hash=faculty_pw, role="faculty")
    admin_user = User(email="admin@example.com", password_hash=admin_pw, role="admin")
    
    db.session.add_all([student_user, faculty_user, admin_user])
    db.session.flush() # Obtain user IDs

    # 2. Create Student & Faculty Profiles
    import datetime as dt
    student_profile = Student(
        user_id=student_user.id,
        first_name="John",
        last_name="Doe",
        enrollment_number="STU2026001",
        phone="+1234567890",
        date_of_birth=dt.date(2004, 5, 15),
        gender="Male",
        address="123 Academic Way, Science Hills, NY",
        profile_pic_url=None, # will fall back to placeholder
        department="Computer Science & Engineering",
        current_semester=4,
        academic_year="2025-2026",
        gpa=3.85,
        cgpa=3.78,
        skills="React, Python, MySQL, CSS Modules, Flask, Git"
    )

    faculty_profile = Faculty(
        user_id=faculty_user.id,
        first_name="Albert",
        last_name="Einstein",
        employee_id="FAC2026001",
        department="Computer Science",
        designation="Professor",
        phone="+1987654321"
    )

    db.session.add_all([student_profile, faculty_profile])
    db.session.flush()

    # 3. Create Courses
    c1 = Course(course_code="CS301", course_name="Database Management Systems", department="CSE", credits=4, semester=4, description="Intro to SQL/NoSQL databases and data modeling.", faculty_id=faculty_profile.id)
    c2 = Course(course_code="CS302", course_name="Advanced Web Development", department="CSE", credits=3, semester=4, description="Designing responsive applications using modern JS frameworks.", faculty_id=faculty_profile.id)
    c3 = Course(course_code="CS303", course_name="Design & Analysis of Algorithms", department="CSE", credits=4, semester=4, description="Introduction to algorithmic models, dynamic programming, and complexity theories.", faculty_id=faculty_profile.id)
    c4 = Course(course_code="CS304", course_name="Introduction to Artificial Intelligence", department="CSE", credits=4, semester=4, description="Covering neural networks, path-finding, heuristics, and natural language processing.", faculty_id=faculty_profile.id)

    db.session.add_all([c1, c2, c3, c4])
    db.session.flush()

    # 4. Enroll Student
    e1 = Enrollment(student_id=student_profile.id, course_id=c1.id, progress_percentage=85, grade="A-")
    e2 = Enrollment(student_id=student_profile.id, course_id=c2.id, progress_percentage=90, grade="A")
    e3 = Enrollment(student_id=student_profile.id, course_id=c3.id, progress_percentage=70, grade="B+")
    e4 = Enrollment(student_id=student_profile.id, course_id=c4.id, progress_percentage=50, grade=None)

    db.session.add_all([e1, e2, e3, e4])

    # 5. Timetable Slots
    slots = [
        # Monday
        Timetable(course_id=c1.id, day_of_week="Monday", start_time="09:00", end_time="10:30", room_number="CSE Hall-A"),
        Timetable(course_id=c3.id, day_of_week="Monday", start_time="11:00", end_time="12:30", room_number="Lab Block 2"),
        # Tuesday
        Timetable(course_id=c2.id, day_of_week="Tuesday", start_time="09:00", end_time="10:30", room_number="Lecture Hall 10"),
        Timetable(course_id=c4.id, day_of_week="Tuesday", start_time="14:00", end_time="15:30", room_number="Seminar Room B"),
        # Wednesday
        Timetable(course_id=c1.id, day_of_week="Wednesday", start_time="09:00", end_time="10:30", room_number="CSE Hall-A"),
        # Thursday
        Timetable(course_id=c3.id, day_of_week="Thursday", start_time="11:00", end_time="12:30", room_number="Lab Block 2"),
        Timetable(course_id=c4.id, day_of_week="Thursday", start_time="14:00", end_time="15:30", room_number="Seminar Room B"),
        # Friday
        Timetable(course_id=c2.id, day_of_week="Friday", start_time="09:00", end_time="10:30", room_number="Lecture Hall 10")
    ]
    db.session.add_all(slots)

    # 6. Seed Attendance Logs
    today = dt.date.today()
    for i in range(12):
        log_date = today - timedelta(days=i)
        if log_date.weekday() < 5: # Weekdays
            # CS301 Attendance
            db.session.add(Attendance(student_id=student_profile.id, course_id=c1.id, date=log_date, status="Present" if i != 5 else "Absent"))
            # CS302 Attendance
            db.session.add(Attendance(student_id=student_profile.id, course_id=c2.id, date=log_date, status="Present" if i != 8 else "Late"))
            # CS303 Attendance
            db.session.add(Attendance(student_id=student_profile.id, course_id=c3.id, date=log_date, status="Present" if i != 2 and i != 10 else "Absent"))
            # CS304 Attendance
            db.session.add(Attendance(student_id=student_profile.id, course_id=c4.id, date=log_date, status="Present"))

    # 7. Seed Assignments
    now = datetime.utcnow()
    # Assignment 1 - Past & Submitted
    a1 = Assignment(course_id=c1.id, title="DBMS Normalization Lab", description="Exercise on 1NF, 2NF, 3NF and BCNF.", max_marks=100, due_date=now - timedelta(days=10))
    # Assignment 2 - Past & Submitted
    a2 = Assignment(course_id=c2.id, title="Vite/React Dynamic Layouts", description="Build a fully responsive side-navigation dashboard.", max_marks=50, due_date=now - timedelta(days=3))
    # Assignment 3 - Future (Due in 3 days)
    a3 = Assignment(course_id=c3.id, title="Greedy Algorithms Worksheet", description="Provide mathematical proofs for Prim's and Kruskal's algorithms.", max_marks=100, due_date=now + timedelta(days=3))
    # Assignment 4 - Near Future (Due in 1 day)
    a4 = Assignment(course_id=c4.id, title="Build a Simple Perceptron", description="Write raw numpy models to train a logical OR gate.", max_marks=100, due_date=now + timedelta(hours=20))

    db.session.add_all([a1, a2, a3, a4])
    db.session.flush()

    # Create Submissions
    s1 = Submission(assignment_id=a1.id, student_id=student_profile.id, submitted_at=now - timedelta(days=11), file_url="/uploads/submissions/normalisation.pdf", status="Graded", marks_obtained=94, feedback="Great explanations of candidate key rules.")
    s2 = Submission(assignment_id=a2.id, student_id=student_profile.id, submitted_at=now - timedelta(days=3, hours=5), file_url="/uploads/submissions/react_layout.zip", status="Graded", marks_obtained=47, feedback="Beautiful dashboard layout and transition animations.")
    
    db.session.add_all([s1, s2])

    # 8. Seed Marks / Results
    r1_int1 = Result(student_id=student_profile.id, course_id=c1.id, component="Internal Test 1", marks_obtained=88, max_marks=100, weightage=20)
    r1_int2 = Result(student_id=student_profile.id, course_id=c1.id, component="Internal Test 2", marks_obtained=92, max_marks=100, weightage=20)
    
    r2_int1 = Result(student_id=student_profile.id, course_id=c2.id, component="Internal Test 1", marks_obtained=46, max_marks=50, weightage=20)
    r2_int2 = Result(student_id=student_profile.id, course_id=c2.id, component="Internal Test 2", marks_obtained=49, max_marks=50, weightage=20)
    
    r3_int1 = Result(student_id=student_profile.id, course_id=c3.id, component="Internal Test 1", marks_obtained=78, max_marks=100, weightage=20)
    
    r4_int1 = Result(student_id=student_profile.id, course_id=c4.id, component="Internal Test 1", marks_obtained=91, max_marks=100, weightage=20)

    db.session.add_all([r1_int1, r1_int2, r2_int1, r2_int2, r3_int1, r4_int1])

    # 9. Seed Notifications
    n1 = Notification(user_id=student_user.id, title="Urgent: AI Assignment Due", message="Introduction to Artificial Intelligence - 'Build a Simple Perceptron' is due tomorrow at 16:00.", category="Assignment", is_read=False)
    n2 = Notification(user_id=student_user.id, title="DBMS Grades Published", message="Grades for DBMS Normalization Lab have been published. Score: 94/100.", category="Exam", is_read=False)
    n3 = Notification(user_id=student_user.id, title="Low Attendance Alert", message="Your current attendance in Design & Analysis of Algorithms is 81.82%, which is near the minimum threshold.", category="Attendance", is_read=False)
    n4 = Notification(user_id=student_user.id, title="General Announcement", message="Welcome to Student Dashboard Pro. Navigate the tabs to explore your schedules, grades, and profile controls.", category="General", is_read=True)

    db.session.add_all([n1, n2, n3, n4])
    
    db.session.commit()
    print("Database seeding completed successfully!")
