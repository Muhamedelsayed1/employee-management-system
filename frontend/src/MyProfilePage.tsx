import {
  useEffect,
  useState
} from "react"

import axios from "axios"
import Navbar from "./Navbar"
import "./MyProfilePage.css"

function MyProfilePage() {

  // =========================
  // Profile State
  // =========================

  const [profile, setProfile] =
    useState<any>(null)

  // =========================
  // Fetch Profile
  // =========================

  const fetchProfile = async () => {

    try {

      const token = localStorage.getItem(
        "token"
      )

      const response = await axios.get(
        "http://127.0.0.1:5000/my-profile",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      console.log(response.data)

      setProfile(response.data)

    } catch (error) {

      console.log(error)

    }
  }

  // =========================
  // On Page Load
  // =========================

  useEffect(() => {

    fetchProfile()

  }, [])

  // =========================
  // Loading State
  // =========================

  if (!profile) {
    return <h1>Loading...</h1>
  }

  return (
    <div className="profile-page">
      <Navbar />

      <main className="profile-page__content">
        <section className="profile-page__hero">
          <div>
            <p className="profile-page__eyebrow">My profile</p>
            <h1 className="profile-page__title">Your employee profile</h1>
            <p className="profile-page__subtitle">
              A clean, professional overview of your personal and employment details.
            </p>
          </div>
        </section>

        <section className="profile-page__card">
          <div className="profile-page__card-header">
            <div>
              <h2>{profile.name}</h2>
              <p className="profile-page__role">{profile.title || "Employee"}</p>
            </div>
            <span className={`profile-page__status profile-page__status--${profile.status}`}>
              {profile.status?.toUpperCase() || "UNKNOWN"}
            </span>
          </div>

          <div className="profile-page__details">
            <div className="profile-page__detail-item">
              <span>Email</span>
              <strong>{profile.email}</strong>
            </div>
            <div className="profile-page__detail-item">
              <span>Mobile</span>
              <strong>{profile.mobile || "-"}</strong>
            </div>
            <div className="profile-page__detail-item">
              <span>Address</span>
              <strong>{profile.address || "-"}</strong>
            </div>
            <div className="profile-page__detail-item">
              <span>Hire date</span>
              <strong>{profile.hire_date || "-"}</strong>
            </div>
            <div className="profile-page__detail-item">
              <span>Days employed</span>
              <strong>{profile.days_employed ?? "-"}</strong>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}

export default MyProfilePage