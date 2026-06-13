from flask import Blueprint, request, jsonify
from extensions import db
from models.collaboration_model import Collaboration
from models.notification_model import Notification

invite_bp = Blueprint('invite', __name__)

@invite_bp.route('/invite_influencer', methods=['POST'])
def invite_influencer():
    data = request.get_json()

    invite = Collaboration(
        influencer_id=data['influencer_id'],
        campaign_id=data['campaign_id'],
        collaboration_status='Pending',
        invited_by=data['invited_by'],
        invite_message=data.get('message', '')
    )

    db.session.add(invite)
    db.session.commit()

    notif = Notification(
        user_id=invite.influencer.user_id,
        message=f"You've been invited to collaborate on '{invite.campaign.title}'.",
        type='invite'
    )
    db.session.add(notif)
    db.session.commit()

    return jsonify({"message": "Invite Sent Successfully", "invite": invite.to_dict()}), 201


@invite_bp.route('/respond_invite/<int:id>', methods=['PUT'])
def respond_invite(id):
    data = request.get_json()  # { "status": "Accepted" / "Declined" }

    invite = Collaboration.query.get(id)
    if not invite:
        return jsonify({"message": "Invite Not Found"}), 404

    invite.collaboration_status = data['status']
    db.session.commit()

    if invite.invited_by:
        notif = Notification(
            user_id=invite.invited_by,
            message=f"{invite.influencer.user.full_name} {data['status'].lower()} your invite for '{invite.campaign.title}'.",
            type='invite_response'
        )
        db.session.add(notif)
        db.session.commit()

    return jsonify({"message": "Invite Updated Successfully"}), 200


@invite_bp.route('/my_invites/<int:user_id>', methods=['GET'])
def my_invites(user_id):
    from models.influencer_model import Influencer
    influencer = Influencer.query.filter_by(user_id=user_id).first()

    if not influencer:
        return jsonify([]), 200

    invites = Collaboration.query.filter_by(influencer_id=influencer.id).all()
    return jsonify([i.to_dict() for i in invites]), 200


@invite_bp.route('/campaign_invites/<int:campaign_id>', methods=['GET'])
def campaign_invites(campaign_id):
    invites = Collaboration.query.filter_by(campaign_id=campaign_id).all()
    return jsonify([i.to_dict() for i in invites]), 200