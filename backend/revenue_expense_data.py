import pandas as pd
import numpy as np
import json
from sklearn.linear_model import LinearRegression

def revenue_expense_data(df):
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

    result_json = {
        'quarter': full_df['quarter'].tolist(),
        'revenue': full_df['revenue'].tolist(),
        'expense': full_df['expense'].tolist()
    }
    print(result_json)
    return result_json


revenue_expense_data(dranscation_data_df)
