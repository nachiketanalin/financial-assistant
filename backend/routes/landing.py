from flask import Blueprint, request, jsonify
from firebase_config import db

landing_bp = Blueprint('landing', __name__)


@landing_bp.route('/<uid>/business_list',methods=['GET'])
def get_business_list(uid):
    #income #expense #name
    try:
        businesses_ref = db.collection('user_profiles').document(uid).collection('business')
        business_docs = businesses_ref.stream()

        results = []

        for business_doc in business_docs:
            business_data = business_doc.to_dict()
            business_id = business_doc.id

            # Initialize totals
            total_income = 0
            total_expense = 0

            # Fetch and process transactions
            txns_ref = businesses_ref.document(business_id).collection('transactions')
            txn_docs = txns_ref.stream()

            for txn_doc in txn_docs:
                txn = txn_doc.to_dict()
                txn_type = txn.get('type')
                amt = txn.get('amount', 0)

                if txn_type == 'credit':
                    total_income += amt
                elif txn_type == 'debit':
                    total_expense += amt

            results.append({
                'id': business_id,
                'name': business_data['name'],
                'total_income': total_income,
                'total_expense': total_expense
            })

        return jsonify({'businesses': results})

    except Exception as e:
        return jsonify({'error': str(e)}), 500