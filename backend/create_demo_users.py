
from getpass import getpass

from database import get_db
from models import User
from security import hash_password


def create_demo_user(db, role):
    print(f"\nCreate {role.upper()} account")

    full_name = input("Full name: ").strip()
    email = input("Email: ").strip().lower()
    password = getpass("Password (minimum 8 characters): ")

    if len(full_name) < 2:
        print("Name must contain at least 2 characters.")
        return

    if len(password) < 8:
        print("Password must contain at least 8 characters.")
        return

    existing = db.query(User).filter(
        User.email == email
    ).first()

    if existing:
        print("This email already exists.")
        return

    user = User(
        full_name=full_name,
        email=email,
        password_hash=hash_password(password),
        role=role,
        is_active=True
    )

    db.add(user)
    db.commit()

    print(f"{role.capitalize()} account created successfully.")


def main():
    db_generator = get_db()
    db = next(db_generator)

    try:
        create_demo_user(db, "admin")
        create_demo_user(db, "faculty")

    except Exception as error:
        db.rollback()
        print("Error:", error)

    finally:
        db_generator.close()


if __name__ == "__main__":
    main()
