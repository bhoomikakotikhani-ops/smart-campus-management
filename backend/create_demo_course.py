from database import get_db
from models import Course, Enrollment

def main():
    generator = get_db()
    db = next(generator)

    try:
        faculty_id = 3
        student_id = 2

        course = Course(
            course_code="CSE501",
            course_name="Machine Learning",
            description="Introduction to Machine Learning",
            credits=4,
            faculty_id=faculty_id
        )

        db.add(course)
        db.flush()

        enrollment = Enrollment(
            student_id=student_id,
            course_id=course.id,
            status="active"
        )

        db.add(enrollment)
        db.commit()

        print("Demo course created successfully!")
        print("Course ID:", course.id)
        print("Faculty ID:", faculty_id)
        print("Enrolled Student ID:", student_id)

    except Exception as error:
        db.rollback()
        print("Error:", error)

    finally:
        generator.close()

if __name__ == "__main__":
    main()