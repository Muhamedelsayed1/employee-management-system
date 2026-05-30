import { useState, type FormEvent } from "react"
import axios from "axios"
import { useNavigate } from "react-router-dom"
import "./LoginPage.css"

function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const validateForm = () => {
    if (!email.trim()) {
      setError("Please enter your email address.")
      return false
    }

    const emailPattern = /^\S+@\S+\.\S+$/
    if (!emailPattern.test(email)) {
      setError("Please enter a valid email address.")
      return false
    }

    if (!password) {
      setError("Please enter your password.")
      return false
    }

    return true
  }

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault()
    setError("")

    if (!validateForm()) {
      return
    }

    setLoading(true)

    try {
      const response = await axios.post("http://127.0.0.1:5000/login", {
        email,
        password
      })

      localStorage.setItem("token", response.data.token)
      localStorage.setItem("role", response.data.role)
      localStorage.setItem("company_id", response.data.company_id)
      localStorage.setItem("user_id", response.data.user_id)

      const role = response.data.role
      if (role === "admin") {
        navigate("/dashboard")
      } else if (role === "hr_manager") {
        navigate("/employees")
      } else if (role === "employee") {
        navigate("/my-profile")
      }
    } catch (loginError: any) {
      console.error(loginError)
      setError(
        loginError?.response?.data?.message ||
          "Login failed. Please check your credentials and try again."
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-page__panel login-page__hero">
        <div className="login-page__hero-content">
          <div className="login-page__hero-badge">Secure employee portal</div>
          <h1 className="login-page__hero-title">Employee Management System.</h1>
          <p className="login-page__hero-copy">
            Access your dashboard, review team assignments, and approve requests from a
            polished secure portal designed for HR, admins and employees.
          </p>
          <div className="login-page__hero-list">
            <div className="login-page__hero-list-item">
              <span>01</span>
              <div>
                <strong>Role-aware dashboards</strong>
                <div>Admins, HR managers and staff arrive at the right workspace.</div>
              </div>
            </div>
            <div className="login-page__hero-list-item">
              <span>02</span>
              <div>
                <strong>Professional authentication</strong>
                <div>Fast, secure access designed for company operations.</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="login-page__panel login-page__auth">
        <div className="login-page__card">
          <h2>Welcome back</h2>
          <p>Sign in to continue to your company portal and manage employees with confidence.</p>

          {error ? (
            <div className="alert alert-danger login-page__error" role="alert">
              {error}
            </div>
          ) : null}

          <form className="login-page__form" onSubmit={handleLogin} noValidate>
            <div className="mb-3 login-page__field">
              <label className="form-label" htmlFor="email">
                Work Email
              </label>
              <input
                id="email"
                type="email"
                className="form-control login-page__input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="john.doe@company.com"
                autoComplete="username"
                disabled={loading}
              />
            </div>

            <div className="mb-4 login-page__field">
              <label className="form-label" htmlFor="password">
                Password
              </label>
              <input
                id="password"
                type="password"
                className="form-control login-page__input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your secure password"
                autoComplete="current-password"
                disabled={loading}
              />
            </div>

            <button
              type="submit"
              className="login-page__button"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span
                    className="spinner-border spinner-border-sm me-2"
                    role="status"
                    aria-hidden="true"
                  />
                  Signing in...
                </>
              ) : (
                "Login"
              )}
            </button>
          </form>

          <div className="login-page__footer">
            Need help? Contact your administrator for secure access.
          </div>
        </div>
      </div>
    </div>
  )
}

export default LoginPage