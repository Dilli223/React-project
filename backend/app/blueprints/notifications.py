from flask import Blueprint, jsonify, request
from app.models import db, Notification
from app.middleware import require_auth

notifications_bp = Blueprint('notifications', __name__)

# 1. GET: Fetch Notifications
@notifications_bp.route('', methods=['GET'])
@require_auth()
def get_notifications():
    try:
        user = request.current_user
        notifications = Notification.query.filter_by(user_id=user.id).order_by(Notification.created_at.desc()).all()
        return jsonify([n.to_dict() for n in notifications]), 200
    except Exception as e:
        return jsonify({"error": f"Failed to retrieve notifications: {str(e)}"}), 500

# 2. PUT: Mark single notification as read
@notifications_bp.route('/<int:notification_id>/read', methods=['PUT'])
@require_auth()
def mark_as_read(notification_id):
    try:
        user = request.current_user
        n = Notification.query.filter_by(id=notification_id, user_id=user.id).first_or_404()
        n.is_read = True
        db.session.commit()
        return jsonify(n.to_dict()), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500

# 3. PUT: Mark all as read
@notifications_bp.route('/read-all', methods=['PUT'])
@require_auth()
def mark_all_as_read():
    try:
        user = request.current_user
        unread = Notification.query.filter_by(user_id=user.id, is_read=False).all()
        for n in unread:
            n.is_read = True
        db.session.commit()
        return jsonify({"message": f"Successfully marked {len(unread)} notifications as read"}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500
