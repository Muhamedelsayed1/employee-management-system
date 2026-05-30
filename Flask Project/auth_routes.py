from flask import Blueprint, request

from flask_jwt_extended import (
    create_access_token
)

from database_connection import conn

import bcrypt
import re


auth_bp = Blueprint("auth", __name__)


# =========================
# Register
# =========================
@auth_bp.route("/register", methods=["POST"])
def register():

    data = request.get_json()

    name = data.get("name")
    email = data.get("email")
    password = data.get("password")
    phone = data.get("phone")
    role = data.get("role")
    company_id = data.get("company_id")

    # =========================
    # Validation
    # =========================

    if not name:
        return {
            "message": "Name is required"
        }, 400

    if not email:
        return {
            "message": "Email is required"
        }, 400
    if not company_id:
        return {
        "message": "Company ID is required"
    }, 400

    email_pattern = r'^[\w\.-]+@[\w\.-]+\.\w+$'

    if not re.match(email_pattern, email):

        return {
            "message": "Invalid email format"
        }, 400

    if not password:
        return {
            "message": "Password is required"
        }, 400

    if len(password) < 6:
        return {
            "message": "Password must be at least 6 characters"
        }, 400

    if not role:
        return {
            "message": "Role is required"
        }, 400

    # =========================
    # Hash Password
    # =========================

    hashed_password = bcrypt.hashpw(
        password.encode('utf-8'),
        bcrypt.gensalt()
    )

    # =========================
    # Database Insert
    # =========================

    try:
        cursor = conn.cursor()

        cursor.execute(
            """
            INSERT INTO users (name, email, password, phone, role,company_id)
            VALUES (%s, %s, %s, %s, %s, %s)
            """,
            (
                name,
                email,
                hashed_password.decode('utf-8'),
                phone,
                role,
                company_id
            )
        )

        conn.commit()

        return {
            "message": "User Registered Successfully"
        }

    except Exception as e:

        conn.rollback()

        return {
            "error": str(e)
        }, 500


# =========================
# Login
# =========================
@auth_bp.route("/login", methods=["POST"])
def login():

    data = request.get_json()

    email = data.get("email")
    password = data.get("password")

    # =========================
    # Validation
    # =========================

    if not email:
        return {
            "message": "Email is required"
        }, 400

    if not password:
        return {
            "message": "Password is required"
        }, 400

    try:
        cursor = conn.cursor()

        # Get user by email
        cursor.execute(
            "SELECT * FROM users WHERE email = %s",
            (email,)
        )

        user = cursor.fetchone()

        if user:

            stored_password = user[3]

            # Compare Password
            if bcrypt.checkpw(
                password.encode('utf-8'),
                stored_password.encode('utf-8')
            ):

                access_token = create_access_token(
                    identity=email,
                    additional_claims={
                        "role": user[5],
                        "company_id": user[6]
                    }
                )

                return {
                     "message": "Login Successful",
                    "token": access_token,
                    "role": user[5],
                    "company_id": user[6],
                    "user_id": user[0]
                }

        return {
            "message": "Invalid Email or Password"
        }, 401

    except Exception as e:

        return {
            "error": str(e)
        }, 500