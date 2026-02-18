import firebase_admin
from firebase_admin import credentials, firestore
from firebase_config import db
import uuid
import random
from datetime import datetime, timedelta

LICENSE_NAMES = [
    "FSSAI", "GSTIN", "Udyam Registration", "Shops and Establishments Act",
    "Trade License", "Professional Tax", "Factory License", "Drug License", "Fire Safety Certificate"
]

CREDIT_CATEGORIES = [
    "Customer Payment", "Loan Disbursement", "Investor Funding", "Refund Received",
    "Government Subsidy", "Advance from Client"
]

DEBIT_CATEGORIES = [
    "Vendor Payment", "Employee Salary", "Distributor Commission", "Loan Repayment",
    "Utility Bills", "Rent", "GST Payment", "Purchase Inventory"
]

def get_transaction_category(txn_type):
    if txn_type == "credit":
        return random.choice(CREDIT_CATEGORIES)
    elif txn_type == "debit":
        return random.choice(DEBIT_CATEGORIES)
    else:
        return "Other"


def get_license_status(expiry_date):
    today = datetime.now()
    delta_days = (expiry_date - today).days

    if delta_days > 60:
        return "Active"
    elif 0 < delta_days <= 60:
        return "Expiring Soon"
    else:
        return "Expired"

def generate_licenses(num_licenses=3):
    licenses = []
    used_names = set()

    for _ in range(num_licenses):
        while True:
            name = random.choice(LICENSE_NAMES)
            if name not in used_names:
                used_names.add(name)
                break

        expiry_date = datetime.now() + timedelta(days=random.randint(-180, 365))
        status = get_license_status(expiry_date)

        license = {
            "name": name,
            "expiry_date": expiry_date,
            "status": status
        }
        licenses.append(license)

    return licenses

# === Business Name & Industry Generator ===
def generate_indian_business_name_and_industry():
    name_prefixes = [
        "Shree", "Sri", "Bharat", "Gupta", "Kumar", "Mehta", "Vinay",
        "Lakshmi", "Chawla", "Sharma", "Verma", "Agarwal", "Joshi", "Desai", "Ramesh"
    ]

    business_types = {
        "Traders": "Wholesale",
        "Textiles": "Textile Manufacturing",
        "Garments": "Apparel",
        "Electricals": "Electronics & Appliances",
        "Stores": "General Retail",
        "Pharmacy": "Healthcare",
        "Plastics": "Plastic Manufacturing",
        "Agro Services": "Agriculture",
        "Distributors": "Distribution",
        "Hardware": "Construction & Tools",
        "Bakers": "Food & Bakery",
        "Decorators": "Event Management",
        "Electronics": "Consumer Electronics",
        "Fabrics": "Textile",
        "Suppliers": "B2B Supplies"
    }

    suffixes = ["", "& Sons", "& Co.", "LLP", "Industries", "Exports"]

    prefix = random.choice(name_prefixes)
    business_type = random.choice(list(business_types.keys()))
    suffix = random.choice(suffixes)

    business_name = f"{prefix} {business_type} {suffix}".strip()
    industry = business_types[business_type]

    return business_name, industry

# === Sample Loan Type Generator ===
def generate_loan_type():
    return random.choice(["Business Loan", "Working Capital", "Machinery Loan", "Personal Loan", "Gold Loan"])

def generate_collateral():
    return random.choice(["Gold", "Land Document", "None", "Vehicle RC", "Property Papers"])

def generate_loan_status():
    return random.choice(["active", "pending", "overdue"])

def generate_transactions_over_years(total_years=3, min_per_day=2, max_per_day=6):
    today = datetime.now()
    start_date = today - timedelta(days=total_years * 365)

    current_date = start_date
    transactions = []

    while current_date <= today:
        num_txns_today = random.randint(min_per_day, max_per_day)
        for _ in range(num_txns_today):
            txn_type = random.choices(["debit", "credit"], weights=[65, 35])[0]
            amount = (
                random.randint(500, 5000) if txn_type == "debit"
                else random.randint(1000, 15000)
            )
            category = get_transaction_category(txn_type)
            txn = {
                "type": txn_type,
                "amount": amount,
                "date": current_date + timedelta(
                    minutes=random.randint(0, 1440)
                ),  # random time of day
                "transaction_id": str(uuid.uuid4()),
                "loan": random.random() < 0.08,
                "penalty": random.random() < 0.03,
                "category": category
            }
            transactions.append(txn)

        current_date += timedelta(days=1)

    print(f"Generated {len(transactions)} transactions over {total_years} years")
    return transactions

def calculate_emi(principal, rate_annual, tenure_months):
    r = rate_annual / (12 * 100)  # monthly interest
    emi = (principal * r * (1 + r)**tenure_months) / ((1 + r)**tenure_months - 1)
    return round(emi, 2)

# === Seeding Function ===
def seed_data_for_user(user_id):
    business_id = str(uuid.uuid4())
    business_name, industry = generate_indian_business_name_and_industry()
    business_ref = db.collection("user_profiles").document(user_id).collection("business").document(business_id)

    # Create Business
    business_data = {
        "name": business_name,
        "industry": industry,
        "isActive": True,
        "createdAt": firestore.SERVER_TIMESTAMP
    }
    business_ref.set(business_data)
    print(f"✅ Created business for {user_id}: {business_name}")

    # Create Loans
    loans_ref = business_ref.collection("loans")
    for _ in range(3):
        amount = random.randint(50000, 500000)
        interest = round(random.uniform(8.0, 18.0), 2)
        tenure = random.choice([6, 12, 24, 36])
        start_date = datetime.now() - timedelta(days=random.randint(10, 300))
        monthly_interest = interest / 12 / 100
        emi = int((amount * monthly_interest * (1 + monthly_interest)**tenure) / ((1 + monthly_interest)**tenure - 1))

        loan_data = {
            "type": generate_loan_type(),
            "amount": amount,
            "interest": interest,
            "start_date": start_date,
            "tenure": tenure,
            "premium": calculate_emi(amount, interest, tenure),
            "outstanding_balance": int(amount * random.uniform(0.3, 0.9)),
            "collateral": generate_collateral(),
            "status": generate_loan_status()
        }
        loans_ref.add(loan_data)
    print("✅ Added 3 loans")

    # Create Transactions
    transactions = generate_transactions_over_years(total_years=3)
    transactions_ref = business_ref.collection("transactions")
    batch = db.batch()
    for i, txn in enumerate(transactions):
        doc_ref = transactions_ref.document()
        batch.set(doc_ref, txn)

        if (i + 1) % 500 == 0:  # Firestore batch write limit
            batch.commit()
            batch = db.batch()

    batch.commit()
    print(f"✅ Added {len(transactions)} long-term transactions")

    # Step 4: Add Business Licenses
    licenses_ref = business_ref.collection("licenses")
    licenses = generate_licenses(num_licenses=3)

    for license in licenses:
        licenses_ref.add(license)

    print(f"✅ Added {len(licenses)} licenses for business")


# === Main Execution ===
def main():
    user_profiles_ref = db.collection("user_profiles")
    users = user_profiles_ref.stream()

    for user_doc in users:
        user_id = user_doc.id
        print(f"--- Seeding data for user: {user_id} ---")
        seed_data_for_user(user_id)

if __name__ == "__main__":
    main()