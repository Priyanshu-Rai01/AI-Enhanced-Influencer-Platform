from flask import Flask
from flask_cors import CORS
from config import Config
from extensions import db

app = Flask(__name__)
app.config.from_object(Config)
CORS(app)
db.init_app(app)

from routes.auth_routes import auth_bp
from routes.influencer_routes import influencer_bp
from routes.campaign_routes import campaign_bp
from routes.ai_routes import ai_bp
from routes.application_routes import application_bp
from routes.invite_routes import invite_bp
from routes.profile_routes import profile_bp
from routes.notification_routes import notification_bp

app.register_blueprint(auth_bp)
app.register_blueprint(influencer_bp)
app.register_blueprint(campaign_bp)
app.register_blueprint(ai_bp)
app.register_blueprint(application_bp)
app.register_blueprint(invite_bp)
app.register_blueprint(profile_bp)
app.register_blueprint(notification_bp)

# Auto-create tables on startup
with app.app_context():
    db.create_all()

@app.route('/')
def home():
    return {"message": "AI Influencer Platform Backend Running"}

if __name__ == '__main__':
    app.run(debug=True)