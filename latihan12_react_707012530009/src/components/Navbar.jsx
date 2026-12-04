import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { btn, btnLight } from "../styles";

export default function Navbar() {
  const { token, user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/login");
  }

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200">
      <nav className="flex justify-between items-center max-w-screen-xl mx-auto px-4 py-3">
        <Link to="/" className="text-2xl font-bold text-gray-900">
          Blog<span className="text-primary-600">Laravel</span>
        </Link>
        <div className="flex items-center gap-2">
          {token ? (
            <>
              {user?.name && (
                <span className="hidden md:inline text-sm mr-2">
                  Halo, <b>{user.name}</b>
                </span>
              )}
              <Link to="/posts/new" className={btn}>Tulis Artikel</Link>
              <button onClick={handleLogout} className="text-sm px-2 hover:text-red-600 cursor-pointer">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className={btnLight}>Log in</Link>
              <Link to="/register" className={btn}>Register</Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}