from flask import Flask, jsonify, request, send_from_directory
# import pandas as pd
# import matplotlib.pyplot as plt
# import os
# import uuid
# from datetime import datetime
from flask_cors import CORS 
from routes.auth import auth_bp
from routes.dashboard import dashboard_bp
from routes.landing import landing_bp


app = Flask(__name__, static_folder='static')
CORS(app)
app.register_blueprint(auth_bp)
app.register_blueprint(landing_bp)
app.register_blueprint(dashboard_bp)


if __name__ == '__main__':
    app.run(debug=True)
