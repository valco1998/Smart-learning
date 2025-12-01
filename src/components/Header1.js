import React from 'react'
import { Link } from 'react-router-dom'
import { useFireAuthContext } from '../firebase/FireAuthContext'
import { auth } from '../firebase/config/firebase'
import { useLogoutFire } from "../firebase/hooks/fireAuthHooks"
import { useNavigate } from 'react-router-dom'

export default function Header1() {
  const { userFire } = useFireAuthContext()
  const { logout } = useLogoutFire(auth)
  const navigate = useNavigate(auth)

  return (
    <header
      className="container-fluid"
      style={{
        background: "#4f86ed",
        boxShadow: "0 2px 5px rgba(0,0,0,0.1)"
      }}
    >
      <div className="container py-2">
        <div className="d-flex justify-content-between align-items-center">

          {/* לוגו */}
          <h2 className="m-0 fw-bold" style={{ color: "white", letterSpacing: "1px" }}>
            Noon
          </h2>

          {/* תפריט */}
          <nav>
            <ul className="d-flex gap-4 list-unstyled m-0 align-items-center">
              <li><Link className="text-white text-decoration-none fw-medium" to="/">Home</Link></li>
              <li><Link className="text-white text-decoration-none fw-medium" to="/about">About</Link></li>
              <li><Link className="text-white text-decoration-none fw-medium" to="/teacherscheduleform">TeacherScheduleForm</Link></li>
              {!userFire?.email &&
                <>
                  <li><Link className="text-white text-decoration-none fw-medium" to="/signup">Sign up</Link></li>
                  <li><Link className="text-white text-decoration-none fw-medium" to="/login">Log in</Link></li>
                </>
              }

            </ul>
          </nav>

          {/* מייל של המשתמש */}
          {userFire?.email && (
            <div className="d-flex align-items-center gap-2">
              <span style={{ fontSize: "18px", color: "white" }}>🎓</span>
              <div
                style={{
                  background: "rgba(0,0,0,0.35)",
                  color: "white",
                  padding: "6px 14px",
                  borderRadius: "20px",
                  fontSize: "0.9rem",
                  fontWeight: "500",
                  backdropFilter: "blur(3px)"
                }}
              >
                {userFire.displayName}
                <button
                  onClick={async () => {
                    if (window.confirm("Are you sure log out from site ?")) {
                      await logout();
                      navigate("/login");
                    }
                  }}
                  className="ms-3"
                  style={{
                    background: "#fff",
                    color: "#4f86ed",
                    border: "1px solid #4f86ed",
                    padding: "5px 14px",
                    borderRadius: "18px",
                    fontSize: "0.85rem",
                    fontWeight: "600",
                    cursor: "pointer",
                    transition: "0.2s"
                  }}
                >
                  Log out
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </header>
  )
}
