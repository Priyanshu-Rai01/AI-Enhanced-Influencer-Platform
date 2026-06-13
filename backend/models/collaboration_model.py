from extensions import db

class Collaboration(db.Model):

    __tablename__ = 'collaborations'

    id = db.Column(db.Integer, primary_key=True)
    influencer_id = db.Column(db.Integer, db.ForeignKey('influencers.id'), nullable=False)
    campaign_id = db.Column(db.Integer, db.ForeignKey('campaigns.id'), nullable=False)

    match_score = db.Column(db.String(50))
    collaboration_status = db.Column(db.String(50), default='Pending')  # Pending/Accepted/Declined

    invited_by = db.Column(db.Integer)   # brand user_id who sent invite
    invite_message = db.Column(db.Text)

    influencer = db.relationship('Influencer', backref='collaborations')
    campaign = db.relationship('Campaign', backref='collaborations')

    def to_dict(self):
        return {
            "id": self.id,
            "influencer_id": self.influencer_id,
            "campaign_id": self.campaign_id,
            "match_score": self.match_score,
            "collaboration_status": self.collaboration_status,
            "invited_by": self.invited_by,
            "invite_message": self.invite_message,
            "campaign_title": self.campaign.title if self.campaign else None,
            "influencer_name": self.influencer.user.full_name if self.influencer and self.influencer.user else None
        }