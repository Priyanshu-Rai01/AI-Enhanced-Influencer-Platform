from flask import Flask

from flask_cors import CORS

from config import Config

from extensions import db

# =========================================
# CREATE FLASK APP
# =========================================

app = Flask(__name__)

# =========================================
# LOAD CONFIG
# =========================================

app.config.from_object(Config)

# =========================================
# ENABLE CORS
# =========================================

CORS(app)

# =========================================
# INITIALIZE DATABASE
# =========================================

db.init_app(app)

# =========================================
# IMPORT ROUTES
# =========================================

from routes.auth_routes import auth_bp
from routes.influencer_routes import influencer_bp
from routes.campaign_routes import campaign_bp
from routes.ai_routes import ai_bp

# =========================================
# REGISTER BLUEPRINTS
# =========================================

app.register_blueprint(auth_bp)

app.register_blueprint(influencer_bp)

app.register_blueprint(campaign_bp)

app.register_blueprint(ai_bp)

# =========================================
# HOME ROUTE
# =========================================

@app.route('/')
def home():

    return {

        "message":
        "AI Influencer Platform Backend Running"

    }

# =========================================
# RUN SERVER
# =========================================

if __name__ == '__main__':

    app.run(
        debug=True
    )