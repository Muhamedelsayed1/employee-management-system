from flask import Flask

from flask_jwt_extended import JWTManager

from auth_routes import auth_bp
from employee_routes import employee_bp
from company_routes import company_bp
from department_routes import department_bp
from flask_cors import CORS

app = Flask(__name__)
CORS(app)
app.config["JWT_SECRET_KEY"] = "super-secret-key"

jwt = JWTManager(app)


# Register Blueprints
app.register_blueprint(auth_bp)
app.register_blueprint(employee_bp)
app.register_blueprint(company_bp)
app.register_blueprint(department_bp)

@app.route("/")
def home():
    return "Server Running Successfully"


if __name__ == "__main__":
    app.run(debug=True)