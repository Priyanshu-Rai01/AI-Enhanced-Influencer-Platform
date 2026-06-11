from flask import Blueprint
from flask import request
from flask import jsonify

from extensions import db

from models.influencer_model import Influencer

# =========================================
# BLUEPRINT
# =========================================

influencer_bp = Blueprint(
    'influencer',
    __name__
)

# =========================================
# ADD INFLUENCER
# =========================================

@influencer_bp.route(
    '/add_influencer',
    methods=['POST']
)
def add_influencer():

    data = request.get_json()

    influencer = Influencer(

        user_id=data['user_id'],

        category=data['category'],

        followers=data['followers'],

        engagement_rate=
        data['engagement_rate'],

        audience_demographics=
        data['audience_demographics'],

        previous_campaigns=
        data['previous_campaigns']

    )

    db.session.add(influencer)

    db.session.commit()

    return jsonify({

        "message":
        "Influencer Added Successfully"

    }), 201

# =========================================
# GET ALL INFLUENCERS
# =========================================

@influencer_bp.route(
    '/influencers',
    methods=['GET']
)
def get_all_influencers():

    influencers = Influencer.query.all()

    result = []

    for influencer in influencers:

        result.append(
            influencer.to_dict()
        )

    return jsonify(result), 200

# =========================================
# GET SINGLE INFLUENCER
# =========================================

@influencer_bp.route(
    '/influencer/<int:id>',
    methods=['GET']
)
def get_single_influencer(id):

    influencer = Influencer.query.get(id)

    if not influencer:

        return jsonify({

            "message":
            "Influencer Not Found"

        }), 404

    return jsonify(
        influencer.to_dict()
    ), 200

# =========================================
# DELETE INFLUENCER
# =========================================

@influencer_bp.route(
    '/delete_influencer/<int:id>',
    methods=['DELETE']
)
def delete_influencer(id):

    influencer = Influencer.query.get(id)

    if not influencer:

        return jsonify({

            "message":
            "Influencer Not Found"

        }), 404

    db.session.delete(influencer)

    db.session.commit()

    return jsonify({

        "message":
        "Influencer Deleted Successfully"

    }), 200