from flask import Blueprint, request, jsonify
from firebase_config import db
import bcrypt
import uuid

auth_bp = Blueprint('auth', __name__)

# ---------- SIGNUP ----------
@auth_bp.route('/signup', methods=['POST'])
def signup():
    data = request.get_json()
    name=data.get('name')
    email = data.get('email')
    password = data.get('password')

    if not email or not password:
        return jsonify({'error': 'Email and password required'}), 400

    # Check if user already exists
    existing = db.collection('user_profiles').where('email', '==', email).stream()
    if any(existing):
        return jsonify({'error': 'Email already registered'}), 400

    hashed = bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()
    uid = str(uuid.uuid4())

    db.collection('user_profiles').document(uid).set({
        'name': name,
        'email': email,
        'password': hashed,
        'uid': uid
    })

    return jsonify({'message': 'User created', 'uid': uid,'name':name}), 201

# ---------- LOGIN ----------
@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')

    if not email or not password:
        return jsonify({'error': 'Email and password required'}), 400

    users = db.collection('user_profiles').where('email', '==', email).stream()
    user = next(users, None)

    if not user:
        return jsonify({'error': 'User not found'}), 404

    user_data = user.to_dict()
    if bcrypt.checkpw(password.encode(), user_data['password'].encode()):
        return jsonify({'message': 'Login successful', 'uid': user_data['uid'], 'name':user_data['name']})
    else:
        return jsonify({'error': 'Invalid password'}), 401