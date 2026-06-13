from extensions import db
from datetime import datetime

class Application(db.Model):

    __tablename__ = 'applications'

    id = db.Column(db.Integer, primary_key=True)
    campaign_id = db.Column(db.Integer, db.ForeignKey('campaigns.id'), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)

    niche = db.Column(db.String(100))
    followers = db.Column(db.Integer)
    platforms = db.Column(db.String(255))
    rate_card = db.Column(db.String(255))
    portfolio_link = db.Column(db.String(255))
    status = db.Column(db.String(50), default='Pending')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    campaign = db.relationship('Campaign', backref='applications')
    user = db.relationship('User', backref='applications')

    def to_dict(self):
        return {
            "id": self.id,
            "campaign_id": self.campaign_id,
            "campaign_title": self.campaign.title if self.campaign else None,
            "user_id": self.user_id,
            "applicant_name": self.user.full_name if self.user else None,
            "niche": self.niche,
            "followers": self.followers,
            "platforms": self.platforms,
            "rate_card": self.rate_card,
            "portfolio_link": self.portfolio_link,
            "status": self.status,
            "created_at": self.created_at.isoformat() if self.created_at else None
        }