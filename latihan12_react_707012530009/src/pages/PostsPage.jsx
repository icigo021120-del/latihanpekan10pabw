import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import { alertErr, btn, card } from "../styles";

function formatDate(dateString) {
  if (!dateString) return "Baru saja";
  return new Date(dateString).toLocaleDateString("id-ID", {
    day: "numeric", month: "short", year: "numeric",
  });
}

export default function PostsPage() {
  const { token } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadPosts() {
      try {
        setPosts(await apiRequest("/posts"));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadPosts();
  }, []);

  return (
    <section>
      <div className="text-center mb-8">
        <h1 className="text-4xl font-extrabold mb-3">Our Blog</h1>
        <p className="text-gray-500">
          Jelajahi artikel yang dikelola melalui REST API Laravel dan ReactJS.
        </p>
        {token && (
          <Link to="/posts/new" className={`inline-block mt-5 ${btn}`}>
            Tulis Artikel Baru
          </Link>
        )}
      </div>

      {error && <div className={alertErr}><b>Error:</b> {error}</div>}

      {loading ? (
        <p className="text-center text-gray-500">Memuat artikel...</p>
      ) : posts.length === 0 && !error ? (
        <p className="text-center text-gray-500">Belum ada artikel.</p>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          {posts.map((post) => (
            <article key={post.id} className={`${card} flex flex-col gap-3`}>
              <div className="flex justify-between items-center text-sm text-gray-500">
                <span className="bg-primary-100 text-primary-800 px-2.5 py-0.5 rounded-sm text-xs font-medium">
                  {post.file_url ? "Ada Lampiran" : "Artikel"}
                </span>
                <span>{formatDate(post.created_at)}</span>
              </div>
              <h2 className="text-2xl font-bold">
                <Link to={`/posts/${post.id}`} className="hover:text-primary-600">{post.title}</Link>
              </h2>
              <p className="text-gray-500 line-clamp-3">{post.content}</p>
              <div className="flex justify-between items-center pt-3 border-t border-gray-100 text-sm">
                <span className="font-medium">{post.user?.name || `Pengguna #${post.user_id}`}</span>
                <Link to={`/posts/${post.id}`} className="text-primary-600 hover:underline">Read more →</Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}