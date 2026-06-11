from flask import Blueprint
from flask import request
from flask import jsonify

from extensions import db

from models.campaign_model import Campaign

# =========================================
# BLUEPRINT
# =========================================

campaign_bp = Blueprint(
    'campaign',
    __name__
)

# =========================================
# CREATE CAMPAIGN
# =========================================

@campaign_bp.route(
    '/create_campaign',
    methods=['POST']
)
def create_campaign():

    data = request.get_json()

    campaign = Campaign(

        brand_name=data['brand_name'],

        title=data['title'],

        category=data['category'],

        budget=data['budget'],

        description=data['description'],

        status='Active'

    )

    db.session.add(campaign)

    db.session.commit()

    return jsonify({

        "message":
        "Campaign Created Successfully"

    }), 201

# =========================================
# GET ALL CAMPAIGNS
# =========================================

@campaign_bp.route(
    '/campaigns',
    methods=['GET']
)
def get_campaigns():

    campaigns = Campaign.query.all()

    result = []

    for campaign in campaigns:

        result.append(
            campaign.to_dict()
        )

    return jsonify(result), 200

# =========================================
# GET SINGLE CAMPAIGN
# =========================================

@campaign_bp.route(
    '/campaign/<int:id>',
    methods=['GET']
)
def get_single_campaign(id):

    campaign = Campaign.query.get(id)

    if not campaign:

        return jsonify({

            "message":
            "Campaign Not Found"

        }), 404

    return jsonify(
        campaign.to_dict()
    ), 200

# =========================================
# DELETE CAMPAIGN
# =========================================

@campaign_bp.route(
    '/delete_campaign/<int:id>',
    methods=['DELETE']
)
def delete_campaign(id):

    campaign = Campaign.query.get(id)

    if not campaign:

        return jsonify({

            "message":
            "Campaign Not Found"

        }), 404

    db.session.delete(campaign)

    db.session.commit()

    return jsonify({

        "message":
        "Campaign Deleted Successfully"

    }), 200