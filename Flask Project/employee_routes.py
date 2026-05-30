from flask import Blueprint, request

from flask_jwt_extended import (
    jwt_required,
    get_jwt
)

from database_connection import conn
from flask import request
from datetime import date
from flask_jwt_extended import get_jwt_identity   
import bcrypt

employee_bp = Blueprint("employees", __name__)


# Get Employees
@employee_bp.route("/employees", methods=["GET"])
@jwt_required()
def get_employees():
    cursor = conn.cursor()
    try:

        # Create new cursor
        cursor = conn.cursor()

        # Get data from JWT
        claims = get_jwt()

        role = claims["role"]
        company_id = claims["company_id"]

        # =========================
        # Admin
        # =========================
        if role == "admin":
         
            cursor.execute(
                """
                SELECT
                    employees.id,
                    employees.name,
                    employees.email,
                    employees.mobile,
                    employees.address,
                    employees.title,
                    employees.hire_date,
                    employees.status

                FROM employees
                """
            )

        # =========================
        # HR Manager
        # =========================
        else:
            
            cursor.execute(
                """
                SELECT
                    employees.id,
                    employees.name,
                    employees.email,
                    employees.mobile,
                    employees.address,
                    employees.title,
                    employees.hire_date,
                    employees.status

                FROM employees

                JOIN departments
                ON employees.department_id = departments.id

                WHERE departments.company_id = %s
                """,
                (company_id,)
            )

        employees = cursor.fetchall()

        result = []

        # Loop through employees
        for employee in employees:

            hire_date = employee[6]

            # Calculate Days Employed
            if hire_date:
                days_employed = (
                    date.today() - hire_date
                ).days

            else:
                days_employed = 0

            result.append({
                "id": employee[0],
                "name": employee[1],
                "email": employee[2],
                "mobile": employee[3],
                "address": employee[4],
                "title": employee[5],
                "hire_date": str(employee[6]),
                "status": employee[7],
                "days_employed": days_employed
            })

        return result

    except Exception as e:

        return {
            "error": str(e)
        }, 500

####################################################################

# Delete Employee
@employee_bp.route(
    "/employees/delete/<int:id>",
    methods=["DELETE"]
)
@jwt_required()
def delete_employee(id):

    claims = get_jwt()
    role = claims["role"]
    user_company_id = claims["company_id"]

    # Admin & HR only
    if role not in ["admin", "hr_manager"]:
        return {
            "message": "Unauthorized"
        }, 403


    try:

        cursor = conn.cursor()

        # =========================
        # Get Employee
        # =========================

        cursor.execute(
            """
            SELECT
                employees.email,
                departments.company_id
            FROM employees
            JOIN departments ON employees.department_id = departments.id
            WHERE employees.id = %s
            """,
            (id,)
        )

        employee = cursor.fetchone()

        if not employee:

            return {
                "message": "Employee not found"
            }, 404

        employee_email = employee[0]
        employee_company_id = employee[1]
        #HR restriction
        if role == "hr_manager":

            if employee_company_id != user_company_id:

                return {
                    "message": "Unauthorized"
                }, 403

        # =========================
        # Delete User Account
        # =========================

        cursor.execute(
            "DELETE FROM users WHERE email = %s",
            (employee_email,)
        )

        # =========================
        # Delete Employee
        # =========================

        cursor.execute(
                
            "DELETE FROM employees WHERE id = %s",
            (id,)
        )

        conn.commit()

        return {
            "message": f"Employee with id {id} deleted successfully"
        }

    except Exception as e:

        conn.rollback()

        return {
            "error": str(e)
        }, 500

