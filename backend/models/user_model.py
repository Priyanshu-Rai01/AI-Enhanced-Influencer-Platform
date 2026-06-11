from extensions import db

# =========================================
# USER MODEL
# =========================================

class User(db.Model):

    __tablename__ = 'users'

    # PRIMARY KEY

    id = db.Column(
        db.Integer,
        primary_key=True
    )

    # USER DETAILS

    full_name = db.Column(
        db.String(100),
        nullable=False
    )

    email = db.Column(
        db.String(100),
        unique=True,
        nullable=False
    )

    password = db.Column(
        db.String(255),
        nullable=False
    )

    role = db.Column(
        db.String(50),
        nullable=False
    )

    # =====================================
    # CONVERT TO JSON
    # =====================================

    def to_dict(self):

        return {
            "id": self.id,
            "full_name": self.full_name,
            "email": self.email,
            "role": self.role
        }