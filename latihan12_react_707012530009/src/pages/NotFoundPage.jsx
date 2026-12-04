import { Link } from "react-router-dom";
import { btn, card } from "../styles";

export default function NotFoundPage() {
  return (
    <section className={`max-w-md mx-auto my-12 text-center ${card}`}>
      <h1 className="text-7xl font-extrabold text-primary-600">404</h1>
      <p className="mt-2 mb-6 text-xl font-bold">Halaman Tidak Ditemukan</p>
      <Link to="/" className={`inline-block ${btn}`}>Kembali ke Beranda</Link>
    </section>
  );
}