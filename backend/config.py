import os
from dotenv import load_dotenv

load_dotenv()
class Config:

    SECRET_KEY = os.getenv("SECRET_KEY")

    # MySQL Database Connection

    SQLALCHEMY_DATABASE_URI = \
    "mysql://root:root@localhost/influence_ai"

    # Disable Modification Tracking

    SQLALCHEMY_TRACK_MODIFICATIONS = False