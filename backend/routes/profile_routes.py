import json
from flask import Blueprint, request, jsonify
from extensions import db
from models.user_model import User
from models.influencer_model import Influencer

profile_bp = Blueprint('profile', __name__)

@profile_bp.route('/profile/<int:user_id>', methods=['GET'])
def get_profile(user_id):
    user = User.query.get(user_id)
    if not user:
        return jsonify({"message": "User Not Found"}), 404

    profile = user.to_dict()
    influencer = Influencer.query.filter_by(user_id=user_id).first()

    if influencer:
        profile.update(influencer.to_dict())
    else:
        profile.update({
            "category": None, "followers": 0, "engagement_rate": 0,
            "previous_campaigns": 0, "experience": None,
            "instagram_followers": 0, "youtube_followers": 0, "tiktok_followers": 0,
            "skills": [], "recent_collaborations": [], "portfolio_link": None
        })

    return jsonify(profile), 200


@profile_bp.route('/update_profile/<int:user_id>', methods=['PUT'])
def update_profile(user_id):
    data = request.get_json()
    user = User.query.get(user_id)

    if not user:
        return jsonify({"message": "User Not Found"}), 404

    # USER FIELDS
    user.full_name = data.get('full_name', user.full_name)
    user.bio = data.get('bio', user.bio)
    user.location = data.get('location', user.location)
    user.profile_pic = data.get('profile_pic', user.profile_pic)

    # INFLUENCER FIELDS (create if missing)
    influencer = Influencer.query.filter_by(user_id=user_id).first()

    if not influencer:
        influencer = Influencer(
            user_id=user_id,
            category=data.get('category', 'General'),
            followers=data.get('followers', 0),
            engagement_rate=data.get('engagement_rate', 0.0),
            previous_campaigns=0
        )
        db.session.add(influencer)

    influencer.category = data.get('category', influencer.category)
    influencer.followers = data.get('followers', influencer.followers)
    influencer.engagement_rate = data.get('engagement_rate', influencer.engagement_rate)
    influencer.experience = data.get('experience', influencer.experience)
    influencer.location = data.get('location', influencer.location)
    influencer.instagram_followers = data.get('instagram_followers', influencer.instagram_followers)
    influencer.youtube_followers = data.get('youtube_followers', influencer.youtube_followers)
    influencer.tiktok_followers = data.get('tiktok_followers', influencer.tiktok_followers)
    influencer.portfolio_link = data.get('portfolio_link', influencer.portfolio_link)

    if 'skills' in data:
        influencer.skills = ','.join(data['skills']) if isinstance(data['skills'], list) else data['skills']

    if 'recent_collaborations' in data:
        influencer.recent_collaborations = json.dumps(data['recent_collaborations'])

    db.session.commit()

    return jsonify({"message": "Profile Updated Successfully"}), 200