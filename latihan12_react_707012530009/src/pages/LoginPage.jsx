import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import { alertErr, alertOk, btn, card, input } from "../styles";

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function handleChange(e) {
    setForm((c) => ({ ...c, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const data = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify(form),
      });
      login(data.access_token, data.user);
      navigate(location.state?.from || "/", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className={`max-w-md mx-auto my-10 ${card}`}>
      <h1 className="text-2xl font-bold text-center mb-6">Login ke Akun Anda</h1>
      {location.state?.message && <div className={alertOk}>{location.state.message}</div>}
      {error && <div className={alertErr}><b>Error:</b> {error}</div>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="email" className="block mb-2 text-sm font-medium">Alamat Email</label>
          <input id="email" name="email" type="email" value={form.email}
            onChange={handleChange} className={input} required />
        </div>
        <div>
          <label htmlFor="password" className="block mb-2 text-sm font-medium">Kata Sandi</label>
          <input id="password" name="password" type="password" value={form.password}
            onChange={handleChange} className={input} required />
        </div>
        <button type="submit" disabled={submitting} className={`w-full ${btn}`}>
          {submitting ? "Memeriksa kredensial..." : "Masuk sekarang"}
        </button>
      </form>
      <p className="mt-6 text-sm text-center text-gray-500">
        Belum punya akun? <Link to="/register" className="text-primary-600 hover:underline">Daftar di sini</Link>
      </p>
    </section>
  );
}