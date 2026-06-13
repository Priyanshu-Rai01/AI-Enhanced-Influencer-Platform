from extensions import db

class Influencer(db.Model):

    __tablename__ = 'influencers'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)

    category = db.Column(db.String(100), nullable=False)
    followers = db.Column(db.Integer, nullable=False)
    engagement_rate = db.Column(db.Float, nullable=False)
    audience_demographics = db.Column(db.String(255))
    previous_campaigns = db.Column(db.Integer, default=0)

    experience = db.Column(db.String(100))
    instagram_followers = db.Column(db.Integer, default=0)
    youtube_followers = db.Column(db.Integer, default=0)
    tiktok_followers = db.Column(db.Integer, default=0)
    skills = db.Column(db.Text)                 # comma-separated
    recent_collaborations = db.Column(db.Text)  # JSON string
    portfolio_link = db.Column(db.String(255))
    location = db.Column(db.String(150))

    user = db.relationship('User', backref='influencer_profile')

    def to_dict(self):
        import json
        return {
            "id": self.id,
            "user_id": self.user_id,
            "category": self.category,
            "followers": self.followers,
            "engagement_rate": self.engagement_rate,
            "audience_demographics": self.audience_demographics,
            "previous_campaigns": self.previous_campaigns,
            "experience": self.experience,
            "instagram_followers": self.instagram_followers,
            "youtube_followers": self.youtube_followers,
            "tiktok_followers": self.tiktok_followers,
            "skills": self.skills.split(',') if self.skills else [],
            "recent_collaborations": json.loads(self.recent_collaborations) if self.recent_collaborations else [],
            "portfolio_link": self.portfolio_link,
            "location": self.location,
            "full_name": self.user.full_name if self.user else None,
            "profile_pic": self.user.profile_pic if self.user else None
        }