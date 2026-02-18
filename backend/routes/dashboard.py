from flask import Blueprint, request, jsonify
from firebase_config import db
from datetime import datetime, timedelta,timezone
import pytz
import pandas as pd
import numpy as np

dashboard_bp = Blueprint('dashboard', __name__)


##########################BUSINESS DETAILS#####################################################################3
@dashboard_bp.route('/<uid>/get_business_details/<bid>', methods=['GET'])
def get_business_details(uid,bid):
    try:
        business_ref = db.collection('user_profiles').document(uid).collection('business').document(bid)
        business_doc = business_ref.get()

        if not business_doc.exists:
            return jsonify({'error': 'Business not found'}), 404
        business_data = business_doc.to_dict()

        return jsonify({'business': business_data}), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500


##################################TURNOVER############################################################
@dashboard_bp.route('/<uid>/get_turnover/<bid>', methods=['GET'])
def get_turnover(uid,bid):
    try:
        now = datetime.now(pytz.UTC)

        # Define Indian financial year range
        if now.month >= 4:  # April to December
            fy_start = datetime(now.year, 4, 1, tzinfo=pytz.UTC)
        else:  # January to March => belongs to previous FY
            fy_start = datetime(now.year - 1, 4, 1, tzinfo=pytz.UTC)

        # No need for an end date unless you want to cap it
        txns_ref = db.collection('user_profiles').document(uid).collection('business')\
            .document(bid).collection('transactions')

        query = txns_ref.where('type', '==', 'credit')
        txn_docs = query.stream()

        turnover = 0
        for doc in txn_docs:
            data = doc.to_dict()
            ts = data.get('date')
            if ts and ts >= fy_start:
                turnover += data.get('amount', 0)

        return jsonify({
            'turnover': turnover,
            'financial_year_start': fy_start.date().isoformat()
        }), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500

##################################PROFIT############################################################

@dashboard_bp.route('/<uid>/get_profit/<bid>', methods=['GET'])
def get_profit(uid,bid):
    try:
        now = datetime.now(pytz.UTC)

        # Define Indian financial year range
        if now.month >= 4:  # April to December
            fy_start = datetime(now.year, 4, 1, tzinfo=pytz.UTC)
        else:  # January to March => belongs to previous FY
            fy_start = datetime(now.year - 1, 4, 1, tzinfo=pytz.UTC)

        # No need for an end date unless you want to cap it
        txns_ref = db.collection('user_profiles').document(uid).collection('business')\
            .document(bid).collection('transactions')

        query = txns_ref.where('date', '>=', fy_start)
        txn_docs = query.stream()

        profit = 0
        for doc in txn_docs:
            data = doc.to_dict()
            type = data.get('type')
            if type=="credit":
                profit+=data.get('amount',0)
            elif type=="debit":
                profit-=data.get('amount',0)

        return jsonify({
            'profit': profit,
            'financial_year_start': fy_start.date().isoformat()
        }), 200

    except Exception as e:
        return jsonify({'error': str(e)}), 500

##################################LOAN############################################################

@dashboard_bp.route('/<uid>/get_loan_list/<bid>', methods=['GET'])
def get_loan_list(uid,bid):
    try:
        loans_ref = db.collection('user_profiles').document(uid).collection('business').document(bid).collection('loans')
        loans_docs = loans_ref.stream()

        results = []

        for loans_doc in loans_docs:
            loans_data = loans_doc.to_dict()
            outstanding = loans_data.get('outstanding_balance')
            type = loans_data.get('type')
            tenure=loans_data.get('tenure')
            status=loans_data.get('status')
            premium=loans_data.get('premium')
            results.append({
                'outstanding':round(outstanding,2),
                'type':type,
                'tenure':tenure,
                'status': status,
                'premium':round(premium,2)
            })

        return jsonify({'loans': results})

    except Exception as e:
        return jsonify({'error': str(e)}), 500
    

