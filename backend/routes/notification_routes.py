from flask import Blueprint, jsonify
from extensions import db
from models.notification_model import Notification

notification_bp = Blueprint('notification', __name__)

@notification_bp.route('/notifications/<int:user_id>', methods=['GET'])
def get_notifications(user_id):
    notifs = Notification.query.filter_by(user_id=user_id).order_by(Notification.created_at.desc()).all()
    return jsonify([n.to_dict() for n in notifs]), 200


@notification_bp.route('/mark_read/<int:id>', methods=['PUT'])
def mark_read(id):
    notif = Notification.query.get(id)
    if not notif:
        return jsonify({"message": "Notification Not Found"}), 404

    notif.is_read = True
    db.session.commit()
    return jsonify({"message": "Marked as Read"}), 200