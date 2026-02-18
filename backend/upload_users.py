from firebase_config import db
from datetime import datetime
from firebase_admin import auth

# Define users and their multiple loans
users = [
    {
        "email": "amit.verma@gmail.com",
        "password": "amit1234",
        "display_name": "Amit Verma",
        "company_name": "Verma Traders",
        "gst_number": "29ABCDE1234F1Z5",
        "company_type": "small",
        "company_product": "Handcrafted Furniture",
        "location": {
            "city": "Bengaluru",
            "state": "Karnataka",
            "country": "India"
        },
        "loans": [
            {
                "amount_left": 125000.0,
                "installment": 5000,
                "premium": 150000.0,
                "interest": 10.5,
                "tenure": 36,
                "created_at": datetime(2025, 7, 1)
            },
            {
                "amount_left": 50000.0,
                "installment": 2500,
                "premium": 60000.0,
                "interest": 9.5,
                "tenure": 12,
                "created_at": datetime(2025, 5, 1)
            }
        ]
    },
    {
        "email": "sara.khan@gmail.com",
        "password": "sara1234",
        "display_name": "Sara Khan",
        "company_name": "Khan Organic Exports",
        "gst_number": "27AAACX7890P1Z6",
        "company_type": "medium",
        "company_product": "Organic Spices",
        "location": {
            "city": "Mumbai",
            "state": "Maharashtra",
            "country": "India"
        },
        "loans": [
            {
                "amount_left": 85000.0,
                "installment": 4250,
                "premium": 100000.0,
                "interest": 9.0,
                "tenure": 24,
                "created_at": datetime(2025, 6, 15)
            }
        ]
    },
    {
        "email": "ravi.patel@gmail.com",
        "password": "ravi1234",
        "display_name": "Ravi Patel",
        "company_name": "Patel Textiles",
        "gst_number": "24AABCP1234E1Z8",
        "company_type": "small",
        "company_product": "Cotton Fabrics",
        "location": {
            "city": "Ahmedabad",
            "state": "Gujarat",
            "country": "India"
        },
        "loans": [
            {
                "amount_left": 300000.0,
                "installment": 10000,
                "premium": 350000.0,
                "interest": 11.2,
                "tenure": 48,
                "created_at": datetime(2025, 5, 10)
            },
            {
                "amount_left": 200000.0,
                "installment": 8000,
                "premium": 220000.0,
                "interest": 10.0,
                "tenure": 30,
                "created_at": datetime(2025, 4, 1)
            }
        ]
    }
]

# Create users and add profiles and multiple loans
for user in users:
    try:
        created_user = auth.create_user(
            email=user["email"],
            password=user["password"],
            display_name=user["display_name"]
        )
        uid = created_user.uid
        print(f"✅ Created Auth user: {uid} ({user['email']})")

        # Create Firestore user profile
        profile = {
            "owner_name": user["display_name"],
            "company_name": user["company_name"],
            "gst_number": user["gst_number"],
            "company_type": user["company_type"],
            "company_product": user["company_product"],
            "location": user["location"],
            "email": user["email"],
            "uid": uid,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        }

        db.collection("user_profiles").document(uid).set(profile)
        print(f"🗃️  Profile created for {user['email']}")

        # Upload each loan to the user's loans subcollection
        loans_ref = db.collection("user_profiles").document(uid).collection("loans")
        for loan in user["loans"]:
            loans_ref.add(loan)
        print(f"💰 Added {len(user['loans'])} loans for {user['email']}")

    except Exception as e:
        print(f"❌ Error creating user {user['email']}: {e}")
