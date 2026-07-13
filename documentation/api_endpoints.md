# Student Dashboard Pro - API Specifications (Phase 1)

All request body and response entities are formatted in JSON. JWT tokens are passed via headers: `Authorization: Bearer <token>`.

## 1. Authentication APIs (`/api/auth`)

- **POST `/register`**: Create new student or faculty profiles.
  - Body: `{ email, password, role, first_name, last_name, department, [enrollment_number, academic_year | employee_id] }`
  - Returns: `201 Created` on success.
- **POST `/login`**: Authenticate credentials.
  - Body: `{ email, password }`
  - Returns: `200 OK` with JSON `{ token, user }`.
- **GET `/me`**: Get current logged-in user and nested profile.
  - Headers: `Authorization: Bearer <token>`
  - Returns: `200 OK` with JSON User details.
- **POST `/forgot-password`**: Request password recovery.
  - Body: `{ email }`
  - Returns: `200 OK` with reset token (simulation).
- **POST `/reset-password`**: Submit new credentials.
  - Body: `{ token, new_password }`
  - Returns: `200 OK`.

## 2. Profile APIs (`/api/profile`)

- **GET `/`**: Fetch profile details.
  - Returns: `200 OK` Student or Faculty details.
- **PUT `/`**: Modify details.
  - Body: `{ phone, address, gender, date_of_birth }`
  - Returns: `200 OK`.
- **PUT `/skills`**: Update student technical tag list.
  - Body: `{ skills: ["React", "Python", ...] }`
  - Returns: `200 OK`.
- **POST `/avatar`**: Upload profile picture.
  - Body: Multipart `file`
  - Returns: `200 OK` with `{ profile_pic_url }`.

## 3. Academics APIs (`/api/academics`)

- **GET `/timetable`**: Fetch schedule.
  - Returns: `200 OK` list of course slots.
- **GET `/attendance`**: Fetch overall/subject statistics and chronological logs.
  - Returns: `200 OK` containing `{ overall_percentage, subject_breakdown, logs }`.
- **GET `/results`**: Fetch assessments evaluations.
  - Returns: `200 OK` containing `{ gpa, cgpa, semester_results }`.

## 4. Notifications APIs (`/api/notifications`)

- **GET `/`**: Retrieve alerts list.
  - Returns: `200 OK` list of notifications.
- **PUT `/<id>/read`**: Mark single alert read.
  - Returns: `200 OK`.
- **PUT `/read-all`**: Bulk mark all alerts read.
  - Returns: `200 OK`.
