from flask import Blueprint
from flask import request
from flask import jsonify

from extensions import db

from models.user_model import User

# =========================================
# BLUEPRINT
# =========================================

auth_bp = Blueprint(
    'auth',
    __name__
)

# =========================================
# REGISTER API
# =========================================

@auth_bp.route(
    '/register',
    methods=['POST']
)
def register():

    data = request.get_json()

    # CHECK EMAIL EXISTS

    existing_user = User.query.filter_by(
        email=data['email']
    ).first()

    if existing_user:

        return jsonify({
            "message":
            "Email already exists"
        }), 400

    # CREATE USER

    new_user = User(

        full_name=data['full_name'],

        email=data['email'],

        password=data['password'],

        role=data['role']

    )

    db.session.add(new_user)

    db.session.commit()

    return jsonify({

        "message":
        "User Registered Successfully"

    }), 201

# =========================================
# LOGIN API
# =========================================

@auth_bp.route(
    '/login',
    methods=['POST']
)
def login():

    data = request.get_json()

    user = User.query.filter_by(

        email=data['email'],
        password=data['password']

    ).first()

    if user:

        return jsonify({

            "message":
            "Login Successful",

            "user":
            user.to_dict()

        }), 200

    return jsonify({

        "message":
        "Invalid Email or Password"

    }), 401