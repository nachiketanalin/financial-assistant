from flask import Blueprint, request, jsonify
from firebase_config import db
import datetime
import uuid

expense_bp = Blueprint('expense', __name__)

# ---------- ADD EXPENSE ----------
@expense_bp.route('/add-expense', methods=['POST'])
def add_expense():
    data = request.get_json()
    uid = data.get('uid')
    amount = data.get('amount')
    category = data.get('category')
    description = data.get('description')
    timestamp = data.get('timestamp')  # optional

    if not uid or not amount or not category:
        return jsonify({'error': 'uid, amount, and category are required'}), 400

    expense_id = str(uuid.uuid4())

    expense_data = {
        'expense_id': expense_id,
        'uid': uid,
        'amount': float(amount),
        'category': category,
        'description': description or '',
        'timestamp': timestamp or datetime.datetime.utcnow().isoformat()
    }

    db.collection('expenses').document(expense_id).set(expense_data)

    return jsonify({'message': 'Expense added', 'expense_id': expense_id}), 201

# ---------- GET EXPENSES ----------
@expense_bp.route('/get-expenses/<uid>', methods=['GET'])
def get_expenses(uid):
    expenses_ref = db.collection('expenses').where('uid', '==', uid).stream()
    expenses = [doc.to_dict() for doc in expenses_ref]
    return jsonify({'expenses': expenses})
