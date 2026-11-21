
from database import engine

try:
    with engine.connect() as connection:
        print("PostgreSQL connection successful!")
        print("Smart Campus database is connected.")
except Exception as error:
    print("Database connection failed.")
    print("Error:", error)
