from typing import Literal
from fastapi import FastAPI, Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from datetime import date, time, datetime
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, field_validator
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from backend.database import get_db

from backend.models import (
    User,
    Attendance,
    Course,
    Enrollment,
    Department,
    StudentProfile,
    FacultyProfile,
    Timetable,
    Assignment,
    Notice,
    AcademicPerformance,
    Event,
    EventRegistration,
    Notification
)
from backend.security import(
    hash_password,
    verify_password,
    create_access_token,
    verify_access_token
)

class PerformanceCreate(BaseModel):
    student_id: int = Field(gt=0)
    course_id: int = Field(gt=0)
    assessment_name: str = Field(min_length=2, max_length=150)
    marks_obtained: float = Field(ge=0)
    max_marks: float = Field(gt=0)
    grade: str | None = Field(default=None, max_length=5)


class PerformanceUpdate(BaseModel):
    assessment_name: str | None = Field(default=None, min_length=2, max_length=150)
    marks_obtained: float | None = Field(default=None, ge=0)
    max_marks: float | None = Field(default=None, gt=0)
    grade: str | None = Field(default=None, max_length=5)

security_scheme = HTTPBearer()


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security_scheme),
    db: Session = Depends(get_db)
):
    token = credentials.credentials
    payload = verify_access_token(token)

    if not payload:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token."
        )

    user_id = payload.get("sub")

    if not user_id:
        raise HTTPException(
            status_code=401,
            detail="Invalid token."
        )

    user = db.query(User).filter(
        User.id == int(user_id)
    ).first()

    if not user or not user.is_active:
        raise HTTPException(
            status_code=401,
            detail="User not found or inactive."
        )

    return user

def require_admin_or_faculty(current_user: User = Depends(get_current_user)):
    if current_user.role not in ["admin", "faculty"]:
        raise HTTPException(
            status_code=403,
            detail="Only administrators and faculty can perform this action."
        )

    return current_user

def require_admin(current_user: User = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(
            status_code=403,
            detail="Only administrators can perform this action."
        )

    return current_user

app = FastAPI(
    title="Smart Campus Management System",
    description="Backend API for the Smart Campus project",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "https://smart-campus-nine-nu.vercel.app"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)



# Registration request
class RegisterRequest(BaseModel):
    full_name: str = Field(min_length=2, max_length=100)
    email: str = Field(min_length=5, max_length=255)
    password: str = Field(min_length=8, max_length=128)

    @field_validator("full_name")
    @classmethod
    def validate_name(cls, value):
        value = value.strip()
        if len(value) < 2:
            raise ValueError("Full name must contain at least 2 characters.")
        return value

    @field_validator("email")
    @classmethod
    def validate_email(cls, value):
        value = value.strip().lower()
        if not (
            len(value.split("@")) == 2
            and "." in value.split("@")[1]
            and " " not in value
        ):
            raise ValueError("Please enter a valid email address.")
        return value


# Login request
class LoginRequest(BaseModel):
    email: str
    password: str
    role: Literal["admin", "faculty", "student"]

    @field_validator("email")
    @classmethod
    def normalize_email(cls, value):
        return value.strip().lower()


# Safe user response
class UserResponse(BaseModel):
    id: int
    full_name: str
    email: str
    role: str


class RegisterResponse(BaseModel):
    message: str
class LoginResponse(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse


class AttendanceCreate(BaseModel):
    student_id: int = Field(gt=0)
    course_id: int = Field(gt=0)
    attendance_date: date
    status: Literal["present", "absent", "late"]

# Course creation request
class CourseCreate(BaseModel):
    course_code: str = Field(min_length=2, max_length=20)
    course_name: str = Field(min_length=2, max_length=150)
    description: str | None = None
    credits: int = Field(default=3, ge=1, le=10)
    faculty_id: int = Field(gt=0)
    department_id: int | None = Field(default=None, gt=0)

class CourseUpdate(BaseModel):
    course_code: str | None = Field(default=None, min_length=2, max_length=20)
    course_name: str | None = Field(default=None, min_length=2, max_length=150)
    description: str | None = None
    credits: int | None = Field(default=None, ge=1, le=10)
    faculty_id: int | None = Field(default=None, gt=0)
    department_id: int | None = Field(default=None, gt=0)    

# Student enrollment request
class EnrollmentCreate(BaseModel):
    student_id: int | None = Field(default=None, gt=0)
    course_id: int = Field(gt=0)  

# Timetable creation request
class TimetableCreate(BaseModel):
    course_id: int = Field(gt=0)
    faculty_id: int = Field(gt=0)

    day_of_week: Literal[
        "Monday", "Tuesday", "Wednesday", "Thursday",
        "Friday", "Saturday", "Sunday"
    ]

    start_time: time
    end_time: time
    room: str = Field(min_length=1, max_length=50)

    @field_validator("end_time")
    @classmethod
    def validate_end_time(cls, value, info):
        start_time = info.data.get("start_time")

        if start_time and value <= start_time:
            raise ValueError("End time must be later than start time.")

        return value    

class AssignmentCreate(BaseModel):
    course_id: int = Field(gt=0)
    title: str = Field(min_length=2, max_length=200)
    description: str | None = None
    due_date: datetime
    max_marks: float = Field(default=100, gt=0, le=100000)    

class NoticeCreate(BaseModel):
    title: str = Field(min_length=2, max_length=200)
    content: str = Field(min_length=2)

class AdminStudentCreate(RegisterRequest):
    roll_number: str | None = Field(default=None, max_length=30)
    department_id: int | None = Field(default=None, gt=0)
    semester: int | None = Field(default=None, ge=1, le=12)
    admission_year: int | None = Field(default=None, ge=2000)


class AdminStudentUpdate(BaseModel):
    full_name: str | None = Field(default=None, min_length=2, max_length=100)
    email: str | None = Field(default=None, min_length=5, max_length=255)
    roll_number: str | None = Field(default=None, max_length=30)
    department_id: int | None = Field(default=None, gt=0)
    semester: int | None = Field(default=None, ge=1, le=12)
    admission_year: int | None = Field(default=None, ge=2000)

# Student profile request
class StudentProfileCreate(BaseModel):
    roll_number: str | None = Field(default=None, max_length=30)
    department_id: int | None = Field(default=None, gt=0)
    semester: int | None = Field(default=None, ge=1, le=12)
    admission_year: int | None = Field(default=None, ge=2000)


# Faculty profile request
class FacultyProfileCreate(BaseModel):
    employee_id: str | None = Field(default=None, max_length=30)
    department_id: int | None = Field(default=None, gt=0)
    designation: str | None = Field(default=None, max_length=100)

class AdminFacultyCreate(RegisterRequest):
    employee_id: str | None = Field(default=None, max_length=30)
    department_id: int | None = Field(default=None, gt=0)
    designation: str | None = Field(default=None, max_length=100)


class AdminFacultyUpdate(BaseModel):
    full_name: str | None = Field(default=None, min_length=2, max_length=100)
    email: str | None = Field(default=None, min_length=5, max_length=255)
    employee_id: str | None = Field(default=None, max_length=30)
    department_id: int | None = Field(default=None, gt=0)
    designation: str | None = Field(default=None, max_length=100)    

class DepartmentCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    code: str | None = Field(default=None, max_length=20)
    description: str | None = None

class DepartmentUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=100)
    code: str | None = Field(default=None, max_length=20)
    description: str | None = None    

@app.get("/")
def home():
    return {
        "message": "Smart Campus Backend is running!",
        "status": "success"
    }
@app.get("/health")
def health_check():
    return {"status": "healthy"}


# ==========================================
# STUDENT PROFILE MANAGEMENT
# ==========================================

@app.post("/admin/students/{user_id}/profile", status_code=201)
def create_student_profile(
    user_id: int,
    profile_data: StudentProfileCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin)
):
    student = db.query(User).filter(
        User.id == user_id,
        User.role == "student"
    ).first()

    if not student:
        raise HTTPException(
            status_code=404,
            detail="Student account not found."
        )

    existing_profile = db.query(StudentProfile).filter(
        StudentProfile.user_id == user_id
    ).first()

    if existing_profile:
        raise HTTPException(
            status_code=409,
            detail="Student profile already exists."
        )

    if profile_data.department_id is not None:
        department = db.query(Department).filter(
            Department.id == profile_data.department_id
        ).first()

        if not department:
            raise HTTPException(
                status_code=404,
                detail="Department not found."
            )

    new_profile = StudentProfile(
        user_id=user_id,
        roll_number=profile_data.roll_number,
        department_id=profile_data.department_id,
        semester=profile_data.semester,
        admission_year=profile_data.admission_year
    )

    try:
        db.add(new_profile)
        db.commit()
        db.refresh(new_profile)

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Could not create student profile. Check for duplicate roll numbers."
        )

    return {
        "message": "Student profile created successfully.",
        "profile": {
            "id": new_profile.id,
            "user_id": new_profile.user_id,
            "roll_number": new_profile.roll_number,
            "department_id": new_profile.department_id,
            "semester": new_profile.semester,
            "admission_year": new_profile.admission_year
        }
    }

