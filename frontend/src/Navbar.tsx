// this page will be used to navigate between different pages of the application. It will be displayed on all pages except the login page.
// also to acheive resuability and avoid code duplication, we will create a separate component for the navbar and import it in the App.tsx file.
import { Link, useNavigate } from "react-router-dom"
import "./Navbar.css"


function Navbar() {

    const role = localStorage.getItem(
        "role"
    )

    const navigate = useNavigate()

    const handleLogout = () => {

        localStorage.clear()

        navigate("/")
    }

    return (
        <nav className="navbar" aria-label="Primary navigation">
            <div className="navbar__brand">Employee Portal</div>

            <ul className="navbar__link-list">
                {role === "admin" && (
                    <>
                        <li className="navbar__item">
                            <Link to="/dashboard" className="navbar__link">
                                Dashboard
                            </Link>
                        </li>
                        <li className="navbar__item">
                            <Link to="/departments" className="navbar__link">
                                Departments
                            </Link>
                        </li>
                        <li className="navbar__item">
                            <Link to="/employees" className="navbar__link">
                                Employees
                            </Link>
                        </li>
                    </>
                )}

                {role === "hr_manager" && (
                    <>
                        <li className="navbar__item">
                            <Link to="/departments" className="navbar__link">
                                Departments
                            </Link>
                        </li>
                        <li className="navbar__item">
                            <Link to="/employees" className="navbar__link">
                                Employees
                            </Link>
                        </li>
                    </>
                )}

                {role === "employee" && (
                    <li className="navbar__item">
                        <Link to="/my-profile" className="navbar__link">
                            My Profile
                        </Link>
                    </li>
                )}
            </ul>

            <button className="navbar__logout" onClick={handleLogout}>
                Logout
            </button>
        </nav>
    )
}

export default Navbar