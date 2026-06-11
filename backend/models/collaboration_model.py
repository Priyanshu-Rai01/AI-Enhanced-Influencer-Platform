from extensions import db

# =========================================
# COLLABORATION MODEL
# =========================================

class Collaboration(db.Model):

    __tablename__ = 'collaborations'

    # PRIMARY KEY

    id = db.Column(
        db.Integer,
        primary_key=True
    )

    # FOREIGN KEYS

    influencer_id = db.Column(
        db.Integer,
        db.ForeignKey('influencers.id'),
        nullable=False
    )

    campaign_id = db.Column(
        db.Integer,
        db.ForeignKey('campaigns.id'),
        nullable=False
    )

    # MATCH DETAILS

    match_score = db.Column(
        db.String(50)
    )

    collaboration_status = db.Column(
        db.String(50),
        default='Pending'
    )

    # =====================================
    # RELATIONSHIPS
    # =====================================

    influencer = db.relationship(
        'Influencer',
        backref='collaborations'
    )

    campaign = db.relationship(
        'Campaign',
        backref='collaborations'
    )

    # =====================================
    # CONVERT TO JSON
    # =====================================

    def to_dict(self):

        return {

            "id": self.id,

            "influencer_id":
            self.influencer_id,

            "campaign_id":
            self.campaign_id,

            "match_score":
            self.match_score,

            "collaboration_status":
            self.collaboration_status
        }