@app.post(
    "/auth/register",
    response_model=RegisterResponse,
    status_code=201
)
def register_user(
    user_data: RegisterRequest,
    db: Session = Depends(get_db)
):
    existing_user = db.query(User).filter(
        User.email == user_data.email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=409,
            detail="An account with this email already exists."
        )

    new_user = User(
        full_name=user_data.full_name,
        email=user_data.email,
        password_hash=hash_password(user_data.password),
        role="student",
        is_active=True
    )

    try:
        db.add(new_user)
        db.flush()

        send_notification(
            db,
            ["admin", "faculty"],
            "New Student Registered",
            f"{new_user.full_name} ({new_user.email}) has created a student account.",
            "student_created",
            new_user.id
        )

        db.commit()
        db.refresh(new_user)

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="An account with this email already exists."
        )

    return {
        "message": "Student account created successfully.",
        "user": new_user
    }


# User login
@app.post("/auth/login", response_model=LoginResponse)
def login_user(
    login_data: LoginRequest,
    db: Session = Depends(get_db)
):
    user = db.query(User).filter(
        User.email == login_data.email
    ).first()

    if not user or not verify_password(
        login_data.password,
        user.password_hash
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password."
        )

    if not user.is_active:
        raise HTTPException(
            status_code=403,
            detail="This account is inactive."
        )

    # Verify the selected login role against the database role
    if user.role != login_data.role:
        raise HTTPException(
            status_code=403,
            detail=f"This account is not registered as {login_data.role}."
        )

    token = create_access_token(user.id, user.role)

    return {
        "access_token": token,
        "token_type": "bearer",
        "user": user
    }

# ==========================================
# ATTENDANCE MANAGEMENT
# ==========================================

@app.post("/attendance", status_code=201)
def mark_attendance(
    attendance_data: AttendanceCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Only Admin and Faculty can mark attendance
    if current_user.role not in ["admin", "faculty"]:
        raise HTTPException(
            status_code=403,
            detail="Only Admin and Faculty can mark attendance."
        )

    # Check whether the student exists
    student = db.query(User).filter(
        User.id == attendance_data.student_id,
        User.role == "student"
    ).first()

    if not student:
        raise HTTPException(
            status_code=404,
            detail="Student not found."
        )

    # Check whether the course exists
    course = db.query(Course).filter(
        Course.id == attendance_data.course_id
    ).first()

    if not course:
        raise HTTPException(
            status_code=404,
            detail="Course not found."
        )

    # Faculty can only mark attendance for their assigned courses
    if (
        current_user.role == "faculty"
        and course.faculty_id != current_user.id
    ):
        raise HTTPException(
            status_code=403,
            detail="You are not assigned to this course."
        )

    # Prevent duplicate attendance
    existing_record = db.query(Attendance).filter(
        Attendance.student_id == attendance_data.student_id,
        Attendance.course_id == attendance_data.course_id,
        Attendance.attendance_date == attendance_data.attendance_date
    ).first()

    if existing_record:
        raise HTTPException(
            status_code=409,
            detail="Attendance has already been recorded for this student, course and date."
        )

    new_record = Attendance(
        student_id=attendance_data.student_id,
        course_id=attendance_data.course_id,
        attendance_date=attendance_data.attendance_date,
        status=attendance_data.status,
        recorded_by=current_user.id
    )

    try:
        db.add(new_record)
        db.flush()

        send_notification(
            db,
            ["admin", "faculty", "student"],
            "Attendance Updated",
            f"Attendance for {student.full_name} in {course.course_name} "
            f"was marked {attendance_data.status}.",
            "attendance",
            new_record.id
        )

        db.commit()
        db.refresh(new_record)

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Could not create attendance record."
        )
    return {
        "message": "Attendance recorded successfully.",
        "attendance": {
            "id": new_record.id,
            "student_id": new_record.student_id,
            "course_id": new_record.course_id,
            "attendance_date": new_record.attendance_date,
            "status": new_record.status,
            "recorded_by": new_record.recorded_by
        }
    }


