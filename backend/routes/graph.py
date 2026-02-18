from flask import Blueprint, request, jsonify
from firebase_config import db
import pandas as pd
from prophet import Prophet
from sklearn.linear_model import LinearRegression
import numpy as np

graph_bp = Blueprint('graph', __name__)


def get_df(uid,bid):
    transactions_ref = db.collection('user_profiles').document(uid)\
                            .collection('business').document(bid)\
                            .collection('transactions')

    docs = transactions_ref.stream()

    transactions = []
    for doc in docs:
            data = doc.to_dict()
            data['transaction_id'] = doc.id  # Optional
            transactions.append(data)

    if not transactions:
            return pd.DataFrame()

    df = pd.DataFrame(transactions)
    return df


##################################PRODUCT TRENDS##################################################3
def get_trends_dataframe(business_type, db) -> pd.DataFrame:
      
      transactions_ref = db.collection('trends').document(business_type)\
                          .collection('data')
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
            "Wholesale": "Traders",
            "Textile Manufacturing": "Textiles",
            "Apparel": "Garments",
            "Electronics & Appliances": "Electricals",
            "General Retail": "Stores",
            "Healthcare": "Pharmacy",
            "Plastic Manufacturing": "Plastics",
            "Agriculture": "Agro Services",
            "Distribution": "Distributors",
            "Construction & Tools": "Hardware",
            "Food & Bakery": "Bakers",
            "Event Management": "Decorators",
            "Consumer Electronics": "Electronics",
            "Textile": "Fabrics",
            "B2B Supplies": "Suppliers"
      }

    product = business_types[business_type]

    df = get_trends_dataframe(product,  db)
    
    df['date'] = pd.to_datetime(df['date'])
    df['month'] = df['date'].dt.to_period('M')
    monthly_avg = df.groupby('month')[df.columns[2]].mean().reset_index()
    monthly_avg['ds'] = monthly_avg['month'].dt.to_timestamp(how='end')
    monthly_avg.rename(columns={business_type: 'y'}, inplace=True)
    df_prophet = monthly_avg[['ds', df.columns[2]]].sort_values('ds').reset_index(drop=True)
    df_prophet.rename(columns={product.lower(): 'y'}, inplace=True)
    model = Prophet(
              yearly_seasonality=True,
              changepoint_prior_scale=0.3
          )
    df_prophet.rename(columns={df.columns[2]: 'y'}, inplace=True)
    model.add_seasonality(name='monthly', period=30.5, fourier_order=8)
    model.fit(df_prophet)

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
    return result_json


@graph_bp.route('/<uid>/demand_forecast/<bid>',methods=['GET'])
def demand_forecast(uid,bid):
    try:
        business_ref = db.collection('user_profiles').document(uid).collection('business').document(bid)
        business_doc = business_ref.get()
        data = business_doc.to_dict()
        business_type = data.get('industry', 'Unknown')
        df = get_trends_dataframe(business_type, db)
        return get_trend_quater_data(business_type, df),200
    except Exception as e:
        return jsonify({'error': str(e)}), 500
    

#######################PIE CHART###########################################
@graph_bp.route('/<uid>/get_pie_chart/<bid>',methods=['GET'])
def get_pie_chart(uid,bid):
    try:
        df=get_df(uid,bid)

        if 'timestamp' in df.columns:
            df['timestamp'] = pd.to_datetime(df['timestamp'])
        
        df['date'] = pd.to_datetime(df['date'])
        revenue_df = df[df['type'] == 'credit']
        total_revenue = revenue_df['amount'].sum()

        revenue_by_category = (
            revenue_df.groupby('category')['amount'].sum() / total_revenue 
        ).round(2).to_dict()

        expense_df = df[df['type'] == 'debit']
        total_expense = expense_df['amount'].sum()

        expense_by_category = (
            expense_df.groupby('category')['amount'].sum() / total_expense
        ).round(2).to_dict()

        result = {
            'revenue_fraction_by_category': revenue_by_category,
            'expense_fraction_by_category': expense_by_category
        }
        return result,200
    except Exception as e:
        return jsonify({'error': str(e)}), 500
    

############################REVENUE PREDICTION##########################################
@graph_bp.route('/<uid>/get_revenue_forecast/<bid>',methods=['GET'])
def get_revenue_forecast(uid,bid):
    try:
        df= get_df(uid,bid)
        df['date'] = pd.to_datetime(df['date'])
        df['quarter'] = df['date'].dt.to_period('Q')
        revenue = df[df['type'] == 'credit'].groupby('quarter')['amount'].sum().reset_index()
        revenue.columns = ['quarter', 'revenue']

        expense = df[df['type'] == 'debit'].groupby('quarter')['amount'].sum().reset_index()
        expense.columns = ['quarter', 'expense']

        summary = pd.merge(revenue, expense, on='quarter', how='outer').fillna(0).sort_values('quarter')
        summary['quarter'] = summary['quarter'].astype(str)  # Convert Period to string for modeling
        summary['time_index'] = np.arange(len(summary))
        X = summary[['time_index']]
        model_rev = LinearRegression().fit(X, summary['revenue'])
        model_exp = LinearRegression().fit(X, summary['expense'])
        future_index = np.arange(len(summary), len(summary) + 4).reshape(-1, 1)
        future_quarters = pd.period_range(start=summary['quarter'].iloc[-1], periods=5, freq='Q')[1:].astype(str)

        future_revenue = model_rev.predict(future_index)
        future_expense = model_exp.predict(future_index)
        future_df = pd.DataFrame({
            'quarter': future_quarters,
            'revenue': np.round(future_revenue, 2),
            'expense': np.round(future_expense, 2),
            'time_index': future_index.flatten()
        })

        full_df = pd.concat([summary, future_df], ignore_index=True)
        full_df = full_df[['quarter', 'revenue', 'expense']]

        quarter_list=full_df['quarter'].tolist()
        quarter_list=quarter_list[-8:]
        revenue= full_df['revenue'].tolist()

        revenue=revenue[-8:]

        expense= full_df['expense'].tolist()
        expense=expense[-8:]
        qtr_list=[]
        amt_list=[]
        for i in range(2,6):
            qtr_list.append(quarter_list[i].replace("20",""))
            amt_list.append([revenue[i],expense[i]])
        result_json = {
            'quarter': qtr_list,
            'amt_list': amt_list
        }
        return result_json,200
    except Exception as e:
        return jsonify({'error': str(e)}), 500