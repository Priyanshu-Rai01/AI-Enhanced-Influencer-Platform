from flask import Blueprint
from flask import request
from flask import jsonify

import random

import numpy as np

import joblib

# =========================================
# BLUEPRINT
# =========================================

ai_bp = Blueprint(
    'ai',
    __name__
)

# =========================================
# LOAD KNN MODEL
# =========================================

model = joblib.load(
    'ml/knn_model.pkl'
)

# =========================================
# AI MATCH PREDICTION
# =========================================

@ai_bp.route(
    '/predict_match',
    methods=['POST']
)
def predict_match():

    data = request.get_json()

    followers = data['followers']

    engagement = data['engagement_rate']

    previous_campaigns = data['previous_campaigns']

    # PREPARE INPUT

    input_data = np.array([[
        followers,
        engagement,
        previous_campaigns
    ]])

    # PREDICTION

    prediction = model.predict(input_data)

    # LABELS

    labels = {

        0: "Low Match ❌",

        1: "Moderate Match ⚡",

        2: "Strong Match ✅"
    }

    result = labels[int(prediction[0])]

    return jsonify({

        "prediction":
        result

    }), 200

# =========================================
# AI CAPTION GENERATOR
# =========================================

@ai_bp.route(
    '/generate_caption',
    methods=['POST']
)
def generate_caption():

    captions = [

        "Excited to collaborate with this amazing brand and create engaging content for our audience! 🚀",

        "Bringing creativity and storytelling together for this exciting campaign collaboration! ✨",

        "Proud to partner with innovative brands to deliver authentic audience-focused content! 🔥",

        "Creating impactful campaigns with engaging influencer storytelling! 🎯"

    ]

    generated_caption =random.choice(captions)

    return jsonify({

        "caption":
        generated_caption

    }), 200

# =========================================
# AI PROPOSAL GENERATOR
# =========================================

@ai_bp.route(
    '/generate_proposal',
    methods=['POST']
)
def generate_proposal():

    data = request.get_json()

    brand_name = data['brand_name']

    campaign_goal = data['campaign_goal']

    proposal = f'''

    Hello {brand_name},

    I am excited about the opportunity
    to collaborate on your campaign.

    Based on your campaign goal:

    \"{campaign_goal}\"

    I can create engaging content,
    audience-focused promotions,
    and impactful storytelling
    to maximize campaign reach.

    Looking forward to collaborating.

    Regards,
    Influencer

    '''

    return jsonify({

        "proposal":
        proposal

    }), 200