import {
  Routes,
  Route
} from "react-router-dom"

import LoginPage from "./LoginPage"
import EmployeesPage from "./EmployeesPage"
import DashboardPage from "./DashboardPage"
import MyProfilePage from "./MyProfilePage"
import ProtectedRoute from "./ProtectRoutes"
import DepartmentsPage from "./DepartmentsPage"
function App() {

  return (

    <Routes>

      {/* =========================
          Public Route
      ========================= */}

      <Route
        path="/"
        element={<LoginPage />}
      />

      {/* =========================
          Admin Dashboard
      ========================= */}

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute
            allowedRoles={["admin"]}
          >

            <DashboardPage />

          </ProtectedRoute>
        }
      />

      {/* =========================
          Employees Page
      ========================= */}

      <Route
        path="/employees"
        element={
          <ProtectedRoute
            allowedRoles={[
              "admin",
              "hr_manager"
            ]}
          >

            <EmployeesPage />

          </ProtectedRoute>
        }
      />

      {/* =========================
          Employee Profile
      ========================= */}

      <Route
        path="/my-profile"
        element={
          <ProtectedRoute
            allowedRoles={[
              "employee"
            ]}
          >

            <MyProfilePage />

          </ProtectedRoute>
        }
      />
      <Route
        path="/departments"
        element={
          <ProtectedRoute
            allowedRoles={[
              "admin",
              "hr_manager"
            ]}
          >

            <DepartmentsPage />

          </ProtectedRoute>
        }
      />
    </Routes>
  )
}

export default App