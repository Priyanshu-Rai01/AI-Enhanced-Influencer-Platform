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

# =========================================
# AI CAMPAIGN BRIEF GENERATOR
# =========================================

@ai_bp.route('/generate_brief', methods=['POST'])
def generate_brief():
    data = request.get_json()

    title = data.get('title', 'Campaign')
    category = data.get('category', 'General')
    budget = data.get('budget', 0)

    brief = f'''
    Campaign Brief: {title}

    Category: {category}
    Budget: ₹{budget}

    Objective:
    Drive brand awareness and engagement through authentic
    {category.lower()} content tailored to the target audience.

    Deliverables:
    - 2 Instagram feed posts
    - 3 Instagram Stories
    - 1 Reel/Short-form video

    Content Guidelines:
    - Highlight key product/brand features naturally
    - Maintain authentic, relatable tone
    - Include campaign-specific hashtags and brand tags

    Timeline:
    Content to be delivered within 7 days of collaboration confirmation.
    '''

    return jsonify({"brief": brief}), 200


# =========================================
# AI CONTENT IDEA GENERATOR
# =========================================

@ai_bp.route('/generate_content_ideas', methods=['POST'])
def generate_content_ideas():
    data = request.get_json()
    niche = data.get('niche', 'General')

    ideas = [
        f"Behind-the-scenes look at a day in {niche}",
        f"Top 5 tips every {niche} enthusiast should know",
        f"Before vs After transformation in {niche}",
        f"Day-in-the-life vlog featuring {niche}",
        f"Myth-busting common misconceptions about {niche}",
        f"Unboxing/first impressions related to {niche}",
        f"Q&A session answering audience questions on {niche}"
    ]

    return jsonify({"ideas": random.sample(ideas, 4)}), 200