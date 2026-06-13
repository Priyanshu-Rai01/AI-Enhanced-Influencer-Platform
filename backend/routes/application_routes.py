from flask import Blueprint, request, jsonify
from extensions import db
from models.application_model import Application
from models.notification_model import Notification

application_bp = Blueprint('application', __name__)

@application_bp.route('/apply_campaign', methods=['POST'])
def apply_campaign():
    data = request.get_json()

    application = Application(
        campaign_id=data['campaign_id'],
        user_id=data['user_id'],
        niche=data.get('niche'),
        followers=data.get('followers'),
        platforms=data.get('platforms'),
        rate_card=data.get('rate_card'),
        portfolio_link=data.get('portfolio_link'),
        status='Pending'
    )

    db.session.add(application)
    db.session.commit()

    return jsonify({"message": "Application Submitted Successfully", "application": application.to_dict()}), 201


@application_bp.route('/campaign_applications/<int:campaign_id>', methods=['GET'])
def campaign_applications(campaign_id):
    apps = Application.query.filter_by(campaign_id=campaign_id).all()
    return jsonify([a.to_dict() for a in apps]), 200


@application_bp.route('/my_applications/<int:user_id>', methods=['GET'])
def my_applications(user_id):
    apps = Application.query.filter_by(user_id=user_id).all()
    return jsonify([a.to_dict() for a in apps]), 200


@application_bp.route('/update_application/<int:id>', methods=['PUT'])
def update_application(id):
    data = request.get_json()
    application = Application.query.get(id)

    if not application:
        return jsonify({"message": "Application Not Found"}), 404

    application.status = data['status']
    db.session.commit()

    notif = Notification(
        user_id=application.user_id,
        message=f"Your application for '{application.campaign.title}' was {application.status}.",
        type='application_update'
    )
    db.session.add(notif)
    db.session.commit()

    return jsonify({"message": "Application Updated Successfully"}), 200