import os
from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from flask_migrate import Migrate
from dotenv import load_dotenv

load_dotenv()

db = SQLAlchemy()
migrate = Migrate()


def create_app():
    app = Flask(__name__)

    # Database configuration with PostgreSQL -> SQLite fallback
    database_url = os.getenv('DATABASE_URL', '')
    if database_url:
        app.config['SQLALCHEMY_DATABASE_URI'] = database_url
    else:
        # Fallback to SQLite for local development
        basedir = os.path.abspath(os.path.dirname(__file__))
        db_path = os.path.join(os.path.dirname(basedir), 'ipl_analytics.db')
        app.config['SQLALCHEMY_DATABASE_URI'] = f'sqlite:///{db_path}'

    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    app.config['SECRET_KEY'] = os.getenv('SECRET_KEY', 'dev-secret-key')
    app.config['MAX_CONTENT_LENGTH'] = 50 * 1024 * 1024  # 50MB max upload

    # Enable CORS for frontend
    CORS(app, resources={r"/api/*": {"origins": "*"}})

    # Initialize extensions
    db.init_app(app)
    migrate.init_app(app, db)

    with app.app_context():
        # Import and register blueprints
        from .routes.dashboard import dashboard_bp
        from .routes.players import players_bp
        from .routes.teams import teams_bp
        from .routes.venues import venues_bp
        from .routes.trends import trends_bp
        from .routes.predict import predict_bp
        from .routes.upload import upload_bp
        from .routes.filters import filters_bp

        app.register_blueprint(dashboard_bp)
        app.register_blueprint(players_bp)
        app.register_blueprint(teams_bp)
        app.register_blueprint(venues_bp)
        app.register_blueprint(trends_bp)
        app.register_blueprint(predict_bp)
        app.register_blueprint(upload_bp)
        app.register_blueprint(filters_bp)

        # Create tables
        db.create_all()

    @app.route('/api/health')
    def health():
        return {'status': 'ok', 'message': 'IPL Analytics API is running'}

    return app
