
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  Compass,
  Search,
  History,
  AudioWaveform,
  LogOut,
  CircleUserRound,
} from "lucide-react";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <aside className="sidebar">
      <Link to="/" className="sidebar-logo">
        <AudioWaveform size={26} />
        <span>NEPHIX MUSIC</span>
      </Link>

      <div className="sidebar-section">
        <p className="sidebar-heading">DISCOVER</p>

        <Link to="/" className="sidebar-link">
          <Compass size={19} />
          <span>Explore</span>
        </Link>

        <Link to="/search" className="sidebar-link">
          <Search size={19} />
          <span>Search</span>
        </Link>

        <Link to="/recently-played" className="sidebar-link">
          <History size={19} />
          <span>Recently Played</span>
        </Link>
      </div>

      <div className="sidebar-bottom">
        <div className="sidebar-user">
          <CircleUserRound size={19} />
          <span>{user?.username}</span>
        </div>

        <button className="sidebar-logout" onClick={handleLogout}>
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Navbar;
