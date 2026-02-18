import pandas as pd
import json

def category_wise_transaction_fraction():
  # firebase connection and fetching data
  db = init_firebase_connection("serviceAccountKey.json")
  df = get_transactions_dataframe("b6fbf2cd-299c-4e19-9ff3-6e9f6eab4330", "3c7af222-ba47-4b7f-b9b0-b0a76356315d", db)
  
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
  
  print(json.dumps(result, indent=2))
category_wise_transaction_fraction()
