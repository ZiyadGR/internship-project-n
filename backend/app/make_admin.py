import sqlite3

c = sqlite3.connect("database.db")
cur = c.execute("UPDATE users SET role='super_admin' WHERE email='ziyadgarmiche@gmail.com'")
c.commit()
print("rows changed:", cur.rowcount)