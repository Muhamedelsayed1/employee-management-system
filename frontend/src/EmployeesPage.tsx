import { useEffect, useState } from "react"
import axios from "axios"
import Navbar from "./Navbar"
import "./EmployeesPage.css"

function EmployeesPage() {

    // =========================
    // Employees State
    // =========================

    const [employees, setEmployees] = useState([])

    const [departments, setDepartments]
        = useState<any[]>([])


    const [companies, setCompanies]
        = useState<any[]>([])
    const [
        selectedCompanyId,
        setSelectedCompanyId
    ] = useState("")
    // =========================
    // Form States
    // =========================

    const [name, setName] = useState("")
    const [email, setEmail] = useState("")
    const [mobile, setMobile] = useState("")
    const [address, setAddress] = useState("")
    const [title, setTitle] = useState("")
    const [hireDate, setHireDate] = useState("")
    const [status, setStatus] = useState("")
    const [departmentId, setDepartmentId] = useState("")
    const [password, setPassword] = useState("")
    const [role, setRole] = useState("")
    const [editingEmployeeId, setEditingEmployeeId]
        = useState<number | null>(null)

    const totalEmployees = employees.length
    const activeEmployees = employees.filter(
        (employee: any) => employee.status === "active"
    ).length

    // =========================
    // Fetch Employees
    // =========================

    const fetchEmployees = async () => {

        try {

            const token = localStorage.getItem(
                "token"
            )

            const response = await axios.get(
                "http://127.0.0.1:5000/employees",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            )

            console.log(response.data)

            setEmployees(response.data)

        } catch (error) {

            console.log(error)

        }
    }
    const fetchDepartments = async () => {

        try {

            const token = localStorage.getItem(
                "token"
            )

            const response = await axios.get(
                "http://127.0.0.1:5000/departments",
                {
                    headers: {
                        Authorization:
                            `Bearer ${token}`
                    }
                }
            )

            setDepartments(
                response.data
            )

        } catch (error: any) {

            console.log(error)
            console.log(
                error.response?.data
            )

        }
    }
    const fetchCompanies = async () => {

        try {

            const token = localStorage.getItem(
                "token"
            )

            const response = await axios.get(
                "http://127.0.0.1:5000/companies",
                {
                    headers: {
                        Authorization:
                            `Bearer ${token}`
                    }
                }
            )

            setCompanies(
                response.data
            )

        } catch (error) {

            console.log(error)

        }
    }

    // =========================
    // Load Employees On Page Open
    // =========================

    useEffect(() => {

        fetchEmployees()
        fetchDepartments()
        if (
            localStorage.getItem(
                "role"
            ) === "admin"
        ) {

            fetchCompanies()

        }

    }, [])



    //UpdateEmployee
    const updateEmployee = async (
        e: React.FormEvent
    ) => {

        e.preventDefault()

        try {

            const token = localStorage.getItem(
                "token"
            )

            await axios.patch(
                `http://127.0.0.1:5000/employees/${editingEmployeeId}`,
                {
                    name: name,
                    email: email,
                    mobile: mobile,
                    address: address,
                    title: title,
                    status: status
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            )

            alert("Employee Updated")

            // Refresh Employees
            fetchEmployees()

            // Reset Edit Mode
            setEditingEmployeeId(null)

        } catch (error) {

            console.log(error)

        }
    }

    // =========================
    // Create Employee
    // =========================

    const createEmployee = async (
        e: React.FormEvent
    ) => {

        e.preventDefault()

        try {
            if (!name.trim()) {

                alert("Name is required")

                return
            }
            if (!email.trim()) {

                alert("Email is required")

                return
            }
            const emailPattern =
                /^[^\s@]+@[^\s@]+\.[^\s@]+$/

            if (!emailPattern.test(email)) {

                alert("Invalid email format")

                return
            }
            if (!mobile.trim()) {

                alert("Mobile is required")

                return
            }
            const mobilePattern =
                /^01[0125][0-9]{8}$/

            if (!mobilePattern.test(mobile)) {

                alert("Invalid mobile number")

                return
            }
            if (!password.trim()) {

                alert("Password is required")

                return
            }
            if (password.length < 6) {

                alert(
                    "Password must be at least 6 characters"
                )

                return
            }
            if (!departmentId) {

                alert(
                    "Department is required"
                )

                return
            }
            if (!status) {

                alert(
                    "Status is required"
                )

                return
            }
            if (!role) {

                alert(
                    "Role is required"
                )

                return
            }

            const token = localStorage.getItem(
                "token"
            )

            await axios.post(

                "http://127.0.0.1:5000/employees/create",
                {
                    company_id:

                        localStorage.getItem("role")
                            === "admin"

                            ? selectedCompanyId

                            : localStorage.getItem(
                                "company_id"
                            ),
                    name: name,
                    email: email,
                    mobile: mobile,
                    address: address,
                    title: title,
                    hire_date: hireDate,
                    status: status,
                    department_id: departmentId,
                    password: password,
                    role: role
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            )

            alert("Employee Created")
            fetchEmployees()



        } catch (error: any) {
            console.log("Error data")
            console.log(
                error.response?.data

            )
            alert(JSON.stringify(error.response?.data))

        }
    }


    // =========================
    // Delete Employee
    // =========================

    const deleteEmployee = async (
        employeeId: number
    ) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this employee?"
        )

        if (!confirmed) {
            return
        }

        try {

            const token = localStorage.getItem(
                "token"
            )

            await axios.delete(
                `http://127.0.0.1:5000/employees/delete/${employeeId}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            )

            alert("Employee Deleted")
            fetchEmployees()



        } catch (error) {

            console.log(error)

        }
    }


    return (
        <div className="employees-page">
            <Navbar />

            <div className="employees-page__content">
                <section className="employees-page__hero">
                    <header className="employees-page__header">
                        <div>
                            <p className="employees-page__eyebrow">Employee management</p>
                            <h1 className="employees-page__hero-title">Manage your workforce with clarity</h1>
                            <p className="employees-page__intro">
                                Add, update, and review employee records in a polished dashboard designed for operational ease and readability.
                            </p>
                        </div>
                    </header>

                    <div className="employees-page__stats">
                        <div className="employees-page__stat-card">
                            <span className="employees-page__stat-label">Employees</span>
                            <strong>{totalEmployees}</strong>
                        </div>
                        <div className="employees-page__stat-card">
                            <span className="employees-page__stat-label">Active</span>
                            <strong>{activeEmployees}</strong>
                        </div>
                    </div>
                </section>

                <section className="employees-page__panel">
                    <div className="employees-page__panel-header">
                        <div>
                            <h2>{editingEmployeeId ? "Update employee" : "New employee"}</h2>
                            <p>
                                Use this form to keep employee profiles accurate and aligned with your company structure.
                            </p>
                        </div>
                    </div>

                    <form
                        className="employees-page__form"
                        onSubmit={editingEmployeeId ? updateEmployee : createEmployee}
                    >
                        <div className="employees-page__row">
                            <div className="employees-page__field">
                                <label htmlFor="employee-name">Name</label>
                                <input
                                    id="employee-name"
                                    type="text"
                                    className="employees-page__input"
                                    placeholder="Full name"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                />
                            </div>

                            <div className="employees-page__field">
                                <label htmlFor="employee-email">Email</label>
                                <input
                                    id="employee-email"
                                    type="email"
                                    className="employees-page__input"
                                    placeholder="name@company.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="employees-page__row">
                            <div className="employees-page__field">
                                <label htmlFor="employee-mobile">Mobile</label>
                                <input
                                    id="employee-mobile"
                                    type="text"
                                    className="employees-page__input"
                                    placeholder="01012345678"
                                    value={mobile}
                                    onChange={(e) => setMobile(e.target.value)}
                                />
                            </div>

                            <div className="employees-page__field">
                                <label htmlFor="employee-title">Title</label>
                                <input
                                    id="employee-title"
                                    type="text"
                                    className="employees-page__input"
                                    placeholder="Job title"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="employees-page__row">
                            <div className="employees-page__field">
                                <label htmlFor="employee-status">Status</label>
                                <select
                                    id="employee-status"
                                    className="employees-page__select"
                                    value={status}
                                    onChange={(e) => setStatus(e.target.value)}
                                >
                                    <option value="">Select status</option>
                                    <option value="active">Active</option>
                                    <option value="inactive">Inactive</option>
                                </select>
                            </div>

                            <div className="employees-page__field">
                                <label htmlFor="employee-hire-date">Hire date</label>
                                <input
                                    id="employee-hire-date"
                                    type="date"
                                    className="employees-page__input"
                                    value={hireDate}
                                    onChange={(e) => setHireDate(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="employees-page__field">
                            <label htmlFor="employee-address">Address</label>
                            <textarea
                                id="employee-address"
                                className="employees-page__textarea"
                                placeholder="Employee address"
                                value={address}
                                onChange={(e) => setAddress(e.target.value)}
                            />
                        </div>

                        {localStorage.getItem("role") === "admin" && (
                            <div className="employees-page__field">
                                <label htmlFor="company-select">Company</label>
                                <select
                                    id="company-select"
                                    className="employees-page__select"
                                    value={selectedCompanyId}
                                    onChange={(e) => setSelectedCompanyId(e.target.value)}
                                >
                                    <option value="">Select company</option>
                                    {companies.map((company: any) => (
                                        <option key={company.id} value={company.id}>
                                            {company.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}

                        <div className="employees-page__row">
                            <div className="employees-page__field">
                                <label htmlFor="department-select">Department</label>
                                <select
                                    id="department-select"
                                    className="employees-page__select"
                                    value={departmentId}
                                    onChange={(e) => setDepartmentId(e.target.value)}
                                >
                                    <option value="">Select department</option>
                                    {departments.map((department: any) => (
                                        <option key={department.id} value={department.id}>
                                            {department.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {!editingEmployeeId && (
                                <div className="employees-page__field">
                                    <label htmlFor="employee-password">Password</label>
                                    <input
                                        id="employee-password"
                                        type="password"
                                        className="employees-page__input"
                                        placeholder="Enter a secure password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                    />
                                </div>
                            )}
                        </div>

                        <div className="employees-page__field">
                            <label htmlFor="employee-role">Role</label>
                            <select
                                id="employee-role"
                                className="employees-page__select"
                                value={role}
                                onChange={(e) => setRole(e.target.value)}
                            >
                                <option value="">Select role</option>
                                <option value="employee">Employee</option>
                                <option value="hr_manager">HR Manager</option>
                            </select>
                        </div>

                        <button className="employees-page__button" type="submit">
                            {editingEmployeeId ? "Update Employee" : "Create Employee"}
                        </button>
                    </form>
                </section>

                <section className="employees-page__panel">
                    <div className="employees-page__panel-header">
                        <div>
                            <h2>Employee directory</h2>
                            <p>
                                Browse employee profiles in a clean card layout and manage records from one place.
                            </p>
                        </div>
                    </div>

                    {employees.length === 0 ? (
                        <div className="employees-page__empty">No employees found.</div>
                    ) : (
                        <div className="employees-page__list">
                            {employees.map((employee: any) => (
                                <article key={employee.id} className="employees-page__card">
                                    <div className="employees-page__card-top">
                                        <div>
                                            <h3>{employee.name}</h3>
                                            <p>{employee.title || "No title assigned"}</p>
                                            <p>{employee.email}</p>
                                        </div>
                                        <span className="employees-page__badge">
                                            {employee.status?.toUpperCase() || "N/A"}
                                        </span>
                                    </div>

                                    <div>
                                        <p>
                                            <strong>Mobile:</strong> {employee.mobile || "-"}
                                        </p>
                                        <p>
                                            <strong>Department:</strong> {employee.department_name || "-"}
                                        </p>
                                        <p>
                                            <strong>Days employed:</strong> {employee.days_employed || 0}
                                        </p>
                                    </div>

                                    <div className="employees-page__actions">
                                        <button
                                            type="button"
                                            className="employees-page__action-btn employees-page__action-btn--edit"
                                            onClick={() => {
                                                setEditingEmployeeId(employee.id)
                                                setName(employee.name)
                                                setEmail(employee.email)
                                                setMobile(employee.mobile)
                                                setAddress(employee.address)
                                                setTitle(employee.title)
                                                setHireDate(employee.hire_date || "")
                                                setStatus(employee.status)
                                                setPassword(employee.password || "")
                                                setRole(employee.role)
                                            }}
                                        >
                                            Edit
                                        </button>
                                        <button
                                            type="button"
                                            className="employees-page__action-btn employees-page__action-btn--delete"
                                            onClick={() => deleteEmployee(employee.id)}
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </div>
    )
}

export default EmployeesPage