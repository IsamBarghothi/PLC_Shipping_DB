from sqlalchemy import text
from database import engine

try:
    with engine.begin() as conn:
        conn.execute(text("ALTER TABLE individuals ADD COLUMN IF NOT EXISTS photo_url VARCHAR;"))
        conn.execute(text("ALTER TABLE individuals ADD COLUMN IF NOT EXISTS home_address VARCHAR;"))
        conn.execute(text("ALTER TABLE meetings ADD COLUMN IF NOT EXISTS attachments TEXT;"))
        print("Database schema successfully modified with file upload columns.")
except Exception as e:
    print(f"Error migrating DB: {e}")
