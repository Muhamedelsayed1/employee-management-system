from flask import Blueprint, request

from flask_jwt_extended import (
    jwt_required,
    get_jwt
)

from database_connection import conn


department_bp = Blueprint("departments", __name__)


# Get Departments
@department_bp.route("/departments", methods=["GET"])
@jwt_required()
def get_departments():

    try:

        cursor = conn.cursor()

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
                    departments.id,
                    departments.name,
                    departments.company_id,
                    COUNT(employees.id)
                    AS active_employees_count
                FROM departments
                LEFT JOIN employees
                ON departments.id = employees.department_id
                AND employees.status = 'active'
                GROUP BY
                    departments.id,
                    departments.name,
                    departments.company_id
                """
            )

        # =========================
        # HR Manager
        # =========================
        else:

           cursor.execute(
    """
    SELECT
        departments.id,
        departments.name,
        departments.company_id,

        COUNT(employees.id)
        AS active_employees_count

    FROM departments

    LEFT JOIN employees
    ON departments.id = employees.department_id

    AND employees.status = 'active'

    WHERE departments.company_id = %s

    GROUP BY
        departments.id,
        departments.name,
        departments.company_id
    """,
    (company_id,)
)

        departments = cursor.fetchall()

        result = []

        for department in departments:

            result.append({
                "id": department[0],
                "name": department[1],
                "company_id": department[2],
                "active_employees_count": department[3]
            })

        return result

    except Exception as e:

        return {
            "error": str(e)
        }, 500

# Create Department
@department_bp.route("/departments/create", methods=["POST"])
@jwt_required()
def create_department():

    try:

        cursor = conn.cursor()

        claims = get_jwt()

        role = claims["role"]
        user_company_id = claims["company_id"]

        data = request.get_json()

        name = data.get("name")
        company_id = data.get("company_id")

        # =========================
        # Validation
        # =========================

        if not name:
            return {
                "message": "Department name is required"
            }, 400

        # =========================
        # HR Manager Restriction
        # =========================

        if role == "hr_manager":

            # HR can only create
            # departments inside his company

            if company_id != user_company_id:

                return {
                    "message": "You cannot create department for another company"
                }, 403

        # =========================
        # Insert Department
        # =========================
        cursor = conn.cursor()
        cursor.execute(
            """
            INSERT INTO departments
            (name, company_id)

            VALUES (%s, %s)
            """,
            (
                name,
                company_id
            )
        )

        conn.commit()

        return {
            "message": "Department Created Successfully"
        }

    except Exception as e:

        conn.rollback()

        return {
            "error": str(e)
        }, 500



# Update Department
@department_bp.route("/departments/<int:department_id>", methods=["PATCH"])
@jwt_required()
def update_department(department_id):

    try:

        cursor = conn.cursor()

        claims = get_jwt()

        role = claims["role"]
        user_company_id = claims["company_id"]

        data = request.get_json()

        new_name = data.get("name")

        # =========================
        # Get Department
        # =========================

        cursor.execute(
            """
            SELECT company_id
            FROM departments
            WHERE id = %s
            """,
            (department_id,)
        )

        department = cursor.fetchone()

        if not department:

            return {
                "message": "Department not found"
            }, 404

        department_company_id = department[0]

        # =========================
        # HR Restriction
        # =========================

        if role == "hr_manager":

            if department_company_id != user_company_id:

                return {
                    "message": "Unauthorized"
                }, 403

        # =========================
        # Update Department
        # =========================

        cursor.execute(
            """
            UPDATE departments
            SET name = %s
            WHERE id = %s
            """,
            (
                new_name,
                department_id
            )
        )

        conn.commit()

        return {
            "message": "Department Updated Successfully"
        }

    except Exception as e:

        conn.rollback()

        return {
            "error": str(e)
        }, 500

# Delete Department
@department_bp.route("/departments/<int:department_id>", methods=["DELETE"])
@jwt_required()
def delete_department(department_id):

    try:

        cursor = conn.cursor()

        claims = get_jwt()

        role = claims["role"]
        user_company_id = claims["company_id"]

        # =========================
        # Get Department
        # =========================

        cursor.execute(
            """
            SELECT company_id
            FROM departments
            WHERE id = %s
            """,
            (department_id,)
        )

        department = cursor.fetchone()

        if not department:

            return {
                "message": "Department not found"
            }, 404

        department_company_id = department[0]

        # =========================
        # HR Restriction
        # =========================

        if role == "hr_manager":

            if department_company_id != user_company_id:

                return {
                    "message": "Unauthorized"
                }, 403

        # =========================
        # Delete Department
        # =========================

        cursor.execute(
            """
            DELETE FROM departments
            WHERE id = %s
            """,
            (department_id,)
        )

        conn.commit()

        return {
            "message": "Department Deleted Successfully"
        }

    except Exception as e:

        conn.rollback()

        return {
            "error": str(e)
        }, 500