
from sqlalchemy import (
    Column,
    Integer,
    String,
    Boolean,
    DateTime,
    Date,
    Time,
    Numeric,
    Text,
    ForeignKey,
    CheckConstraint,
    UniqueConstraint,
    func
)

from backend.database import Base


# ==========================================
# 1. USERS
# ==========================================

class User(Base):
    __tablename__ = "users"

    __table_args__ = (
        CheckConstraint(
            "role IN ('student', 'faculty', 'admin')",
            name="ck_users_role"
        ),
    )

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(100), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    role = Column(String(20), nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )
   # ==========================================
# 2. DEPARTMENTS
# ==========================================

class Department(Base):
    __tablename__ = "departments"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, nullable=False)
    code = Column(String(20), unique=True, nullable=True)
    description = Column(Text, nullable=True)


# ==========================================
# 2. COURSES
# ==========================================

class Course(Base):
    __tablename__ = "courses"

    id = Column(Integer, primary_key=True, index=True)
    course_code = Column(String(20), unique=True, nullable=False)
    course_name = Column(String(150), nullable=False)
    description = Column(Text)
    credits = Column(Integer, default=3, nullable=False)
    faculty_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    department_id = Column(
    Integer,
    ForeignKey("departments.id"),
    nullable=True
)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


# ==========================================
# 3. ENROLLMENTS
# ==========================================

class Enrollment(Base):
    __tablename__ = "enrollments"

    __table_args__ = (
        UniqueConstraint(
            "student_id", "course_id",
            name="uq_student_course"
        ),
    )

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    course_id = Column(Integer, ForeignKey("courses.id"), nullable=False)
    enrollment_date = Column(Date, server_default=func.current_date())
    status = Column(String(20), default="active", nullable=False)


# ==========================================
# 4. ATTENDANCE
# ==========================================

class Attendance(Base):
    __tablename__ = "attendance"

    __table_args__ = (
        UniqueConstraint(
            "student_id", "course_id", "attendance_date",
            name="uq_student_course_attendance"
        ),
        CheckConstraint(
            "status IN ('present', 'absent', 'late')",
            name="ck_attendance_status"
        ),
    )

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    course_id = Column(Integer, ForeignKey("courses.id"), nullable=False)
    attendance_date = Column(Date, nullable=False)
    status = Column(String(20), nullable=False)
    recorded_by = Column(Integer, ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


# ==========================================
# 5. TIMETABLE
# ==========================================

class Timetable(Base):
    __tablename__ = "timetable"

    __table_args__ = (
        CheckConstraint(
            "day_of_week IN ('Monday', 'Tuesday', 'Wednesday', "
            "'Thursday', 'Friday', 'Saturday', 'Sunday')",
            name="ck_timetable_day"
        ),
        CheckConstraint(
            "start_time < end_time",
            name="ck_timetable_time"
        ),
    )

    id = Column(Integer, primary_key=True, index=True)
    course_id = Column(Integer, ForeignKey("courses.id"), nullable=False)
    faculty_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    day_of_week = Column(String(15), nullable=False)
    start_time = Column(Time, nullable=False)
    end_time = Column(Time, nullable=False)
    room = Column(String(50), nullable=False)


# ==========================================
# 6. ASSIGNMENTS
# ==========================================

class Assignment(Base):
    __tablename__ = "assignments"

    id = Column(Integer, primary_key=True, index=True)
    course_id = Column(Integer, ForeignKey("courses.id"), nullable=False)
    faculty_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    title = Column(String(200), nullable=False)
    description = Column(Text)
    due_date = Column(DateTime(timezone=True), nullable=False)
    max_marks = Column(Numeric(6, 2), default=100, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


# ==========================================
# 7. SUBMISSIONS
# ==========================================

class Submission(Base):
    __tablename__ = "submissions"

    __table_args__ = (
        UniqueConstraint(
            "assignment_id", "student_id",
            name="uq_assignment_student"
        ),
        CheckConstraint(
            "status IN ('submitted', 'graded', 'late')",
            name="ck_submission_status"
        ),
    )

    id = Column(Integer, primary_key=True, index=True)
    assignment_id = Column(
        Integer, ForeignKey("assignments.id"), nullable=False
    )
    student_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    submission_text = Column(Text)
    status = Column(String(20), default="submitted", nullable=False)
    submitted_at = Column(DateTime(timezone=True), server_default=func.now())


# ==========================================
# 8. ACADEMIC PERFORMANCE
# ==========================================

class AcademicPerformance(Base):
    __tablename__ = "academic_performance"

    __table_args__ = (
        CheckConstraint(
            "marks_obtained >= 0 AND max_marks > 0 "
            "AND marks_obtained <= max_marks",
            name="ck_performance_marks"
        ),
    )

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    course_id = Column(Integer, ForeignKey("courses.id"), nullable=False)
    assessment_name = Column(String(150), nullable=False)
    marks_obtained = Column(Numeric(6, 2), nullable=False)
    max_marks = Column(Numeric(6, 2), nullable=False)
    grade = Column(String(5))
    recorded_by = Column(Integer, ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

   # ==========================================
# 10. STUDENT PROFILES
# ==========================================

class StudentProfile(Base):
    __tablename__ = "student_profiles"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        unique=True,
        nullable=False
    )

    roll_number = Column(String(30), unique=True, nullable=True)

    department_id = Column(
        Integer,
        ForeignKey("departments.id"),
        nullable=True
    )
    semester = Column(
    Integer,
    CheckConstraint("semester BETWEEN 1 AND 12"),
    nullable=True
)

    admission_year = Column(
    Integer,
    CheckConstraint("admission_year >= 2000"),
    nullable=True
    )
# ==========================================
# 11. FACULTY PROFILES
# ==========================================

class FacultyProfile(Base):
    __tablename__ = "faculty_profiles"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        unique=True,
        nullable=False
    )

    employee_id = Column(String(30), unique=True, nullable=True)

    department_id = Column(
        Integer,
        ForeignKey("departments.id"),
        nullable=True
    )

    designation = Column(String(100), nullable=True)

class Notice(Base):
    __tablename__ = "notices"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    content = Column(Text, nullable=False)
    created_by = Column(Integer, ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())    


# ==========================================
# 12. EVENTS
# ==========================================

class Event(Base):
    __tablename__ = "events"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=True)
    event_date = Column(Date, nullable=False)
    event_time = Column(Time, nullable=True)
    venue = Column(String(200), nullable=False)
    created_by = Column(Integer, ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    is_active = Column(Boolean, default=True, nullable=False)


# ==========================================
# 13. EVENT REGISTRATIONS
# ==========================================

class EventRegistration(Base):
    __tablename__ = "event_registrations"

    __table_args__ = (
        UniqueConstraint(
            "event_id",
            "student_id",
            name="uq_event_student"
        ),
    )

    id = Column(Integer, primary_key=True, index=True)
    event_id = Column(Integer, ForeignKey("events.id"), nullable=False)
    student_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    registered_at = Column(DateTime(timezone=True), server_default=func.now())
    status = Column(String(20), default="registered", nullable=False)


# ==========================================
# 14. NOTIFICATIONS
# ==========================================

class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    title = Column(String(200), nullable=False)
    message = Column(Text, nullable=False)
    notification_type = Column(String(50), nullable=False)
    related_id = Column(Integer, nullable=True)
    is_read = Column(Boolean, default=False, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
