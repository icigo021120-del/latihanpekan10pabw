import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import { alertErr, btnDanger, btnLight, card } from "../styles";

function isImageFile(fileName) {
  return /\.(jpe?g|png|gif|webp)$/i.test(fileName || "");
}

export default function PostDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadPost() {
      try {
        setPost(await apiRequest(`/posts/${id}`));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadPost();
  }, [id]);

  async function handleDelete() {
    if (!window.confirm("Hapus artikel ini beserta lampirannya? Tindakan ini tidak dapat dibatalkan.")) return;
    setError("");
    setDeleting(true);
    try {
      await apiRequest(`/posts/${id}`, { method: "DELETE" });
      navigate("/");
    } catch (err) {
      setError(err.message);
      setDeleting(false);
    }
  }

  if (loading) return <p className="text-center py-16 text-gray-500">Memuat artikel...</p>;

  if (!post) {
    return (
      <div className={`max-w-xl mx-auto text-center ${card}`}>
        <div className={alertErr}>{error || "Post tidak ditemukan"}</div>
        <Link to="/" className="text-primary-600 hover:underline">← Kembali ke daftar artikel</Link>
      </div>
    );
  }

  // Kepemilikan dicek dari kolom user_id milik tabel posts Laravel
  const isPostAuthor = Boolean(
    user && post.user_id && Number(user.id) === Number(post.user_id),
  );

  return (
    <article className={`max-w-3xl mx-auto ${card}`}>
      <Link to="/" className="text-sm text-gray-500 hover:text-primary-600">← Kembali ke Semua Artikel</Link>
      <h1 className="mt-4 mb-2 text-3xl font-extrabold">{post.title}</h1>
      <p className="text-sm text-gray-500 mb-4">
        {post.user?.name || `Pengguna #${post.user_id}`}
        {post.user?.email && ` (${post.user.email})`}
      </p>

      {error && <div className={alertErr}>{error}</div>}

      {isPostAuthor && (
        <div className="flex gap-3 pb-5 mb-5 border-b border-gray-100">
          <Link to={`/posts/${id}/edit`} className={btnLight}>Edit Artikel</Link>
          <button onClick={handleDelete} disabled={deleting} className={btnDanger}>
            {deleting ? "Menghapus..." : "Delete Artikel"}
          </button>
        </div>
      )}

      <div className="whitespace-pre-line text-lg mb-8">{post.content}</div>

      {post.file_url && (
        <section className="p-4 bg-gray-50 rounded-xl border border-gray-200">
          <h2 className="font-semibold mb-3">Lampiran</h2>
          {isImageFile(post.file_name) && (
            <img src={post.file_url} alt={post.file_name} className="mb-3 max-h-96 rounded-lg" />
          )}
          <a href={post.file_url} target="_blank" rel="noreferrer"
            className="text-primary-600 hover:underline text-sm">
            Buka / unduh {post.file_name}
          </a>
        </section>
      )}
    </article>
  );
}