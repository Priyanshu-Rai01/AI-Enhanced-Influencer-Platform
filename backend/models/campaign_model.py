from extensions import db

# =========================================
# CAMPAIGN MODEL
# =========================================

class Campaign(db.Model):

    __tablename__ = 'campaigns'

    # PRIMARY KEY

    id = db.Column(
        db.Integer,
        primary_key=True
    )

    # CAMPAIGN DETAILS

    brand_name = db.Column(
        db.String(100),
        nullable=False
    )

    title = db.Column(
        db.String(150),
        nullable=False
    )

    category = db.Column(
        db.String(100),
        nullable=False
    )

    budget = db.Column(
        db.Float,
        nullable=False
    )

    description = db.Column(
        db.Text,
        nullable=False
    )

    status = db.Column(
        db.String(50),
        default='Active'
    )

    # =====================================
    # CONVERT TO JSON
    # =====================================

    def to_dict(self):

        return {

            "id": self.id,

            "brand_name":
            self.brand_name,

            "title":
            self.title,

            "category":
            self.category,

            "budget":
            self.budget,

            "description":
            self.description,

            "status":
            self.status
        }