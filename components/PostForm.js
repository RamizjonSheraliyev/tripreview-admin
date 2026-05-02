'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { Upload, X, Loader2, Save, Plus, Trash2, GripVertical } from 'lucide-react';
import api, { IMG } from '../lib/api';

const slugify = (s) => s.toString().toLowerCase().trim()
  .replace(/\s+/g, '-').replace(/[^\w\-]+/g, '').replace(/\-\-+/g, '-');

export default function PostForm({ initialData = null, postId = null }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [form, setForm] = useState({
    title: '',
    excerpt: '',
    coverImage: '',
    category: 'Travel',
    tags: [],
    readTime: 5,
    isPublished: true,
    isFeatured: false,
    quickAnswer: {
      title: 'Quick answer — skip to what applies to you',
      items: []
    },
    sections: [{ id: 'section-1', title: '', content: '' }],
    ...initialData
  });

  const [tagsInput, setTagsInput] = useState((initialData?.tags || []).join(', '));

  const update = (field, value) => setForm({ ...form, [field]: value });

  const uploadCover = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('type', 'posts');
      const { data } = await api.post('/upload/single?type=posts', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      update('coverImage', data.url);
      toast.success('Rasm yuklandi');
    } catch {
      toast.error('Xatolik');
    } finally {
      setUploading(false);
    }
  };

  // Sections
  const addSection = () => {
    setForm({
      ...form,
      sections: [...form.sections, { id: `section-${Date.now()}`, title: '', content: '' }]
    });
  };

  const updateSection = (idx, field, value) => {
    const newSections = [...form.sections];
    newSections[idx] = { ...newSections[idx], [field]: value };
    // id'ni title'dan avtomatik yasash
    if (field === 'title' && !newSections[idx].idEdited) {
      newSections[idx].id = slugify(value || `section-${idx + 1}`);
    }
    setForm({ ...form, sections: newSections });
  };

  const removeSection = (idx) => {
    setForm({ ...form, sections: form.sections.filter((_, i) => i !== idx) });
  };

  const moveSection = (idx, dir) => {
    const newSections = [...form.sections];
    const target = idx + dir;
    if (target < 0 || target >= newSections.length) return;
    [newSections[idx], newSections[target]] = [newSections[target], newSections[idx]];
    setForm({ ...form, sections: newSections });
  };

  // Quick answer items
  const addQuickItem = () => {
    setForm({
      ...form,
      quickAnswer: {
        ...form.quickAnswer,
        items: [...form.quickAnswer.items, { situation: '', solution: '', description: '' }]
      }
    });
  };

  const updateQuickItem = (idx, field, value) => {
    const items = [...form.quickAnswer.items];
    items[idx] = { ...items[idx], [field]: value };
    setForm({ ...form, quickAnswer: { ...form.quickAnswer, items } });
  };

  const removeQuickItem = (idx) => {
    setForm({
      ...form,
      quickAnswer: { ...form.quickAnswer, items: form.quickAnswer.items.filter((_, i) => i !== idx) }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.excerpt) return toast.error('Sarlavha va qisqa tavsif majburiy');

    setLoading(true);
    try {
      const payload = {
        ...form,
        tags: tagsInput.split(',').map(t => t.trim()).filter(Boolean),
        readTime: Number(form.readTime) || 5
      };

      if (postId) {
        await api.put(`/posts/${postId}`, payload);
        toast.success('Yangilandi');
      } else {
        await api.post('/posts', payload);
        toast.success('Yaratildi');
      }
      router.push('/posts');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Xatolik');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-5xl space-y-6">
      {/* Asosiy */}
      <Section title="Asosiy ma'lumot">
        <div className="space-y-4">
          <Field label="Sarlavha *">
            <input required value={form.title} onChange={(e) => update('title', e.target.value)}
              placeholder="Getting from Dubai Airport to Your Hotel..."
              className="input" />
          </Field>

          <Field label="Qisqa tavsif (excerpt) *">
            <textarea required rows={3} value={form.excerpt} onChange={(e) => update('excerpt', e.target.value)}
              placeholder="You've just landed at DXB..." className="input resize-none" />
          </Field>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Field label="Kategoriya">
              <select value={form.category} onChange={(e) => update('category', e.target.value)} className="input">
                <option>Travel</option><option>News</option><option>Tips</option><option>Guide</option>
              </select>
            </Field>
            <Field label="Taglar (vergul bilan)">
              <input value={tagsInput} onChange={(e) => setTagsInput(e.target.value)}
                placeholder="dubai, metro, airport" className="input" />
            </Field>
            <Field label="O'qish vaqti (daqiqa)">
              <input type="number" value={form.readTime} onChange={(e) => update('readTime', e.target.value)}
                className="input" />
            </Field>
          </div>
        </div>
      </Section>

      {/* Cover image */}
      <Section title="Bosh rasm (cover)">
        {form.coverImage ? (
          <div className="relative inline-block">
            <img src={IMG(form.coverImage)} alt="" className="w-64 h-40 object-cover rounded-lg border border-gray-border" />
            <button type="button" onClick={() => update('coverImage', '')}
              className="absolute top-2 right-2 bg-red-500 text-white w-7 h-7 rounded-full flex items-center justify-center">
              <X size={14} />
            </button>
          </div>
        ) : (
          <label className="border-2 border-dashed border-gray-border rounded-lg p-6 w-64 h-40 flex flex-col items-center justify-center cursor-pointer hover:border-primary transition">
            {uploading ? <Loader2 className="animate-spin text-gray-text" /> : <Upload className="text-gray-text" size={24} />}
            <span className="text-xs text-gray-text mt-2">Bosh rasm</span>
            <input type="file" accept="image/*" onChange={uploadCover} className="hidden" />
          </label>
        )}
      </Section>

      {/* Quick Answer */}
      <Section title="Quick Answer (ixtiyoriy jadval)">
        <Field label="Sarlavha">
          <input value={form.quickAnswer.title}
            onChange={(e) => update('quickAnswer', { ...form.quickAnswer, title: e.target.value })}
            className="input" />
        </Field>

        <div className="mt-4 space-y-3">
          {form.quickAnswer.items.map((item, i) => (
            <div key={i} className="border border-gray-border rounded-lg p-3 bg-gray-bg/30">
              <div className="flex items-start justify-between mb-2">
                <span className="text-xs font-medium text-gray-text">Qator #{i + 1}</span>
                <button type="button" onClick={() => removeQuickItem(i)} className="text-red-500 hover:bg-red-50 rounded p-1">
                  <Trash2 size={14} />
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                <input placeholder="Vaziyat (masalan: Travelling alone...)" value={item.situation}
                  onChange={(e) => updateQuickItem(i, 'situation', e.target.value)} className="input" />
                <input placeholder="Yechim (🚇 Take the metro)" value={item.solution}
                  onChange={(e) => updateQuickItem(i, 'solution', e.target.value)} className="input" />
                <input placeholder="Tavsif (AED 8-12, 30-40 min...)" value={item.description}
                  onChange={(e) => updateQuickItem(i, 'description', e.target.value)} className="input" />
              </div>
            </div>
          ))}
          <button type="button" onClick={addQuickItem}
            className="flex items-center gap-2 text-sm text-primary hover:bg-primary-light rounded-lg px-3 py-2">
            <Plus size={14} /> Qator qo'shish
          </button>
        </div>
      </Section>

      {/* Sections */}
      <Section title="Maqola bo'limlari">
        <div className="space-y-4">
          {form.sections.map((s, i) => (
            <div key={i} className="border border-gray-border rounded-lg p-4 bg-white">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <GripVertical className="text-gray-text" size={16} />
                  <span className="text-xs font-medium text-gray-text">Bo'lim #{i + 1}</span>
                </div>
                <div className="flex gap-1">
                  <button type="button" onClick={() => moveSection(i, -1)} disabled={i === 0}
                    className="text-xs px-2 py-1 bg-gray-bg rounded hover:bg-gray-200 disabled:opacity-30">↑</button>
                  <button type="button" onClick={() => moveSection(i, 1)} disabled={i === form.sections.length - 1}
                    className="text-xs px-2 py-1 bg-gray-bg rounded hover:bg-gray-200 disabled:opacity-30">↓</button>
                  <button type="button" onClick={() => removeSection(i)}
                    className="text-red-500 hover:bg-red-50 rounded p-1">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <input placeholder="Bo'lim sarlavhasi (masalan: Option 1 — Dubai Metro)"
                  value={s.title} onChange={(e) => updateSection(i, 'title', e.target.value)}
                  className="input font-semibold" />
                <input placeholder="ID (sidebar link uchun, avto-yaratiladi)"
                  value={s.id} onChange={(e) => updateSection(i, 'id', e.target.value)}
                  className="input text-xs text-gray-text" />
                <textarea rows={6} placeholder="HTML content (paragraph, ul, li, strong, a tags)"
                  value={s.content} onChange={(e) => updateSection(i, 'content', e.target.value)}
                  className="input resize-y font-mono text-xs" />
              </div>
            </div>
          ))}

          <button type="button" onClick={addSection}
            className="flex items-center gap-2 text-sm text-primary hover:bg-primary-light rounded-lg px-3 py-2 border border-dashed border-primary/30">
            <Plus size={14} /> Bo'lim qo'shish
          </button>
        </div>
      </Section>

      {/* Status */}
      <Section title="Holat">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <label className="flex items-center gap-2 border border-gray-border rounded-lg p-3 cursor-pointer">
            <input type="checkbox" checked={form.isPublished}
              onChange={(e) => update('isPublished', e.target.checked)} className="w-4 h-4 text-primary" />
            <span className="text-sm">Nashr qilingan</span>
          </label>
          <label className="flex items-center gap-2 border border-gray-border rounded-lg p-3 cursor-pointer">
            <input type="checkbox" checked={form.isFeatured}
              onChange={(e) => update('isFeatured', e.target.checked)} className="w-4 h-4 text-primary" />
            <span className="text-sm">Featured (bosh sahifada)</span>
          </label>
        </div>
      </Section>

      {/* Submit */}
      <div className="flex gap-3 sticky bottom-0 bg-white p-4 border-t border-gray-border -mx-6 md:-mx-8 px-6 md:px-8">
        <button type="button" onClick={() => router.back()}
          className="px-6 py-2.5 border border-gray-border rounded-lg text-sm hover:bg-gray-bg">
          Bekor qilish
        </button>
        <button type="submit" disabled={loading}
          className="flex-1 md:flex-none bg-primary hover:bg-primary-dark text-white px-6 py-2.5 rounded-lg font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-60">
          {loading ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />}
          {postId ? 'Yangilash' : 'Saqlash'}
        </button>
      </div>

      <style jsx>{`
        :global(.input) {
          width: 100%;
          padding: 0.625rem 0.75rem;
          border: 1px solid #E5E7EB;
          border-radius: 0.5rem;
          font-size: 0.875rem;
          outline: none;
          transition: border-color 0.2s;
        }
        :global(.input:focus) { border-color: #1ABC7B; }
      `}</style>
    </form>
  );
}

function Section({ title, children }) {
  return (
    <div className="bg-white border border-gray-border rounded-xl p-5">
      <h2 className="font-semibold mb-4">{title}</h2>
      {children}
    </div>
  );
}

function Field({ label, required, children }) {
  return (
    <div>
      <label className="block text-sm font-medium mb-1.5">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {children}
    </div>
  );
}
