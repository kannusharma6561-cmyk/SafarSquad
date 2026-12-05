import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Compass, LogOut, PlusCircle, User, Menu, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    setMenuOpen(false);
    logout();
    navigate("/");
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="topbar">
      <div className="container topbar-inner">
        <div className="topbar-head">
          <Link to="/" className="brand-mark" onClick={closeMenu}>
            <span className="brand-stamp">
              <Compass size={20} />
            </span>
            <span>
              <span className="brand-name">SafarSquad</span>
              <span className="brand-sub">Co-Traveler Network</span>
            </span>
          </Link>

          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        <nav className={`nav-links ${menuOpen ? "open" : ""}`}>
          <NavLink
            to="/"
            end
            onClick={closeMenu}
            className={({ isActive }) =>
              `nav-link-item ${isActive ? "active" : ""}`
            }
          >
            Explore Squads
          </NavLink>

          <NavLink
            to="/create-trip"
            onClick={closeMenu}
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
                onClick={closeMenu}
                className={({ isActive }) =>
                  `nav-link-item ${isActive ? "active" : ""}`
                }
              >
                <User size={15} />
                {user?.name || "My Squads"}
              </NavLink>
              <button
                type="button"
                className="btn btn-outline nav-action-btn"
                onClick={handleLogout}
              >
                <LogOut size={14} />
                Logout
              </button>
            </>
          ) : (
            <Link
              to="/auth"
              onClick={closeMenu}
              className="btn btn-primary nav-action-btn"
            >
              Join / Sign In
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}