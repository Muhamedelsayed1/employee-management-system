import {
    useEffect,
    useState
} from "react"

import axios from "axios"
import Navbar from "./Navbar"
import "./DashboardPage.css"

function DashboardPage() {

    // =========================
    // Companies State
    // =========================

    const [companies, setCompanies]
        = useState<any[]>([])
    const [companyName, setCompanyName]
        = useState("")
    const [
        editingCompanyId,
        setEditingCompanyId
    ] = useState<number | null>(null)
    // =========================
    // Fetch Companies
    // =========================

    const fetchCompanies = async () => {

        try {

            const token = localStorage.getItem(
                "token"
            )

            const response = await axios.get(
                "http://127.0.0.1:5000/companies",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            )

            console.log(response.data)

            setCompanies(response.data)

        } catch (error) {

            console.log(error)

        }
    }

    // =========================
    // On Page Load
    // =========================

    useEffect(() => {

        fetchCompanies()

    }, [])

    const createCompany = async (
        e: React.FormEvent
    ) => {

        e.preventDefault()

        try {

            const token = localStorage.getItem(
                "token"
            )

            await axios.post(
                "http://127.0.0.1:5000/companies/create",
                {
                    name: companyName
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            )

            alert("Company Created")

            // Clear Input
            setCompanyName("")

            // Refresh Companies
            fetchCompanies()

        } catch (error) {

            console.log(error)

        }
    }
    // =========================
    // Update Company
    // =========================
    const updateCompany = async (
        e: React.FormEvent
    ) => {

        e.preventDefault()

        try {

            const token = localStorage.getItem(
                "token"
            )

            await axios.patch(
                `http://127.0.0.1:5000/companies/${editingCompanyId}`,
                {
                    name: companyName
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            )

            alert("Company Updated")

            // Reset Form
            setCompanyName("")
            setEditingCompanyId(null)

            // Refresh Companies
            fetchCompanies()

        } catch (error) {

            console.log(error)

        }
    }
    // =========================
    // Delete Company
    // =========================

    const deleteCompany = async (
        companyId: number
    ) => {

        try {

            const token = localStorage.getItem(
                "token"
            )

            await axios.delete(
                `http://127.0.0.1:5000/companies/${companyId}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            )

            alert("Company Deleted")

            // Refresh Companies
            fetchCompanies()

        } catch (error) {

            console.log(error)

        }
    }


    return (
        <div className="dashboard-page">
            <Navbar />

            <div className="dashboard-page__content">
                <section className="dashboard-page__hero">
                    <header className="dashboard-page__header">
                        <div>
                            <p className="dashboard-page__eyebrow">Admin dashboard</p>
                            <h1 className="dashboard-page__hero-title">Company operations and oversight</h1>
                            <p className="dashboard-page__intro">
                                Add, update, and manage companies with a clean interface designed for fast administration and better visibility.
                            </p>
                        </div>
                    </header>
                </section>

                <section className="dashboard-page__panel">
                    <div className="dashboard-page__panel-header">
                        <div>
                            <h2>{editingCompanyId ? "Edit company" : "Create company"}</h2>
                            <p>
                                Use this form to keep your company list up to date and aligned with team structure.
                            </p>
                        </div>
                    </div>

                    <form
                        className="dashboard-page__form"
                        onSubmit={editingCompanyId ? updateCompany : createCompany}
                    >
                        <div className="dashboard-page__field">
                            <label htmlFor="company-name">Company name</label>
                            <input
                                id="company-name"
                                type="text"
                                className="dashboard-page__input"
                                placeholder="e.g. Acme Corporation"
                                value={companyName}
                                onChange={(e) => setCompanyName(e.target.value)}
                            />
                        </div>

                        <button className="dashboard-page__button" type="submit">
                            {editingCompanyId ? "Update Company" : "Create Company"}
                        </button>
                    </form>
                </section>

                <section className="dashboard-page__panel">
                    <div className="dashboard-page__panel-header">
                        <div>
                            <h2>Company directory</h2>
                            <p>
                                Review all companies at a glance and manage them from a clean list of cards.
                            </p>
                        </div>
                    </div>

                    {companies.length === 0 ? (
                        <div className="dashboard-page__empty">No companies found.</div>
                    ) : (
                        <div className="dashboard-page__list">
                            {companies.map((company) => (
                                <article key={company.id} className="dashboard-page__card">
                                    <div className="dashboard-page__card-top">
                                        <div>
                                            <h3>{company.name}</h3>
                                            <p>{company.total_departments} departments · {company.total_employees} employees</p>
                                        </div>
                                        <span className="dashboard-page__badge">Company</span>
                                    </div>

                                    <div className="dashboard-page__actions">
                                        <button
                                            type="button"
                                            className="dashboard-page__action-btn dashboard-page__action-btn--edit"
                                            onClick={() => {
                                                setEditingCompanyId(company.id)
                                                setCompanyName(company.name)
                                            }}
                                        >
                                            Edit
                                        </button>
                                        <button
                                            type="button"
                                            className="dashboard-page__action-btn dashboard-page__action-btn--delete"
                                            onClick={() => deleteCompany(company.id)}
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

export default DashboardPage