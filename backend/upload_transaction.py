import csv
import io
from datetime import datetime
from google.cloud import storage
import firebase_admin
from firebase_admin import credentials, firestore, auth
from firebase_config import db

# Setup
GCS_BUCKET = "bustling-gate-466814-u6"
GCS_PREFIX = "transactions/"

# Init GCS client
storage_client = storage.Client()
bucket = storage_client.bucket(GCS_BUCKET)

# Build email-to-UID map
print("🔍 Fetching users from Firebase Auth...")
email_to_uid = {user.email.lower(): user.uid for user in auth.list_users().iterate_all()}

# List all CSVs in the GCS transactions folder
blobs = bucket.list_blobs(prefix=GCS_PREFIX)

for blob in blobs:
    if not blob.name.endswith(".csv"):
        continue

    # Derive email from filename: e.g., "amit.verma.csv" → "amit.verma@gmail.com"
    filename = blob.name.split("/")[-1]
    prefix = filename.replace(".csv", "").lower()
    matching_email = next((email for email in email_to_uid if email.split("@")[0] == prefix), None)

    if not matching_email:
        print(f"⚠️ No user found for {filename}")
        continue

    uid = email_to_uid[matching_email]
    print(f"📥 Processing {blob.name} → UID: {uid}")

    # Read blob content
    content = blob.download_as_text()
    reader = csv.DictReader(io.StringIO(content))

    for row in reader:
        try:
            txn_id = row["transaction_id"]
            data = {
                "amount": float(row["amount"]),
                "type": row["type"].lower(),
                "date": datetime.strptime(row["date"], "%Y-%m-%d"),
                "description": row.get("description", "")
            }

            # Upload to Firestore
            db.collection("user_profiles").document(uid).collection("transactions").document(txn_id).set(data)
            print(f"✅ Added {txn_id} for {matching_email}")
        except Exception as e:
            print(f"❌ Failed row {row}: {e}")
