import { Navigate }
from "react-router-dom"

function ProtectedRoute(
  {
    children,
    allowedRoles
  }: any
) {

  // =========================
  // Get Token & Role
  // =========================

  const token = localStorage.getItem(
    "token"
  )

  const role = localStorage.getItem(
    "role"
  )

  // =========================
  // No Token
  // =========================

  if (!token) {

    return <Navigate to="/" />
  }

  // =========================
  // Unauthorized Role
  // =========================

  if (
    !allowedRoles.includes(role)
  ) {

    return <Navigate to="/" />
  }

  // =========================
  // Authorized
  // =========================

  return children
}

export default ProtectedRoute