import time
import re
import matplotlib.pyplot as plt
import matplotlib.dates as mdates
from pytrends.request import TrendReq
import pycountry
import pandas as pd
from firebase_config import db

# Headers to avoid 429 error
headers = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/115.0 Safari/537.36"
    )
}

pytrends = TrendReq(hl='en-US', tz=360, requests_args={'headers': headers})

# Known subregions
subregion_mapping = {
    "delhi": "IN-DL",
    "maharashtra": "IN-MH",
    "new york": "US-NY",
    "california": "US-CA",
    "ontario": "CA-ON",
    "berlin": "DE-BE",
    "tokyo": "JP-13",
}

def get_location_code(location_name):
    name = location_name.strip().lower()
    if name in subregion_mapping:
        return subregion_mapping[name]
    try:
        return pycountry.countries.lookup(location_name).alpha_2
    except LookupError:
        print(f"Could not recognize location '{location_name}'. Using worldwide instead.")
        return ''

def extract_product(business_name):
    match = re.search(r"(?:business of|sell|selling|marketing)?\s*([a-zA-Z\s]+)", business_name.lower())
    if match:
        return match.group(1).strip().split()[0]
    return business_name.strip().split()[0]

def plot_trend_with_forecast(actual_df, forecast_df, product):
    plt.figure(figsize=(10, 5))
    plt.plot(actual_df.index, actual_df[product], marker='o', label='Last 6 Months', color='blue')
    plt.plot(forecast_df.index, forecast_df[product], marker='o', linestyle='--', label='Forecast Next 6 Months', color='orange')
    plt.title(f"Demand for '{product.capitalize()}': Last 6 + Next 6 Months")
    plt.xlabel("Month")
    plt.ylabel("Search Interest")
    plt.gca().xaxis.set_major_formatter(mdates.DateFormatter('%b %Y'))
    plt.gca().xaxis.set_major_locator(mdates.MonthLocator())
    plt.xticks(rotation=45)
    plt.legend()
    plt.grid(True)
    plt.tight_layout()
    plt.show()

def analyze_product_demand(business_name="glass", location="India"):
    product = extract_product(business_name)
    print(f"\nAnalyzing product: '{product.capitalize()}' based on trends in '{location.title()}'...\n")
    location_code = get_location_code(location)

    try:
        pytrends.build_payload([product], cat=0, timeframe='today 5-y', geo=location_code)
        time.sleep(5)
        trend_data = pytrends.interest_over_time()

        if trend_data.empty or trend_data[product].sum() == 0:
            print(f"No trend data for '{product}' in '{location.title()}'. Trying worldwide...")
            pytrends.build_payload([product], cat=0, timeframe='today 5-y', geo='')
            time.sleep(5)
            trend_data = pytrends.interest_over_time()

        if trend_data.empty or trend_data[product].sum() == 0:
            print(f"No trend data found for '{product}' even worldwide.")
            return pd.DataFrame()

        df = pd.DataFrame(trend_data)
        print(df)
        return df


    except Exception as e:
        print(f"Error occurred: {e}")
        print(pd.DataFrame())
        return pd.DataFrame()

business_types = {
        "Traders": "Wholesale/Retail",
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

trends_ref = db.collection("trends")
for i,j in business_types.items():
    niche_trends_ref = trends_ref.document(i).collection("data")
    df = analyze_product_demand(j, "India")
    df = df.reset_index().rename(columns={'index': 'date'})
    df['date'] = df['date'].astype(str)
#   print(df.columns)
  

# Convert to JSON
    json_data = df.to_dict(orient='records')
    batch_size = 500
    for i in range(0, len(json_data), batch_size):
        batch = db.batch()
        chunk = json_data[i:i + batch_size]
        
        for doc_data in chunk:
            # Create a new document with an auto-generated ID
            doc_ref = niche_trends_ref.document()
            batch.set(doc_ref, doc_data)
        
        batch.commit()
#   print(json_data)