@app.get("/attendance")
def get_attendance(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = db.query(Attendance)

    if current_user.role == "student":
        # Students can only view their own attendance
        query = query.filter(
            Attendance.student_id == current_user.id
        )

    elif current_user.role == "faculty":
        # Faculty can only view attendance for their courses
        query = query.join(
            Course,
            Attendance.course_id == Course.id
        ).filter(
            Course.faculty_id == current_user.id
        )

    records = query.order_by(
        Attendance.attendance_date.desc()
    ).all()

    return [
        {
            "id": record.id,
            "student_id": record.student_id,
            "course_id": record.course_id,
            "attendance_date": record.attendance_date,
            "status": record.status,
            "recorded_by": record.recorded_by
        }
        for record in records
    ]

# ==========================================
# FACULTY PROFILE MANAGEMENT
# ==========================================

@app.post("/admin/faculty/{user_id}/profile", status_code=201)
def create_faculty_profile(
    user_id: int,
    profile_data: FacultyProfileCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin)
):
    # Check whether the user exists and is faculty
    faculty = db.query(User).filter(
        User.id == user_id,
        User.role == "faculty"
    ).first()

    if not faculty:
        raise HTTPException(
            status_code=404,
            detail="Faculty account not found."
        )

    # Prevent duplicate profiles
    existing_profile = db.query(FacultyProfile).filter(
        FacultyProfile.user_id == user_id
    ).first()

    if existing_profile:
        raise HTTPException(
            status_code=409,
            detail="Faculty profile already exists."
        )

    # Validate department if supplied
    if profile_data.department_id is not None:
        department = db.query(Department).filter(
            Department.id == profile_data.department_id
        ).first()

        if not department:
            raise HTTPException(
                status_code=404,
                detail="Department not found."
            )

    new_profile = FacultyProfile(
        user_id=user_id,
        employee_id=profile_data.employee_id,
        department_id=profile_data.department_id,
        designation=profile_data.designation
    )

    try:
        db.add(new_profile)
        db.commit()
        db.refresh(new_profile)

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Could not create faculty profile. Check for duplicate employee IDs."
        )

    return {
        "message": "Faculty profile created successfully.",
        "profile": {
            "id": new_profile.id,
            "user_id": new_profile.user_id,
            "employee_id": new_profile.employee_id,
            "department_id": new_profile.department_id,
            "designation": new_profile.designation
        }
    }

# ==========================================
# VIEW OWN STUDENT PROFILE
# ==========================================

