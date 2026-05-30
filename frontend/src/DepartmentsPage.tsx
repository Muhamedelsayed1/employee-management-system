import {
    useEffect,
    useState,
    type FormEvent
} from "react"

import axios from "axios"
import Navbar from "./Navbar"
import "./DepartmentsPage.css"

function DepartmentsPage() {
    const [departments, setDepartments] = useState<any[]>([])
    const [departmentName, setDepartmentName] = useState("")
    const role = localStorage.getItem("role")
    const [companies, setCompanies] = useState<any[]>([])
    const [selectedCompanyId, setSelectedCompanyId] = useState("")
    const [editingDepartmentId, setEditingDepartmentId] = useState<number | null>(null)
    const companyId = localStorage.getItem("company_id")
    const isAdmin = role === "admin"
    const totalDepartments = departments.length
    const totalEmployees = departments.reduce(
        (sum, department) => sum + Number(department.active_employees_count || 0),
        0
    )

    const fetchDepartments = async () => {
        try {
            const token = localStorage.getItem("token")
            const response = await axios.get("http://127.0.0.1:5000/departments", {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })
            setDepartments(response.data)
        } catch (error) {
            console.log(error)
        }
    }

    useEffect(() => {
        fetchDepartments()
        if (role === "admin") {
            fetchCompanies()
        }
    }, [])

    const fetchCompanies = async () => {
        try {
            const token = localStorage.getItem("token")
            const response = await axios.get("http://127.0.0.1:5000/companies", {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })
            setCompanies(response.data)
        } catch (error) {
            console.log(error)
        }
    }

    const createDepartment = async (e: FormEvent) => {
        e.preventDefault()
        try {
            const token = localStorage.getItem("token")
            await axios.post("http://127.0.0.1:5000/departments/create", {
                name: departmentName,
                company_id: role === "admin" ? Number(selectedCompanyId) : Number(companyId)
            }, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })
            alert("Department Created Successfully")
            setDepartmentName("")
            fetchDepartments()
        } catch (error) {
            console.log(error)
        }
    }

    const updateDepartment = async (e: FormEvent) => {
        e.preventDefault()
        try {
            const token = localStorage.getItem("token")
            await axios.patch(`http://127.0.0.1:5000/departments/${editingDepartmentId}`, {
                name: departmentName
            }, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })
            alert("Department Updated Successfully")
            setDepartmentName("")
            setEditingDepartmentId(null)
            fetchDepartments()
        } catch (error) {
            console.log(error)
        }
    }

    const deleteDepartment = async (departmentId: number) => {
        const confirmed = window.confirm("Are you sure you want to delete this department?")
        if (!confirmed) {
            return
        }
        try {
            const token = localStorage.getItem("token")
            await axios.delete(`http://127.0.0.1:5000/departments/${departmentId}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })
            alert("Department Deleted Successfully")
            fetchDepartments()
        } catch (error) {
            console.log(error)
        }
    }

    return (
        <div className="departments-page">
            <Navbar />

            <div className="departments-page__content">
                <section className="departments-page__hero">
                    <header className="departments-page__header">
                        <div>
                            <p className="departments-page__eyebrow">Departments management</p>
                            <h1>Department directory and operations</h1>
                            <p className="departments-page__intro">
                                Create, update, and review departments with a polished management experience that is easy on the eyes.
                            </p>
                        </div>
                    </header>

                    <div className="departments-page__stats">
                        <div className="departments-page__stat-card">
                            <span className="departments-page__stat-label">Departments</span>
                            <strong>{totalDepartments}</strong>
                        </div>
                    <div className="departments-page__stat-card">
                        <span className="departments-page__stat-label">Active employees</span>
                        <strong>{totalEmployees}</strong>
                    </div>
                    {isAdmin && (
                        <div className="departments-page__stat-card">
                            <span className="departments-page__stat-label">Companies</span>
                            <strong>{companies.length}</strong>
                        </div>
                    )}
                </div>
                </section>

                <section className="departments-page__panel">
                    <div className="departments-page__panel-header">
                        <div>
                            <h2>{editingDepartmentId ? "Edit Department" : "New Department"}</h2>
                            <p>
                                Use this form to keep the department list accurate and aligned with your company structure.
                            </p>
                        </div>
                    </div>

                    <form
                        className="departments-page__form"
                        onSubmit={editingDepartmentId ? updateDepartment : createDepartment}
                    >
                        <div className="departments-page__field">
                            <label htmlFor="department-name">Department name</label>
                            <input
                                id="department-name"
                                name="departmentName"
                                type="text"
                                className="departments-page__input"
                                placeholder="e.g. Product Operations"
                                value={departmentName}
                                onChange={(e) => setDepartmentName(e.target.value)}
                            />
                        </div>

                        {isAdmin && (
                            <div className="departments-page__field">
                                <label htmlFor="company-select">Company</label>
                                <select
                                    id="company-select"
                                    className="departments-page__select"
                                    value={selectedCompanyId}
                                    onChange={(e) => setSelectedCompanyId(e.target.value)}
                                >
                                    <option value="">Select company</option>
                                    {companies.map((company) => (
                                        <option key={company.id} value={company.id}>
                                            {company.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}

                        <button className="departments-page__button" type="submit">
                            {editingDepartmentId ? "Update Department" : "Create Department"}
                        </button>
                    </form>
                </section>

                <section className="departments-page__panel">
                    <div className="departments-page__panel-header">
                        <div>
                            <h2>Department directory</h2>
                            <p>
                                Review active departments and manage them from an easy, modern card list.
                            </p>
                        </div>
                    </div>

                    {departments.length === 0 ? (
                        <div className="departments-page__empty">
                            No departments found yet.
                        </div>
                    ) : (
                        <div className="departments-page__list">
                            {departments.map((department) => (
                                <article key={department.id} className="departments-page__card">
                                    <div className="departments-page__card-top">
                                        <div>
                                            <h3>{department.name}</h3>
                                            <p>Company ID: {department.company_id}</p>
                                        </div>
                                        <span className="departments-page__badge">
                                            {department.active_employees_count} employees
                                        </span>
                                    </div>

                                    <div className="departments-page__actions">
                                        <button
                                            type="button"
                                            className="departments-page__action-btn departments-page__action-btn--edit"
                                            onClick={() => {
                                                setEditingDepartmentId(department.id)
                                                setDepartmentName(department.name)
                                            }}
                                        >
                                            Edit
                                        </button>
                                        <button
                                            type="button"
                                            className="departments-page__action-btn departments-page__action-btn--delete"
                                            onClick={() => deleteDepartment(department.id)}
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

export default DepartmentsPage
