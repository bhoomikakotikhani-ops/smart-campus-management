
from getpass import getpass

from database import SessionLocal
from models import User
from security import hash_password


db = SessionLocal()

try:
    existing_admin = db.query(User).filter(
        User.role == "admin"
    ).first()

    if existing_admin:
        print(f"An Admin account already exists: {existing_admin.email}")
    else:
        full_name = input("Enter Admin full name: ").strip()
        email = input("Enter Admin email: ").strip().lower()
        password = getpass("Enter Admin password: ")
        confirm_password = getpass("Confirm Admin password: ")

        if not full_name or not email or not password:
            print("All fields are required.")
        elif password != confirm_password:
            print("Passwords do not match.")
        elif db.query(User).filter(User.email == email).first():
            print("This email is already registered.")
        else:
            admin = User(
                full_name=full_name,
                email=email,
                password_hash=hash_password(password),
                role="admin",
                is_active=True
            )

            db.add(admin)
            db.commit()

            print("Admin account created successfully!")

except Exception as error:
    db.rollback()
    print("Admin creation failed:", error)

finally:
    db.close()
