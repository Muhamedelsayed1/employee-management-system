from flask import Blueprint, request

from flask_jwt_extended import (
    jwt_required,
    get_jwt
)

from database_connection import conn


company_bp = Blueprint("companies", __name__)


# Get Companies
@company_bp.route("/companies", methods=["GET"])
@jwt_required()
def get_companies():

    claims = get_jwt()
   
    # Admin only
    if claims["role"] != "admin":

        return {
            "message": "Admins only!"
        }, 403

    try:
        cursor = conn.cursor()
        cursor.execute(
            """
            SELECT
                companies.id,
                companies.name,

                COUNT(DISTINCT departments.id) AS total_departments,

                COUNT(employees.id) AS total_employees

            FROM companies

            LEFT JOIN departments
            ON companies.id = departments.company_id

            LEFT JOIN employees
            ON departments.id = employees.department_id

            GROUP BY companies.id
            """
        )

        companies = cursor.fetchall()
        formatted_companies = []
        for company in companies:
            formatted_companies.append({
                "id": company[0],
                "name": company[1],
                "total_departments": company[2],
                "total_employees": company[3]
            })

        return formatted_companies

    except Exception as e:

        return {
            "error": str(e)
        }, 500

# Create Company
@company_bp.route("/companies/create", methods=["POST"])
@jwt_required()
def create_company():

    try:

        cursor = conn.cursor()

        claims = get_jwt()

        # Admin only
        if claims["role"] != "admin":

            return {
                "message": "Admins only!"
            }, 403

        data = request.get_json()

        name = data.get("name")

        # =========================
        # Validation
        # =========================

        if not name:

            return {
                "message": "Company name is required"
            }, 400

        # =========================
        # Insert Company
        # =========================

        cursor.execute(
            """
            INSERT INTO companies (name)
            VALUES (%s)
            """,
            (name,)
        )

        conn.commit()

        return {
            "message": "Company Created Successfully"
        }

    except Exception as e:

        conn.rollback()

        return {
        "error": str(e)
        }, 500

# Update Company
@company_bp.route("/companies/<int:company_id>", methods=["PATCH"])
@jwt_required()
def update_company(company_id):

    try:

        cursor = conn.cursor()

        claims = get_jwt()

        # Admin only
        if claims["role"] != "admin":

            return {
                "message": "Admins only!"
            }, 403

        data = request.get_json()

        new_name = data.get("name")

        # =========================
        # Validation
        # =========================

        if not new_name:

            return {
                "message": "Company name is required"
            }, 400

        # =========================
        # Check Company Exists
        # =========================

        cursor.execute(
            """
            SELECT * FROM companies
            WHERE id = %s
            """,
            (company_id,)
        )

        company = cursor.fetchone()

        if not company:

            return {
                "message": "Company not found"
            }, 404

        # =========================
        # Update Company
        # =========================

        cursor.execute(
            """
            UPDATE companies
            SET name = %s
            WHERE id = %s
            """,
            (
                new_name,
                company_id
            )
        )

        conn.commit()

        return {
            "message": "Company Updated Successfully"
        }

    except Exception as e:

        conn.rollback()

        return {
            "error": str(e)
        }, 500

# Delete Company
@company_bp.route("/companies/<int:company_id>", methods=["DELETE"])
@jwt_required()
def delete_company(company_id):

    try:

        cursor = conn.cursor()

        claims = get_jwt()

        # Admin only
        if claims["role"] != "admin":

            return {
                "message": "Admins only!"
            }, 403

        # =========================
        # Check Company Exists
        # =========================

        cursor.execute(
            """
            SELECT * FROM companies
            WHERE id = %s
            """,
            (company_id,)
        )

        company = cursor.fetchone()

        if not company:

            return {
                "message": "Company not found"
            }, 404

        # =========================
        # Delete Company
        # =========================

        cursor.execute(
            """
            DELETE FROM companies
            WHERE id = %s
            """,
            (company_id,)
        )

        conn.commit()

        return {
            "message": "Company Deleted Successfully"
        }

    except Exception as e:

        conn.rollback()

        return {
            "error": str(e)
        }, 500