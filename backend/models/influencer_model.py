from extensions import db

# =========================================
# INFLUENCER MODEL
# =========================================

class Influencer(db.Model):

    __tablename__ = 'influencers'

    # PRIMARY KEY

    id = db.Column(
        db.Integer,
        primary_key=True
    )

    # FOREIGN KEY

    user_id = db.Column(
        db.Integer,
        db.ForeignKey('users.id'),
        nullable=False
    )

    # INFLUENCER DETAILS

    category = db.Column(
        db.String(100),
        nullable=False
    )

    followers = db.Column(
        db.Integer,
        nullable=False
    )

    engagement_rate = db.Column(
        db.Float,
        nullable=False
    )

    audience_demographics = db.Column(
        db.String(255)
    )

    previous_campaigns = db.Column(
        db.Integer,
        default=0
    )

    # =====================================
    # RELATIONSHIP
    # =====================================

    user = db.relationship(
        'User',
        backref='influencer_profile'
    )

    # =====================================
    # CONVERT TO JSON
    # =====================================

    def to_dict(self):

        return {

            "id": self.id,

            "user_id": self.user_id,

            "category": self.category,

            "followers": self.followers,

            "engagement_rate":
            self.engagement_rate,

            "audience_demographics":
            self.audience_demographics,

            "previous_campaigns":
            self.previous_campaigns
        }