'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { Plus, Edit2, Trash2, Search, Eye } from 'lucide-react';
import api, { IMG } from '../../lib/api';

export default function AdminPosts() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [total, setTotal] = useState(0);

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: 50 });
      if (search) params.append('search', search);
      const { data } = await api.get(`/posts?${params}`);
      setPosts(data.posts);
      setTotal(data.total);
    } catch {
      toast.error('Xatolik');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPosts(); }, []);

  const handleDelete = async (id, title) => {
    if (!confirm(`"${title}" o'chirilsinmi?`)) return;
    try {
      await api.delete(`/posts/${id}`);
      toast.success('O\'chirildi');
      fetchPosts();
    } catch {
      toast.error('Xatolik');
    }
  };

  return (
    <div className="p-6 md:p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Postlar (Blog)</h1>
          <p className="text-sm text-gray-text mt-1">Jami: {total} ta</p>
        </div>
        <Link href="/posts/new"
          className="flex items-center gap-2 bg-primary hover:bg-primary-dark text-white px-4 py-2.5 rounded-lg text-sm font-medium transition">
          <Plus size={16} /> Yangi post
        </Link>
      </div>

      <div className="bg-white border border-gray-border rounded-xl p-4 mb-4 flex gap-3">
        <div className="flex-1 flex items-center border border-gray-border rounded-lg overflow-hidden">
          <Search className="ml-3 text-gray-text" size={18} />
          <input value={search} onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && fetchPosts()}
            placeholder="Qidirish..." className="flex-1 px-3 py-2.5 text-sm outline-none" />
        </div>
        <button onClick={fetchPosts} className="bg-primary text-white px-5 py-2.5 rounded-lg text-sm">Qidirish</button>
      </div>

      <div className="bg-white border border-gray-border rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-gray-text">Yuklanmoqda...</div>
        ) : posts.length === 0 ? (
          <div className="p-12 text-center">
            <div className="text-5xl mb-3">📰</div>
            <h3 className="font-semibold mb-2">Hali post yo'q</h3>
            <Link href="/posts/new" className="inline-block mt-3 bg-primary text-white px-5 py-2 rounded-lg text-sm">
              Birinchi postni yaratish
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-bg border-b border-gray-border">
                <tr>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-text uppercase">Post</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-text uppercase">Kategoriya</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-text uppercase">Sana</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-text uppercase">Status</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-gray-text uppercase">Amal</th>
                </tr>
              </thead>
              <tbody>
                {posts.map((p) => (
                  <tr key={p._id} className="border-b border-gray-border last:border-0 hover:bg-gray-bg/50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-16 h-10 bg-gray-bg rounded overflow-hidden">
                          {p.coverImage && <img src={IMG(p.coverImage)} alt="" className="w-full h-full object-cover" />}
                        </div>
                        <div className="min-w-0">
                          <div className="font-medium text-sm line-clamp-1">{p.title}</div>
                          <div className="text-xs text-gray-text">{p.readTime} min read · {p.viewsCount} views</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm">{p.category || '-'}</td>
                    <td className="px-4 py-3 text-sm text-gray-text">
                      {new Date(p.publishedAt || p.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        {p.isPublished
                          ? <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">Published</span>
                          : <span className="text-xs bg-gray-200 text-gray-700 px-2 py-0.5 rounded">Draft</span>}
                        {p.isFeatured && <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded">Featured</span>}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <a href={`http://localhost:3000/articles/${p.slug}`} target="_blank" rel="noreferrer"
                          className="p-2 hover:bg-gray-100 rounded" title="Ko'rish"><Eye size={16} /></a>
                        <Link href={`/posts/${p._id}`} className="p-2 hover:bg-gray-100 rounded" title="Tahrirlash">
                          <Edit2 size={16} />
                        </Link>
                        <button onClick={() => handleDelete(p._id, p.title)}
                          className="p-2 hover:bg-red-50 text-red-600 rounded" title="O'chirish">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
