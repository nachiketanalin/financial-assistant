from firebase_config import db
from datetime import datetime

def seed_master_loans():
    loans_ref = db.collection("loans")

    loan_templates = [
        {
            "loan_type": "Mudra Loan",
            "bank_name": "State Bank of India",
            "interest": 9.75,
            "amount": 1000000,
            "tenure": 36
        },
        {
            "loan_type": "Stand-Up India Loan",
            "bank_name": "Bank of Baroda",
            "interest": 8.5,
            "amount": 1000000,
            "tenure": 60
        },
        {
            "loan_type": "CGTMSE Loan",
            "bank_name": "Union Bank of India",
            "interest": 10.0,
            "amount": 2000000,
            "tenure": 48
        },
        {
            "loan_type": "MSME Working Capital",
            "bank_name": "HDFC Bank",
            "interest": 11.25,
            "amount": 1500000,
            "tenure": 24
        },
        {
            "loan_type": "PMEGP Loan",
            "bank_name": "Canara Bank",
            "interest": 9.0,
            "amount": 2500000,
            "tenure": 60
        }
    ]

    for loan in loan_templates:
        loans_ref.add(loan)

    print(f"✅ Seeded {len(loan_templates)} master loans")


def seed_government_schemes():
    schemes_ref = db.collection("schemes")

    scheme_templates = [
        {
            "name": "Pradhan Mantri Mudra Yojana",
            "description": "Provides loans up to ₹10 lakh to non-corporate, non-farm small/micro enterprises.",
            "eligibility": "Micro enterprises in manufacturing, trading, or services.",
            "benefits": ["Collateral-free loan", "Low interest rates", "Women incentives"],
            "sector": "General MSME",
            "status": "Active",
            "launched_on": datetime(2015, 4, 8)
        },
        {
            "name": "Stand-Up India Scheme",
            "description": "Facilitates bank loans between ₹10 lakh and ₹1 crore to SC/ST or women entrepreneurs.",
            "eligibility": "SC/ST and Women entrepreneurs starting greenfield enterprises.",
            "benefits": ["Loans up to ₹1 Cr", "Subsidized interest", "Extended tenure"],
            "sector": "Manufacturing and Services",
            "status": "Active",
            "launched_on": datetime(2016, 4, 5)
        },
        {
            "name": "PMEGP (Prime Minister’s Employment Generation Programme)",
            "description": "Credit-linked subsidy program for generating self-employment.",
            "eligibility": "Any individual above 18 years, no income ceiling.",
            "benefits": ["15–35% subsidy", "Loan up to ₹25 lakh"],
            "sector": "Manufacturing, Services",
            "status": "Active",
            "launched_on": datetime(2008, 8, 15)
        },
        {
            "name": "SFURTI (Scheme of Fund for Regeneration of Traditional Industries)",
            "description": "Support for traditional industries like Khadi, coir, and handloom.",
            "eligibility": "Traditional artisans and workers",
            "benefits": ["Modernization", "Training", "Cluster development"],
            "sector": "Cottage & Handicrafts",
            "status": "Active",
            "launched_on": datetime(2005, 10, 2)
        }
    ]

    for scheme in scheme_templates:
        schemes_ref.add(scheme)
    print(f"✅ Seeded {len(scheme_templates)} government schemes")


if __name__ == "__main__":
    seed_master_loans()
    seed_government_schemes()