@app.get("/students/me/profile")
def get_my_student_profile(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "student":
        raise HTTPException(
            status_code=403,
            detail="Only students can access this endpoint."
        )

    profile = db.query(StudentProfile).filter(
        StudentProfile.user_id == current_user.id
    ).first()

    if not profile:
        raise HTTPException(
            status_code=404,
            detail="Student profile has not been created yet."
        )

    return {
        "user_id": current_user.id,
        "full_name": current_user.full_name,
        "email": current_user.email,
        "roll_number": profile.roll_number,
        "department_id": profile.department_id,
        "semester": profile.semester,
        "admission_year": profile.admission_year
    }

# ==========================================
# VIEW OWN FACULTY PROFILE
# ==========================================

@app.get("/faculty/me/profile")
def get_my_faculty_profile(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "faculty":
        raise HTTPException(
            status_code=403,
            detail="Only faculty members can access this endpoint."
        )

    profile = db.query(FacultyProfile).filter(
        FacultyProfile.user_id == current_user.id
    ).first()

    if not profile:
        raise HTTPException(
            status_code=404,
            detail="Faculty profile has not been created yet."
        )

    return {
        "user_id": current_user.id,
        "full_name": current_user.full_name,
        "email": current_user.email,
        "employee_id": profile.employee_id,
        "department_id": profile.department_id,
        "designation": profile.designation
    }

# ==========================================
# COURSE MANAGEMENT
# ==========================================


@app.get("/courses")
def get_courses(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = db.query(Course)

    # Faculty can see only courses assigned to them.
    # Students and Admins can see all courses.
    if current_user.role == "faculty":
        query = query.filter(
            Course.faculty_id == current_user.id
        )

    courses = query.order_by(Course.id).all()

    return [
        {
            "id": course.id,
            "course_code": course.course_code,
            "course_name": course.course_name,
            "description": course.description,
            "credits": course.credits,
            "faculty_id": course.faculty_id,
            "department_id": course.department_id
        }
        for course in courses
    ]


@app.post("/courses")
def create_course(
    course_data: CourseCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role not in ["admin", "faculty"]:
        raise HTTPException(
            status_code=403,
            detail="Only administrators and faculty can create courses."
        )

    # Faculty can create courses only under their own account
    faculty_id = (
        current_user.id
        if current_user.role == "faculty"
        else course_data.faculty_id
    )

    existing_course = db.query(Course).filter(
        Course.course_code == course_data.course_code
    ).first()

    if existing_course:
        raise HTTPException(
            status_code=400,
            detail="A course with this course code already exists."
        )

    faculty = db.query(User).filter(
        User.id == faculty_id,
        User.role == "faculty",
        User.is_active == True
    ).first()

    if not faculty:
        raise HTTPException(
            status_code=404,
            detail="Faculty member not found or inactive."
        )

    if course_data.department_id is not None:
        department = db.query(Department).filter(
            Department.id == course_data.department_id
        ).first()

        if not department:
            raise HTTPException(
                status_code=404,
                detail="Department not found."
            )

    new_course = Course(
        course_code=course_data.course_code,
        course_name=course_data.course_name,
        description=course_data.description,
        credits=course_data.credits,
        faculty_id=faculty_id,
        department_id=course_data.department_id
    )

    db.add(new_course)
    db.flush()

    send_notification(
        db,
        ["admin", "faculty", "student"],
        "New Course Added",
        f"New course {new_course.course_name} ({new_course.course_code}) has been added.",
        "course",
        new_course.id
    )

    db.commit()
    db.refresh(new_course)

    return {
        "message": "Course created successfully.",
        "course": {
            "id": new_course.id,
            "course_code": new_course.course_code,
            "course_name": new_course.course_name,
            "description": new_course.description,
            "credits": new_course.credits,
            "faculty_id": new_course.faculty_id,
            "department_id": new_course.department_id
        }
    }

@app.put("/courses/{course_id}")
def update_course(
    course_id: int,
    course_data: CourseUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role not in ["admin", "faculty"]:
        raise HTTPException(
            status_code=403,
            detail="Only administrators and faculty can edit courses."
        )

    course = db.query(Course).filter(
        Course.id == course_id
    ).first()

    if not course:
        raise HTTPException(
            status_code=404,
            detail="Course not found."
        )

    # Faculty can edit only their own courses
    if current_user.role == "faculty" and course.faculty_id != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="You can only edit courses assigned to you."
        )

    update_data = course_data.model_dump(exclude_unset=True)

    # Faculty cannot transfer a course to another faculty member
    if current_user.role == "faculty":
        update_data.pop("faculty_id", None)

    if "course_code" in update_data:
        existing_course = db.query(Course).filter(
            Course.course_code == update_data["course_code"],
            Course.id != course_id
        ).first()

        if existing_course:
            raise HTTPException(
                status_code=400,
                detail="A course with this course code already exists."
            )

    if "faculty_id" in update_data:
        faculty = db.query(User).filter(
            User.id == update_data["faculty_id"],
            User.role == "faculty",
            User.is_active == True
        ).first()

        if not faculty:
            raise HTTPException(
                status_code=404,
                detail="Faculty member not found or inactive."
            )

    if "department_id" in update_data:
        if update_data["department_id"] is not None:
            department = db.query(Department).filter(
                Department.id == update_data["department_id"]
            ).first()

            if not department:
                raise HTTPException(
                    status_code=404,
                    detail="Department not found."
                )

    for field, value in update_data.items():
        setattr(course, field, value)

    db.commit()
    db.refresh(course)

    return {
        "message": "Course updated successfully.",
        "course": {
            "id": course.id,
            "course_code": course.course_code,
            "course_name": course.course_name,
            "description": course.description,
            "credits": course.credits,
            "faculty_id": course.faculty_id,
            "department_id": course.department_id
        }
    }


@app.delete("/courses/{course_id}")
def delete_course(
    course_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role not in ["admin", "faculty"]:
        raise HTTPException(
            status_code=403,
            detail="Only administrators and faculty can delete courses."
        )

    course = db.query(Course).filter(
        Course.id == course_id
    ).first()

    if not course:
        raise HTTPException(
            status_code=404,
            detail="Course not found."
        )

    # Faculty can delete only their own courses
    if current_user.role == "faculty" and course.faculty_id != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="You can only delete courses assigned to you."
        )

    dependencies = [
        ("enrollments", Enrollment),
        ("attendance records", Attendance),
        ("timetable entries", Timetable),
        ("assignments", Assignment),
        ("academic performance records", AcademicPerformance)
    ]

    for description, model in dependencies:
        existing_record = db.query(model).filter(
            model.course_id == course_id
        ).first()

        if existing_record:
            raise HTTPException(
                status_code=409,
                detail=f"Cannot delete course. It has existing {description}."
            )

    course_code = course.course_code

    try:
        db.delete(course)
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Cannot delete course because related records exist."
        )

    return {
        "message": "Course deleted successfully.",
        "course_id": course_id,
        "course_code": course_code
    }

# ==========================================
# STUDENT ENROLLMENT MANAGEMENT
# ==========================================


@app.post("/enrollments")
def create_enrollment(
    enrollment_data: EnrollmentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Students can enroll themselves.
    if current_user.role == "student":
        student_id = current_user.id

    # Admins can enroll a student by providing their student ID.
    elif current_user.role == "admin":
        if enrollment_data.student_id is None:
            raise HTTPException(
                status_code=400,
                detail="Student ID is required for admin enrollment."
            )
        student_id = enrollment_data.student_id

    else:
        raise HTTPException(
            status_code=403,
            detail="Only students and administrators can enroll students."
        )

    # Verify student exists and is active.
    student = db.query(User).filter(
        User.id == student_id,
        User.role == "student",
        User.is_active == True
    ).first()

    if not student:
        raise HTTPException(
            status_code=404,
            detail="Student not found or inactive."
        )

    # Verify course exists.
    course = db.query(Course).filter(
        Course.id == enrollment_data.course_id
    ).first()

    if not course:
        raise HTTPException(
            status_code=404,
            detail="Course not found."
        )

    # Check for existing enrollment.
    existing_enrollment = db.query(Enrollment).filter(
        Enrollment.student_id == student_id,
        Enrollment.course_id == enrollment_data.course_id
    ).first()

    if existing_enrollment:
        raise HTTPException(
            status_code=400,
            detail="Student is already enrolled in this course."
        )

    # Create enrollment.
    new_enrollment = Enrollment(
        student_id=student_id,
        course_id=enrollment_data.course_id,
        status="active"
    )

    db.add(new_enrollment)

    try:
        db.commit()
        db.refresh(new_enrollment)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=400,
            detail="Enrollment could not be created. It may already exist."
        )

    return {
        "message": "Student enrolled successfully.",
        "enrollment": {
            "id": new_enrollment.id,
            "student_id": new_enrollment.student_id,
            "course_id": new_enrollment.course_id,
            "status": new_enrollment.status,
            "enrollment_date": str(new_enrollment.enrollment_date)
        }
    }

# Create timetable entry (Admin only)
@app.post("/timetable")
def create_timetable(
    timetable_data: TimetableCreate,
    db: Session = Depends(get_db),
   current_user: User = Depends(require_admin_or_faculty)
):
    course = db.query(Course).filter(
        Course.id == timetable_data.course_id
    ).first()

    if not course:
        raise HTTPException(
            status_code=404,
            detail="Course not found."
        )

    faculty = db.query(User).filter(
        User.id == timetable_data.faculty_id,
        User.role == "faculty",
        User.is_active == True
    ).first()

    if not faculty:
        raise HTTPException(
            status_code=404,
            detail="Active faculty member not found."
        )

    if course.faculty_id != faculty.id:
        raise HTTPException(
            status_code=400,
            detail="Selected faculty member is not assigned to this course."
        )

    timetable_entry = Timetable(
        course_id=timetable_data.course_id,
        faculty_id=timetable_data.faculty_id,
        day_of_week=timetable_data.day_of_week,
        start_time=timetable_data.start_time,
        end_time=timetable_data.end_time,
        room=timetable_data.room
    )

    db.add(timetable_entry)
    db.flush()

    send_notification(
        db,
        ["admin", "faculty", "student"],
        "Timetable Updated",
        f"New timetable entry added for {course.course_name} "
        f"on {timetable_data.day_of_week} in room {timetable_data.room}.",
        "timetable",
        timetable_entry.id
    )

    db.commit()
    db.refresh(timetable_entry)
    return {
        "message": "Timetable entry created successfully.",
        "id": timetable_entry.id,
        "course_id": timetable_entry.course_id,
        "faculty_id": timetable_entry.faculty_id,
        "day_of_week": timetable_entry.day_of_week,
        "start_time": str(timetable_entry.start_time),
        "end_time": str(timetable_entry.end_time),
        "room": timetable_entry.room
    }

# Get timetable entries (Role-based access)
@app.get("/timetable")
def get_timetable(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = db.query(Timetable)

    if current_user.role == "student":
        query = query.join(
            Enrollment,
            Enrollment.course_id == Timetable.course_id
        ).filter(
            Enrollment.student_id == current_user.id,
            Enrollment.status == "active"
        )

    elif current_user.role == "faculty":
        query = query.filter(
            Timetable.faculty_id == current_user.id
        )

    entries = query.order_by(
        Timetable.day_of_week,
        Timetable.start_time
    ).all()

    return [
        {
            "id": entry.id,
            "course_id": entry.course_id,
            "faculty_id": entry.faculty_id,
            "day_of_week": entry.day_of_week,
            "start_time": str(entry.start_time),
            "end_time": str(entry.end_time),
            "room": entry.room
        }
        for entry in entries
    ]


# Delete timetable entry (Admin only)
@app.delete("/timetable/{timetable_id}")
def delete_timetable(
    timetable_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin)
):
    timetable_entry = db.query(Timetable).filter(
        Timetable.id == timetable_id
    ).first()

    if not timetable_entry:
        raise HTTPException(
            status_code=404,
            detail="Timetable entry not found."
        )

    db.delete(timetable_entry)
    db.commit()

    return {
        "message": "Timetable entry deleted successfully.",
        "id": timetable_id
    }



@app.get("/enrollments")
def get_enrollments(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = db.query(Enrollment)

    # Students can see only their own enrollments
    if current_user.role == "student":
        query = query.filter(
            Enrollment.student_id == current_user.id
        )

    # Faculty can see enrollments only in their assigned courses
    elif current_user.role == "faculty":
        query = query.join(
            Course,
            Enrollment.course_id == Course.id
        ).filter(
            Course.faculty_id == current_user.id
        )

    # Admin can see all enrollments

    enrollments = query.order_by(Enrollment.id).all()

    return [
        {
            "id": enrollment.id,
            "student_id": enrollment.student_id,
            "course_id": enrollment.course_id,
            "enrollment_date": str(enrollment.enrollment_date),
            "status": enrollment.status
        }
        for enrollment in enrollments
    ]

@app.post("/assignments")
def create_assignment(
    assignment_data: AssignmentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin_or_faculty)
):
    if current_user.role not in ["admin", "faculty"]:
        raise HTTPException(
            status_code=403,
            detail="Only faculty and administrators can create assignments."
        )

    course = db.query(Course).filter(
        Course.id == assignment_data.course_id
    ).first()

    if not course:
        raise HTTPException(status_code=404, detail="Course not found.")

    if current_user.role == "faculty" and course.faculty_id != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="You can only create assignments for your assigned courses."
        )

    assignment = Assignment(
        course_id=assignment_data.course_id,
        faculty_id=course.faculty_id,
        title=assignment_data.title,
        description=assignment_data.description,
        due_date=assignment_data.due_date,
        max_marks=assignment_data.max_marks
    )

    db.add(assignment)
    db.flush()

    send_notification(
        db,
        ["admin", "faculty", "student"],
        "New Assignment Posted",
        f"New assignment '{assignment.title}' has been posted for {course.course_name}.",
        "assignment",
        assignment.id
    )

    db.commit()
    db.refresh(assignment)

    return {
        "message": "Assignment created successfully.",
        "id": assignment.id,
        "course_id": assignment.course_id,
        "faculty_id": assignment.faculty_id,
        "title": assignment.title,
        "description": assignment.description,
        "due_date": assignment.due_date.isoformat(),
        "max_marks": float(assignment.max_marks)
    }

@app.get("/assignments")
def get_assignments(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = db.query(Assignment)

    if current_user.role == "student":
        query = query.join(
            Enrollment,
            Enrollment.course_id == Assignment.course_id
        ).filter(
            Enrollment.student_id == current_user.id,
            Enrollment.status == "active"
        )

    elif current_user.role == "faculty":
        query = query.filter(
            Assignment.faculty_id == current_user.id
        )

    assignments = query.order_by(Assignment.due_date).all()

    return [
        {
            "id": assignment.id,
            "course_id": assignment.course_id,
            "faculty_id": assignment.faculty_id,
            "title": assignment.title,
            "description": assignment.description,
            "due_date": assignment.due_date.isoformat(),
            "max_marks": float(assignment.max_marks)
        }
        for assignment in assignments
    ]


# Delete assignment (Admin and assigned Faculty only)
@app.delete("/assignments/{assignment_id}")
def delete_assignment(
    assignment_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role not in ["admin", "faculty"]:
        raise HTTPException(
            status_code=403,
            detail="Only faculty and administrators can delete assignments."
        )

    assignment = db.query(Assignment).filter(
        Assignment.id == assignment_id
    ).first()

    if not assignment:
        raise HTTPException(
            status_code=404,
            detail="Assignment not found."
        )

    if current_user.role == "faculty" and assignment.faculty_id != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="You can only delete your own assignments."
        )

    db.delete(assignment)
    db.commit()

    return {
        "message": "Assignment deleted successfully.",
        "id": assignment_id
    }

@app.post("/notices")
def create_notice(
    notice_data: NoticeCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role not in ["admin", "faculty"]:
        raise HTTPException(
            status_code=403,
            detail="Only faculty and administrators can create notices."
        )

    notice = Notice(
        title=notice_data.title,
        content=notice_data.content,
        created_by=current_user.id
    )

    db.add(notice)
    db.flush()

    send_notification(
        db,
        ["admin", "faculty", "student"],
        "New Notice Published",
        f"New notice: {notice.title}",
        "notice",
        notice.id
    )

    db.commit()
    db.refresh(notice)

    return {
        "message": "Notice created successfully.",
        "id": notice.id,
        "title": notice.title,
        "content": notice.content,
        "created_by": notice.created_by,
        "created_at": notice.created_at.isoformat() if notice.created_at else None
    }

@app.post("/faculty", status_code=201)
def create_faculty(
    faculty_data: AdminFacultyCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin)
):
    existing_user = db.query(User).filter(
        User.email == faculty_data.email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=409,
            detail="An account with this email already exists."
        )

    if faculty_data.department_id is not None:
        department = db.query(Department).filter(
            Department.id == faculty_data.department_id
        ).first()

        if not department:
            raise HTTPException(
                status_code=404,
                detail="Department not found."
            )

    new_faculty = User(
        full_name=faculty_data.full_name,
        email=faculty_data.email,
        password_hash=hash_password(faculty_data.password),
        role="faculty",
        is_active=True
    )

    try:
        db.add(new_faculty)
        db.flush()

        new_profile = FacultyProfile(
            user_id=new_faculty.id,
            employee_id=faculty_data.employee_id,
            department_id=faculty_data.department_id,
            designation=faculty_data.designation
        )

        db.add(new_profile)
        db.commit()
        db.refresh(new_faculty)

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Could not create faculty. Check duplicate email or employee ID."
        )

    return {
        "message": "Faculty account created successfully.",
        "id": new_faculty.id
    }


@app.get("/notices")
def get_notices(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    notices = db.query(Notice, User.full_name).outerjoin(
        User,
        Notice.created_by == User.id
    ).order_by(
        Notice.created_at.desc()
    ).all()

    return [
        {
            "id": notice.id,
            "title": notice.title,
            "content": notice.content,
            "created_by": notice.created_by,
            "created_by_name": creator_name or "Unknown User",
            "created_at": notice.created_at.isoformat()
            if notice.created_at else None
        }
        for notice, creator_name in notices
    ]

@app.put("/faculty/{faculty_id}")
def update_faculty(
    faculty_id: int,
    faculty_data: AdminFacultyUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin)
):
    faculty = db.query(User).filter(
        User.id == faculty_id,
        User.role == "faculty"
    ).first()

    if not faculty:
        raise HTTPException(
            status_code=404,
            detail="Faculty account not found."
        )

    updates = faculty_data.model_dump(exclude_unset=True)

    if "full_name" in updates:
        if updates["full_name"] is None:
            raise HTTPException(status_code=422, detail="Name cannot be empty.")
        updates["full_name"] = updates["full_name"].strip()
        if len(updates["full_name"]) < 2:
            raise HTTPException(status_code=422, detail="Name must contain at least 2 characters.")

    if "email" in updates:
        if updates["email"] is None:
            raise HTTPException(status_code=422, detail="Email cannot be empty.")
        updates["email"] = updates["email"].strip().lower()

        existing_email = db.query(User).filter(
            User.email == updates["email"],
            User.id != faculty_id
        ).first()

        if existing_email:
            raise HTTPException(
                status_code=409,
                detail="This email is already in use."
            )

    if updates.get("department_id") is not None:
        department = db.query(Department).filter(
            Department.id == updates["department_id"]
        ).first()

        if not department:
            raise HTTPException(status_code=404, detail="Department not found.")

    profile_fields = {"employee_id", "department_id", "designation"}

    profile_updates = {
        key: updates.pop(key)
        for key in list(updates)
        if key in profile_fields
    }

    for key, value in updates.items():
        setattr(faculty, key, value)

    if profile_updates:
        profile = db.query(FacultyProfile).filter(
            FacultyProfile.user_id == faculty_id
        ).first()

        if not profile:
            profile = FacultyProfile(user_id=faculty_id)
            db.add(profile)

        for key, value in profile_updates.items():
            setattr(profile, key, value)

    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Could not update faculty. Check duplicate email or employee ID."
        )

    return {"message": "Faculty updated successfully."}

@app.delete("/faculty/{faculty_id}")
def deactivate_faculty(
    faculty_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin)
):
    faculty = db.query(User).filter(
        User.id == faculty_id,
        User.role == "faculty"
    ).first()

    if not faculty:
        raise HTTPException(
            status_code=404,
            detail="Faculty account not found."
        )

    faculty.is_active = False
    db.commit()

    return {
        "message": "Faculty account deactivated successfully."
    }



