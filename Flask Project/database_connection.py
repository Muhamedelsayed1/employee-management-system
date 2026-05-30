import psycopg2

print("STARTING DB CONNECTION")

try:

    conn = psycopg2.connect(
        host="localhost",
        database="employee_system",
        user="postgres",
        password="123"
    )

   

    print("DATABASE CONNECTED SUCCESSFULLY")

except Exception as e:
    print("DATABASE ERROR:")
    print(e)