import csv
import io
import random
from datetime import datetime, timedelta
from faker import Faker
from google.cloud import storage

# Setup
fake = Faker()
bucket_name = "bustling-gate-466814-u6"  # 🔁 Replace with your actual bucket name
gcs_folder = "transactions/"          # GCS folder path (optional)

# List of users
users = [
    {"email": "amit.verma@gmail.com"},
    {"email": "sara.khan@gmail.com"},
    {"email": "ravi.patel@gmail.com"}
]

# Initialize GCS client (uses GOOGLE_APPLICATION_CREDENTIALS env variable)
client = storage.Client()
bucket = client.get_bucket(bucket_name)

for user in users:
    email = user["email"]
    filename = f"{email.split('@')[0]}.csv"
    blob_path = f"{gcs_folder}{filename}"

    # Create in-memory CSV
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["transaction_id", "amount", "type", "date", "description"])

    for i in range(5):
        txn_id = f"txn{1000 + i}"
        amount = round(random.uniform(100, 5000), 2)
        txn_type = random.choice(["credit", "debit"])
        date = (datetime.today() - timedelta(days=random.randint(1, 60))).strftime("%Y-%m-%d")
        description = fake.sentence(nb_words=4)

        writer.writerow([txn_id, amount, txn_type, date, description])

    # Upload to GCS
    blob = bucket.blob(blob_path)
    blob.upload_from_string(output.getvalue(), content_type="text/csv")
    print(f"✅ Uploaded: gs://{bucket_name}/{blob_path}")