@app.delete("/notices/{notice_id}")
def delete_notice(
    notice_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role not in ["admin", "faculty"]:
        raise HTTPException(
            status_code=403,
            detail="Only faculty and administrators can delete notices."
        )

    notice = db.query(Notice).filter(
        Notice.id == notice_id
    ).first()

    if not notice:
        raise HTTPException(
            status_code=404,
            detail="Notice not found."
        )

    if current_user.role == "faculty" and notice.created_by != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="You can only delete notices you posted."
        )

    db.delete(notice)
    db.commit()

    return {
        "message": "Notice deleted successfully.",
        "id": notice_id
    }

@app.get("/performance")
def get_performance(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = db.query(AcademicPerformance)

    if current_user.role == "student":
        query = query.filter(
            AcademicPerformance.student_id == current_user.id
        )

    elif current_user.role == "faculty":
        faculty_course_ids = db.query(Course.id).filter(
            Course.faculty_id == current_user.id
        ).subquery()

        query = query.filter(
            AcademicPerformance.course_id.in_(faculty_course_ids)
        )

    return query.order_by(
        AcademicPerformance.created_at.desc()
    ).all()


@app.post("/performance")
def create_performance(
    data: PerformanceCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role not in ["admin", "faculty"]:
        raise HTTPException(
            status_code=403,
            detail="Only administrators and faculty can record marks."
        )

    course = db.query(Course).filter(
        Course.id == data.course_id
    ).first()

    if not course:
        raise HTTPException(status_code=404, detail="Course not found.")

    if current_user.role == "faculty" and course.faculty_id != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="You can only record marks for your assigned courses."
        )

    student = db.query(User).filter(
        User.id == data.student_id,
        User.role == "student"
    ).first()

    if not student:
        raise HTTPException(status_code=404, detail="Student not found.")

    enrollment = db.query(Enrollment).filter(
        Enrollment.student_id == data.student_id,
        Enrollment.course_id == data.course_id,
        Enrollment.status == "active"
    ).first()

    if not enrollment:
        raise HTTPException(
            status_code=400,
            detail="Student is not actively enrolled in this course."
        )

    if data.marks_obtained > data.max_marks:
        raise HTTPException(
            status_code=400,
            detail="Marks obtained cannot exceed maximum marks."
        )

    record = AcademicPerformance(
        student_id=data.student_id,
        course_id=data.course_id,
        assessment_name=data.assessment_name,
        marks_obtained=data.marks_obtained,
        max_marks=data.max_marks,
        grade=data.grade,
        recorded_by=current_user.id
    )

    db.add(record)
    db.commit()
    db.refresh(record)

    return {
        "message": "Academic marks recorded successfully.",
        "record": record
    }


@app.put("/performance/{performance_id}")
def update_performance(
    performance_id: int,
    data: PerformanceUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role not in ["admin", "faculty"]:
        raise HTTPException(
            status_code=403,
            detail="Only administrators and faculty can update marks."
        )

    record = db.query(AcademicPerformance).filter(
        AcademicPerformance.id == performance_id
    ).first()

    if not record:
        raise HTTPException(status_code=404, detail="Record not found.")

    course = db.query(Course).filter(
        Course.id == record.course_id
    ).first()

    if current_user.role == "faculty" and (
        not course or course.faculty_id != current_user.id
    ):
        raise HTTPException(
            status_code=403,
            detail="You can only update marks for your assigned courses."
        )

    updates = data.model_dump(exclude_unset=True)

    new_marks = updates.get("marks_obtained", record.marks_obtained)
    new_max = updates.get("max_marks", record.max_marks)

    if new_marks is None or new_max is None or new_max <= 0:
        raise HTTPException(
            status_code=400,
            detail="Marks and maximum marks must be valid."
        )

    if new_marks > new_max:
        raise HTTPException(
            status_code=400,
            detail="Marks obtained cannot exceed maximum marks."
        )

    for field, value in updates.items():
        setattr(record, field, value)

    db.commit()
    db.refresh(record)

    return {
        "message": "Academic marks updated successfully.",
        "record": record
    }


@app.get("/students")
def get_students(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role not in ["admin", "faculty"]:
        raise HTTPException(
            status_code=403,
            detail="Not authorized to view students."
        )

    query = (
        db.query(User, StudentProfile)
        .outerjoin(
            StudentProfile,
            StudentProfile.user_id == User.id
        )
        .filter(
    User.role == "student",
    User.is_active == True
)
    )

    if current_user.role == "faculty":
        faculty_course_ids = db.query(Course.id).filter(
            Course.faculty_id == current_user.id
        )

       
    results = query.order_by(User.full_name).all()

    return [
        {
            "id": user.id,
            "full_name": user.full_name,
            "email": user.email,
            "roll_number": profile.roll_number if profile else None,
            "department_id": profile.department_id if profile else None,
            "semester": profile.semester if profile else None,
            "admission_year": profile.admission_year if profile else None
        }
        for user, profile in results
    ]

@app.post("/students", status_code=201)
def create_student(
    student_data: AdminStudentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin)
):
    existing_user = db.query(User).filter(
        User.email == student_data.email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=409,
            detail="An account with this email already exists."
        )

    if student_data.department_id is not None:
        department = db.query(Department).filter(
            Department.id == student_data.department_id
        ).first()

        if not department:
            raise HTTPException(
                status_code=404,
                detail="Department not found."
            )

    new_student = User(
        full_name=student_data.full_name,
        email=student_data.email,
        password_hash=hash_password(student_data.password),
        role="student",
        is_active=True
    )

    try:
        db.add(new_student)
        db.flush()

        new_profile = StudentProfile(
            user_id=new_student.id,
            roll_number=student_data.roll_number,
            department_id=student_data.department_id,
            semester=student_data.semester,
            admission_year=student_data.admission_year
        )

        db.add(new_profile)
        
        send_notification(
            db,
            ["admin", "faculty"],
            "New Student Added",
            f"{new_student.full_name} ({new_student.email}) was added by Admin.",
            "student_created",
            new_student.id
        )
        db.commit()
        db.refresh(new_student)
        db.refresh(new_profile)

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Could not create student. Check whether the email or roll number already exists."
        )

    return {
        "message": "Student created successfully.",
        "id": new_student.id
    }

@app.put("/students/{student_id}")
def update_student(
    student_id: int,
    student_data: AdminStudentUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin)
):
    student = db.query(User).filter(
        User.id == student_id,
        User.role == "student"
    ).first()

    if not student:
        raise HTTPException(
            status_code=404,
            detail="Student not found."
        )

    updates = student_data.model_dump(exclude_unset=True)

    if "full_name" in updates:
        if updates["full_name"] is None:
            raise HTTPException(status_code=422, detail="Name cannot be empty.")
        updates["full_name"] = updates["full_name"].strip()
        if len(updates["full_name"]) < 2:
            raise HTTPException(status_code=422, detail="Name must contain at least 2 characters.")

    if "email" in updates:
        if updates["email"] is None:
            raise HTTPException(status_code=422, detail="Email cannot be empty.")
        updates["email"] = updates["email"].strip().lower()

        existing_email = db.query(User).filter(
            User.email == updates["email"],
            User.id != student_id
        ).first()

        if existing_email:
            raise HTTPException(
                status_code=409,
                detail="This email is already in use."
            )

    department_id = updates.get("department_id")
    if department_id is not None:
        department = db.query(Department).filter(
            Department.id == department_id
        ).first()
        if not department:
            raise HTTPException(status_code=404, detail="Department not found.")

    profile_fields = {
        "roll_number", "department_id", "semester", "admission_year"
    }

    profile_updates = {
        key: updates.pop(key)
        for key in list(updates)
        if key in profile_fields
    }

    for key, value in updates.items():
        setattr(student, key, value)

    if profile_updates:
        profile = db.query(StudentProfile).filter(
            StudentProfile.user_id == student_id
        ).first()

        if not profile:
            profile = StudentProfile(user_id=student_id)
            db.add(profile)

        for key, value in profile_updates.items():
            setattr(profile, key, value)

    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Could not update student. Check for a duplicate roll number or email."
        )

    return {"message": "Student updated successfully."}