##################################LOAN############################################################

@dashboard_bp.route('/<uid>/get_license_list/<bid>', methods=['GET'])
def get_license_list(uid,bid):
    try:
        now = datetime.now(pytz.UTC)
        license_ref = db.collection('user_profiles').document(uid).collection('business').document(bid).collection('licenses')
        license_docs = license_ref.stream()

        results = []

        for license_doc in license_docs:
            license_data = license_doc.to_dict()
            license_id = license_doc.id
            name = license_data.get('name')
            expiry_date=license_data.get('expiry_date')
            status=""
            if expiry_date:
                if expiry_date < now:
                    status = "expired"
                elif expiry_date <= now + timedelta(days=30):
                    status = "expiring soon"
                else:
                    status = "active"
            results.append({
                'name':name,
                'expiry_date':expiry_date,
                'status':status
            })

        return jsonify({'licenses': results})

    except Exception as e:
        return jsonify({'error': str(e)}), 500
###################################HEALTHSCORE#######################################################
def get_transactions_df(uid: str, bid: str):

    # Navigate to: users/{uid}/businesses/{bid}/transactions
    txn_ref = db.collection("user_profiles").document(uid).collection("business").document(bid).collection("transactions")
    docs = txn_ref.stream()

    data = []
    for doc in docs:
        entry = doc.to_dict()
        data.append({
            "date": entry.get("date"),
            "loan": entry.get("loan", 0),
            "type": entry.get("type", "").lower(),
            "penalty": entry.get("penalty", 0),
            "amount": entry.get("amount", 0),
        })

    return pd.DataFrame(data)

def calculate_business_health(df: pd.DataFrame) -> float:
    if df.empty:
        return 0.0

    df = df.copy()
    df['date'] = pd.to_datetime(df['date'])
    df['amount'] = pd.to_numeric(df['amount'], errors='coerce').fillna(0)
    df['penalty'] = pd.to_numeric(df['penalty'], errors='coerce').fillna(0)
    df['loan'] = pd.to_numeric(df['loan'], errors='coerce').fillna(0)
    df['type'] = df['type'].str.lower()

    # Compute bank balance
    credits = df[df['type'] == 'credit']['amount'].sum()
    debits = df[df['type'] == 'debit']['amount'].sum()
    balance = credits - debits

    # Recency weight (newer = higher weight)
    max_date = df['date'].max()
    df['days_ago'] = (max_date - df['date']).dt.days
    df['recency_weight'] = 1 / (1 + df['days_ago'])  # recent = higher weight

    # Weighted penalties
    df['weighted_penalty'] = df['penalty'] * df['recency_weight']
    total_penalty = df['weighted_penalty'].sum()

    # Normalize values
    norm_balance = min(balance / 100000, 1)  # Cap at ₹1L
    norm_penalty = min(total_penalty / 10000, 1)  # Penalty above ₹10k is very bad

    # Final score (out of 100)
    score = (
        50 * norm_balance +  # 50% weight to bank balance
        30 * (1 - norm_penalty) +  # 30% weight to low penalties
        20 * (1 - df['days_ago'].mean() / 180)  # 20% to recency, max boost if recent
    )

    return int(min((round(np.clip(score, 0, 100), 2)*2),95)*10)


@dashboard_bp.route("/<uid>/health_score/<bid>", methods=["GET"])
def health_score(uid,bid):
    try:
        df = get_transactions_df(uid, bid)
        score = calculate_business_health(df)
        return jsonify({"health_score": score})
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    

@dashboard_bp.route("/<uid>/get_name", methods=["GET"])
def get_name(uid):
    try:
        user_doc = db.collection('user_profiles').document(uid).get()
        if user_doc.exists:
            user_data = user_doc.to_dict()
            return jsonify({"name": user_data.get('name')})
        else:
            return None
    except Exception as e:
        return jsonify({"error": str(e)}), 500