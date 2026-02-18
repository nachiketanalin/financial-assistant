import pandas as pd
import json

def analyze_product_demand(business_type: str, db: firestore.Client):

  def get_trends_dataframe(business_type: str, db: firestore.Client) -> pd.DataFrame:
      
      transactions_ref = db.collection('trends').document(business_type)\
                          .collection('data')

      print(transactions_ref)
      docs = transactions_ref.stream()

      transactions = []
      for doc in docs:
          data = doc.to_dict()
          data['transaction_id'] = doc.id  
          transactions.append(data)

      if not transactions:
          return pd.DataFrame()

      df = pd.DataFrame(transactions)

      if 'timestamp' in df.columns:
          df['timestamp'] = pd.to_datetime(df['timestamp'])

      return df


  def get_trend_quater_data(business_type, df):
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

    product = business_types[business_type]

    df = get_trends_dataframe(business_type,  db)
    print(df)

    df['date'] = pd.to_datetime(df['date'])
    df['month'] = df['date'].dt.to_period('M')
        
    monthly_avg = df.groupby('month')[product.lower()].mean().reset_index()
    monthly_avg['ds'] = monthly_avg['month'].dt.to_timestamp(how='end')
    monthly_avg.rename(columns={business_type: 'y'}, inplace=True)
    df_prophet = monthly_avg[['ds', product.lower()]].sort_values('ds').reset_index(drop=True)
    # print(df_prophet)
    df_prophet.rename(columns={product.lower(): 'y'}, inplace=True)
    # print(df_prophet)
    model = Prophet(
              yearly_seasonality=True,
              changepoint_prior_scale=0.3
          )
    model.add_seasonality(name='monthly', period=30.5, fourier_order=8)
    model.fit(df_prophet)
    # print(model)

    future = model.make_future_dataframe(periods=6, freq='M')
    forecast = model.predict(future)

    forecast_filtered = forecast[['ds', 'yhat']].set_index('ds').tail(6)
    forecast_filtered[product] = forecast_filtered['yhat'].clip(lower=0).round()
    forecast_df = forecast_filtered[[product]]
    last_18_months = df_prophet.set_index('ds').tail(18)[['y']]
    last_18_months.columns = [product]

    result = pd.concat([last_18_months, forecast_df])
    quarterly_df = result.resample('QE').mean()
    dp_list = quarterly_df[product].round(2).tolist()

    result_json = {product: dp_list}
    # print(result_json)
    return result_json

    # print(result_json)
  df = get_trends_dataframe(business_type, db)

  return get_trend_quater_data(business_type, df)