@app.get("/departments")
def get_departments(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return db.query(Department).order_by(Department.name).all()   

@app.get("/faculty")
def get_faculty(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "admin":
        raise HTTPException(
            status_code=403,
            detail="Only administrators can view faculty accounts."
        )

    results = (
        db.query(User, FacultyProfile)
        .outerjoin(
            FacultyProfile,
            FacultyProfile.user_id == User.id
        )
       .filter(
    User.role == "faculty",
    User.is_active == True
        )
        .order_by(User.full_name)
        .all()
    )

    return [
        {
            "id": user.id,
            "full_name": user.full_name,
            "email": user.email,
            "employee_id": profile.employee_id if profile else None,
            "department_id": profile.department_id if profile else None,
            "designation": profile.designation if profile else None
        }
        for user, profile in results
    ] 

@app.post("/departments")
def create_department(
    department: DepartmentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "admin":
        raise HTTPException(
            status_code=403,
            detail="Only administrators can create departments."
        )

    new_department = Department(
        name=department.name,
        code=department.code,
        description=department.description
    )

    db.add(new_department)

    try:
        db.commit()
        db.refresh(new_department)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=400,
            detail="Department name or code already exists."
        )

    return new_department

@app.put("/departments/{department_id}")
def update_department(
    department_id: int,
    department: DepartmentUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "admin":
        raise HTTPException(
            status_code=403,
            detail="Only administrators can update departments."
        )

    existing_department = db.query(Department).filter(
        Department.id == department_id
    ).first()

    if not existing_department:
        raise HTTPException(
            status_code=404,
            detail="Department not found."
        )

    update_data = department.model_dump(exclude_unset=True)

    if not update_data:
        raise HTTPException(
            status_code=400,
            detail="No changes provided."
        )

    for field, value in update_data.items():
        setattr(existing_department, field, value)

    try:
        db.commit()
        db.refresh(existing_department)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=400,
            detail="Department name or code already exists."
        )

    return existing_department


@app.delete("/departments/{department_id}")
def delete_department(
    department_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "admin":
        raise HTTPException(
            status_code=403,
            detail="Only administrators can delete departments."
        )

    department = db.query(Department).filter(
        Department.id == department_id
    ).first()

    if not department:
        raise HTTPException(
            status_code=404,
            detail="Department not found."
        )

    # Check existing relationships
    course_count = db.query(Course).filter(
        Course.department_id == department_id
    ).count()

    student_count = db.query(StudentProfile).filter(
        StudentProfile.department_id == department_id
    ).count()

    faculty_count = db.query(FacultyProfile).filter(
        FacultyProfile.department_id == department_id
    ).count()

    if course_count + student_count + faculty_count > 0:
        raise HTTPException(
            status_code=409,
            detail={
                "message": "Cannot delete department because it is being used.",
                "courses": course_count,
                "students": student_count,
                "faculty": faculty_count
            }
        )

    db.delete(department)
    db.commit()

    return {
        "message": "Department deleted successfully.",
        "id": department_id
    }
@app.delete("/students/{student_id}")
def deactivate_student(
    student_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin)
):
    student = db.query(User).filter(
        User.id == student_id,
        User.role == "student"
    ).first()

    if not student:
        raise HTTPException(
            status_code=404,
            detail="Student not found."
        )

    student.is_active = False

    db.commit()

    return {
        "message": "Student account deactivated successfully."
    }

# ==========================================
# EVENTS AND NOTIFICATIONS
# ==========================================

def send_notification(
    db: Session,
    roles: list,
    title: str,
    message: str,
    notification_type: str,
    related_id: int = None
):
    users = db.query(User).filter(
        User.role.in_(roles),
        User.is_active == True
    ).all()

    for user in users:
        db.add(Notification(
            user_id=user.id,
            title=title,
            message=message,
            notification_type=notification_type,
            related_id=related_id
        ))


@app.post("/events")
def create_event(
    title: str,
    description: str = "",
    event_date: date = None,
    event_time: time = None,
    venue: str = "",
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role not in ["admin", "faculty"]:
        raise HTTPException(
            status_code=403,
            detail="Only Admin and Faculty can create events."
        )

    if not event_date or not title.strip() or not venue.strip():
        raise HTTPException(
            status_code=400,
            detail="Title, date and venue are required."
        )

    event = Event(
        title=title,
        description=description,
        event_date=event_date,
        event_time=event_time,
        venue=venue,
        created_by=current_user.id
    )

    db.add(event)
    db.flush()

    send_notification(
        db,
        ["admin", "faculty", "student"],
        "New Campus Event",
        f"{title} has been announced.",
        "event",
        event.id
    )

    db.commit()
    db.refresh(event)

    return event


@app.get("/events")
def get_events(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return db.query(Event).filter(
        Event.is_active == True
    ).order_by(Event.event_date.desc()).all()


@app.post("/events/{event_id}/register")
def register_for_event(
    event_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "student":
        raise HTTPException(
            status_code=403,
            detail="Only students can register for events."
        )

    event = db.query(Event).filter(
        Event.id == event_id,
        Event.is_active == True
    ).first()

    if not event:
        raise HTTPException(
            status_code=404,
            detail="Event not found."
        )

    existing = db.query(EventRegistration).filter(
        EventRegistration.event_id == event_id,
        EventRegistration.student_id == current_user.id
    ).first()

    if existing:
        raise HTTPException(
            status_code=400,
            detail="You have already registered for this event."
        )

    registration = EventRegistration(
        event_id=event_id,
        student_id=current_user.id
    )

    db.add(registration)

    send_notification(
        db,
        ["admin", "faculty"],
        "New Event Registration",
        f"{current_user.full_name} registered for {event.title}.",
        "event_registration",
        event.id
    )

    db.commit()

    return {
        "message": "Successfully registered for the event."
    }


@app.get("/notifications")
def get_notifications(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return db.query(Notification).filter(
        Notification.user_id == current_user.id
    ).order_by(Notification.created_at.desc()).all()


@app.patch("/notifications/{notification_id}/read")
def mark_notification_read(
    notification_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    notification = db.query(Notification).filter(
        Notification.id == notification_id,
        Notification.user_id == current_user.id
    ).first()

    if not notification:
        raise HTTPException(
            status_code=404,
            detail="Notification not found."
        )

    notification.is_read = True
    db.commit()

    return {"message": "Notification marked as read."}


@app.patch("/notifications/read-all")
def mark_all_notifications_read(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    db.query(Notification).filter(
        Notification.user_id == current_user.id,
        Notification.is_read == False
    ).update({"is_read": True})

    db.commit()

    return {"message": "All notifications marked as read."}

class ProfileNameUpdate(BaseModel):
    full_name: str = Field(min_length=2, max_length=100)

    @field_validator("full_name")
    @classmethod
    def validate_full_name(cls, value):
        value = value.strip()
        if len(value) < 2:
            raise ValueError("Name must contain at least 2 characters.")
        return value


@app.patch("/users/me", response_model=UserResponse)
def update_my_profile(
    profile_data: ProfileNameUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    current_user.full_name = profile_data.full_name
    db.commit()
    db.refresh(current_user)

    return current_user
