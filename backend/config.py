import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    SECRET_KEY = os.getenv("SECRET_KEY")

    # Railway provides DATABASE_URL — fall back to local MySQL
    SQLALCHEMY_DATABASE_URI = os.getenv(
        "DATABASE_URL",
        "mysql://root:root@localhost/influence_ai"
    )

    SQLALCHEMY_TRACK_MODIFICATIONS = False