import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../api/client";
import { alertErr, btn, card, input } from "../styles";

const FIELDS = [
  ["name", "text", "Nama Lengkap"],
  ["email", "email", "Alamat Email"],
  ["password", "password", "Kata Sandi (min. 8 karakter)"],
];

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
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
      await apiRequest("/auth/register", {
        method: "POST",
        body: JSON.stringify(form),
      });
      navigate("/login", {
        state: { message: "Registrasi berhasil. Silakan login dengan akun Anda." },
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className={`max-w-md mx-auto my-10 ${card}`}>
      <h1 className="text-2xl font-bold text-center mb-6">Buat Akun Baru</h1>
      {error && <div className={alertErr}><b>Error:</b> {error}</div>}
      <form onSubmit={handleSubmit} className="space-y-4">
        {FIELDS.map(([name, type, label]) => (
          <div key={name}>
            <label htmlFor={name} className="block mb-2 text-sm font-medium">{label}</label>
            <input
              id={name} name={name} type={type}
              value={form[name]} onChange={handleChange}
              minLength={name === "password" ? 8 : undefined}
              className={input} required
            />
          </div>
        ))}
        <button type="submit" disabled={submitting} className={`w-full ${btn}`}>
          {submitting ? "Mendaftarkan akun..." : "Daftar sekarang"}
        </button>
      </form>
      <p className="mt-6 text-sm text-center text-gray-500">
        Sudah punya akun? <Link to="/login" className="text-primary-600 hover:underline">Login di sini</Link>
      </p>
    </section>
  );
}