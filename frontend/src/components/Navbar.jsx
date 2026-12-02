import { Link, NavLink, useNavigate } from "react-router-dom";
import { Compass, LogOut, PlusCircle, User } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="topbar">
      <div className="container topbar-inner">
        <Link to="/" className="brand-mark">
          <span className="brand-stamp">
            <Compass size={19} />
          </span>
          <span>
            <span className="brand-name">SafarSquad</span>
            <span className="brand-sub">Co-Traveler Network</span>
          </span>
        </Link>

        <nav className="nav-links">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `nav-link-item ${isActive ? "active" : ""}`
            }
          >
            Explore Squads
          </NavLink>

          <NavLink
            to="/create-trip"
            className={({ isActive }) =>
              `nav-link-item ${isActive ? "active" : ""}`
            }
          >
            <PlusCircle size={15} />
            Plan a Trip
          </NavLink>

          {isAuthenticated ? (
            <>
              <NavLink
                to="/profile"
                className={({ isActive }) =>
                  `nav-link-item ${isActive ? "active" : ""}`
                }
              >
                <User size={15} />
                {user?.name || "My Squads"}
              </NavLink>
              <button
                type="button"
                className="btn btn-outline"
                onClick={handleLogout}
              >
                <LogOut size={14} />
                Logout
              </button>
            </>
          ) : (
            <Link to="/auth" className="btn btn-primary">
              Join / Sign In
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}