# Create Employee
@employee_bp.route("/employees/create", methods=["POST"])
@jwt_required()
def create_employee():

    claims = get_jwt()

    # Only admin or HR manager
    if claims["role"] not in ["admin", "hr_manager"]:

        return {
            "message": "Unauthorized"
        }, 403

    data = request.get_json()
    print("REQUEST DATA:", data)

    name = data.get("name")#
    email = data.get("email")#
    mobile = data.get("mobile")#
    address = data.get("address")#
    title = data.get("title")#
    hire_date = data.get("hire_date")#
    status = data.get("status")
    department_id = data.get("department_id") #
    password = data.get("password")#
    current_user_role = claims["role"]#
    user_role = data.get("role")#
    if current_user_role == "admin":
        company_id = data.get("company_id")#
    else:
        company_id = claims["company_id"]
        print("CURRENT USER ROLE:", current_user_role)
        print("COMPANY ID:", company_id)
        print("DEPARTMENT ID:", department_id)

    # Validation
    if not name:
        return {
            "message": "Name is required"
        }, 400

    if not email:
        return {
            "message": "Email is required"
        }, 400

    if not password:
        return {
            "message": "Password is required"
        }, 400

    # Hash password
    hashed_password = bcrypt.hashpw(
        password.encode('utf-8'),
        bcrypt.gensalt()
    )

    try:

        cursor = conn.cursor()
        # Check department belongs to company

        cursor.execute(
            """
            SELECT * FROM departments
            WHERE id = %s
            AND company_id = %s
            """,
            (
                department_id,
                company_id
            )
        )

        department = cursor.fetchone()

        if not department:

            return {
                "message": "Department does not belong to this company"
            }, 400  
            # =========================
            # Insert Employee
            # =========================
        print("Department Check Passed")
        cursor.execute(
            
                """
                INSERT INTO employees
                (
                    name,
                    email,
                    mobile,
                    address,
                    title,
                    hire_date,
                    status,
                    department_id
                )

                VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
                """,
                (
                    name,
                    email,
                    mobile,
                    address,
                    title,
                    hire_date,
                    status,
                    department_id,
                    
                )
            )

        # =========================
        # Insert User Account
        # =========================
        print("Department Check Passed")
        cursor.execute(
            """
            INSERT INTO users
            (
                name,
                email,
                password,
                phone,
                role,
                company_id
            )

            VALUES (%s, %s, %s, %s, %s, %s)
            """,
            (
                name,
                email,
                hashed_password.decode('utf-8'),
                mobile,
                user_role,
                company_id
            )
        )

        conn.commit()

        return {
            "message": "Employee and User Created Successfully"
        }

    except Exception as e:

        conn.rollback()

        return {
            "error": str(e)
        }, 500

# My Profile
@employee_bp.route("/my-profile", methods=["GET"])
@jwt_required()
def my_profile():

    try:
        cursor = conn.cursor()
        # Get email from token
        current_user_email = get_jwt_identity()
       
        cursor.execute(
            """
            SELECT
                id,
                name,
                email,
                mobile,
                address,
                title,
                hire_date,
                status
            FROM employees
            WHERE email = %s
            """,
            (current_user_email,)
        )

        employee = cursor.fetchone()

        if not employee:

            return {
                "message": "Employee not found"
            }, 404

        hire_date = employee[6]

        # Calculate Days Employed
        if hire_date:
            days_employed = (date.today() - hire_date).days
        else:
            days_employed = 0

        return {
            "id": employee[0],
            "name": employee[1],
            "email": employee[2],
            "mobile": employee[3],
            "address": employee[4],
            "title": employee[5],
            "hire_date": str(employee[6]),
            "status": employee[7],
            "days_employed": days_employed
        }

    except Exception as e:
        conn.rollback()
        print("Error:", e)

        return {
            "error": str(e)
        }, 500


# Update Employee
@employee_bp.route("/employees/<int:employee_id>", methods=["PATCH"])
@jwt_required()
def update_employee(employee_id):

    try:

        cursor = conn.cursor()

        claims = get_jwt()

        role = claims["role"]
        user_company_id = claims["company_id"]

        data = request.get_json()

        mobile = data.get("mobile")
        address = data.get("address")
        title = data.get("title")
        status = data.get("status")

        # =========================
        # Get Employee
        # =========================
        cursor = conn.cursor()
        cursor.execute(
            """
            SELECT departments.company_id

            FROM employees

            JOIN departments
            ON employees.department_id = departments.id

            WHERE employees.id = %s
            """,
            (employee_id,)
        )

        employee = cursor.fetchone()

        if not employee:

            return {
                "message": "Employee not found"
            }, 404

        employee_company_id = employee[0]

        # =========================
        # HR Restriction
        # =========================

        if role == "hr_manager":

            if employee_company_id != user_company_id:

                return {
                    "message": "Unauthorized"
                }, 403

        # =========================
        # Update Employee
        # =========================
        
      
        cursor.execute(
            """
            UPDATE employees

            SET
                mobile = %s,
                address = %s,
                title = %s,
                status = %s

            WHERE id = %s
            """,
            (
                mobile,
                address,
                title,
                status,
                employee_id
            )
        )

        conn.commit()

        return {
            "message": "Employee Updated Successfully"
        }

    except Exception as e:

        conn.rollback()

        return {
            "error": str(e)
        }, 500

