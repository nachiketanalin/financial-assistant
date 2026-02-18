from flask import Blueprint, request, jsonify
from firebase_config import db

offers_bp = Blueprint('offers', __name__)

@offers_bp.route('/schemes', methods=['GET'])
def schemes():
    try:
        schemes_ref = db.collection('schemes')
        docs = schemes_ref.stream()

        all_schemes = []
        for doc in docs:
            scheme_data = doc.to_dict()
            scheme_data['id'] = doc.id  # include document ID if needed
            all_schemes.append(scheme_data)
        return jsonify(all_schemes)
    except Exception as e:
        return jsonify({'error': str(e)}), 500
    
@offers_bp.route('/loans', methods=['GET'])
def loans():
    try:
        loans_ref = db.collection('loans')
        docs = loans_ref.stream()

        all_loans = []
        for doc in docs:
            scheme_data = doc.to_dict()
            scheme_data['id'] = doc.id  # include document ID if needed
            all_loans.append(scheme_data)
        return jsonify(all_loans)
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@offers_bp.route('/<uid>/<bid>/avail_loan/<lid>', methods=['GET'])
def avail_loans(uid,bid,lid):
    try:
        loan_doc = db.collection('loans').document(lid).get()
        if not loan_doc.exists:
            return {'error': 'Loan not found'}

        loan_data = loan_doc.to_dict()
        data={
            'outstanding_balance':loan_data['amount']*(1+loan_data['interest']/100)**(loan_data['tenure']/12),
            'type':loan_data['loan_type'],
            'tenure':loan_data['tenure'],
            'status': 'Pending',
            'premium':loan_data['amount']*(1+loan_data['interest']/100)**(loan_data['tenure']/12)/loan_data['tenure']

        }
        user_loan_ref = db.collection('user_profiles') \
            .document(uid) \
            .collection('business') \
            .document(bid) \
            .collection('loans') \
            .document()

        user_loan_ref.set(data)
        return jsonify({'message': "loan added"}), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500