import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import { alertErr, btn, card, input } from "../styles";

// Sama dengan aturan mimes dan max:5120 pada StorePostRequest Laravel
const ACCEPTED_FILES =
  ".jpg,.jpeg,.png,.gif,.webp,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.zip";
const MAX_FILE_SIZE = 5 * 1024 * 1024;

export default function PostFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isEdit = Boolean(id);

  const [form, setForm] = useState({ title: "", content: "" });
  const [file, setFile] = useState(null);
  const [currentFileName, setCurrentFileName] = useState("");
  const [removeFile, setRemoveFile] = useState(false);
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [isNotOwner, setIsNotOwner] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    async function loadPost() {
      try {
        const data = await apiRequest(`/posts/${id}`);
        if (user && Number(data.user_id) !== Number(user.id)) {
          setIsNotOwner(true);
          setError("Anda tidak memiliki hak akses untuk mengedit artikel milik pengguna lain.");
          return;
        }
        setForm({ title: data.title, content: data.content });
        setCurrentFileName(data.file_name || "");
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadPost();
  }, [id, isEdit, user]);

  function handleChange(e) {
    setForm((c) => ({ ...c, [e.target.name]: e.target.value }));
  }

  function handleFileChange(e) {
    const selected = e.target.files[0] || null;
    if (selected && selected.size > MAX_FILE_SIZE) {
      setError("Ukuran file maksimal 5 MB.");
      e.target.value = "";
      setFile(null);
      return;
    }
    setError("");
    setFile(selected);
    if (selected) setRemoveFile(false);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    const formData = new FormData();
    formData.append("title", form.title);
    formData.append("content", form.content);
    if (file) formData.append("file", file);
    if (isEdit) {
      formData.append("_method", "PATCH"); // method spoofing
      if (!file && removeFile) formData.append("remove_file", "1");
    }

    try {
      const data = await apiRequest(isEdit ? `/posts/${id}` : "/posts", {
        method: "POST",
        body: formData,
      });
      navigate(`/posts/${data.id ?? id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <p className="text-center py-16 text-gray-500">Memuat form...</p>;

  return (
    <section className={`max-w-2xl mx-auto ${card}`}>
      <Link to={isEdit ? `/posts/${id}` : "/"} className="text-sm text-gray-500 hover:text-primary-600">
        ← Batal & Kembali
      </Link>
      <h1 className="mt-3 mb-6 text-2xl font-bold">{isEdit ? "Edit Artikel" : "Tulis Artikel Baru"}</h1>
      {error && <div className={alertErr}><b>Error:</b> {error}</div>}

      {isNotOwner ? (
        <Link to={`/posts/${id}`} className={`inline-block ${btn}`}>Lihat Artikel Ini</Link>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="title" className="block mb-2 text-sm font-medium">Judul Artikel</label>
            <input id="title" name="title" value={form.title} onChange={handleChange}
              maxLength={200} className={input} required />
          </div>
          <div>
            <label htmlFor="content" className="block mb-2 text-sm font-medium">Konten Artikel</label>
            <textarea id="content" name="content" rows="8" value={form.content}
              onChange={handleChange} className={input} required />
          </div>
          <div>
            <label htmlFor="file" className="block mb-2 text-sm font-medium">
              Lampiran (opsional, maks. 5 MB)
            </label>
            <input id="file" name="file" type="file" accept={ACCEPTED_FILES}
              onChange={handleFileChange} className={input} />
            <p className="mt-1 text-xs text-gray-500">Gambar, PDF, dokumen Office, txt, atau zip.</p>
            {isEdit && currentFileName && !file && (
              <label className="mt-3 flex items-center gap-2 text-sm">
                <input type="checkbox" checked={removeFile}
                  onChange={(e) => setRemoveFile(e.target.checked)} />
                Hapus lampiran saat ini ({currentFileName})
              </label>
            )}
          </div>
          <button type="submit" disabled={submitting} className={`w-full ${btn}`}>
            {submitting ? "Menyimpan..." : isEdit ? "Simpan Perubahan" : "Terbitkan Artikel"}
          </button>
        </form>
      )}
    </section>
  );
}