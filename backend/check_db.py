import sqlite3
import json

conn = sqlite3.connect('vocalguard.db')
c = conn.cursor()
c.execute("SELECT name FROM sqlite_master WHERE type='table'")
tables = [r[0] for r in c.fetchall()]
print("Tables:", tables)

# Try the analyses table
for table in tables:
    if 'analy' in table.lower():
        print(f"\nChecking table: {table}")
        c.execute(f"SELECT * FROM {table} ORDER BY id DESC LIMIT 2")
        cols = [desc[0] for desc in c.description]
        print("Columns:", cols)
        rows = c.fetchall()
        for row in rows:
            row_dict = dict(zip(cols, row))
            print(f"\n--- ID: {row_dict.get('id')} ---")
            for k in ['parkinson_score', 'depression_score', 'speech_disorder_score']:
                if k in row_dict:
                    print(f"  {k}: {row_dict[k]}")
            if 'features_json' in row_dict and row_dict['features_json']:
                features = json.loads(row_dict['features_json'])
                print(f"  has quality: {'quality' in features}")
                if 'quality' in features:
                    print(f"  quality: {features['quality']}")
                print(f"  feature_keys: {list(features.keys())}")

conn.close()
