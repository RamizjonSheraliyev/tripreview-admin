'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { Upload, X, Loader2, Save } from 'lucide-react';
import api, { IMG } from '../../lib/api';

export default function CarForm({ initialData = null, carId = null }) {
  const router = useRouter();
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [form, setForm] = useState({
    title: '', brand: '', model: '', year: new Date().getFullYear(), color: '',
    mainImage: '', images: [],
    company: '',
    dailyPrice: '', weeklyPrice: '', monthlyPrice: '', currency: 'AED',
    bodyType: 'SUV', transmission: 'Automatic', engine: '', horsePower: '', seats: 5,
    shortDescription: '', detailedDescription: '',
    noDeposit: false, freeCancellation: false,
    minimumRentalDays: 1, mileageLimit: 250, minDriverAge: 21, overlimitCharge: 4,
    address: '', city: 'Dubai', latitude: '', longitude: '',
    isActive: true, isFeatured: false, isBestPrice: false,
    ...initialData
  });

  useEffect(() => {
    api.get('/companies?limit=100').then(res => setCompanies(res.data.companies || []));
  }, []);

  const handleChange = (field, value) => setForm({ ...form, [field]: value });

  const uploadFile = async (file, type = 'cars') => {
    const fd = new FormData();
    fd.append('file', file);
    fd.append('type', type);
    const { data } = await api.post(`/upload/single?type=${type}`, fd, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return data.url;
  };

  const handleMainImage = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadFile(file);
      setForm({ ...form, mainImage: url });
      toast.success('Bosh rasm yuklandi');
    } catch (err) {
      toast.error('Xatolik');
    } finally {
      setUploading(false);
    }
  };

  const handleImages = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    setUploading(true);
    try {
      const fd = new FormData();
      files.forEach(f => fd.append('files', f));
      fd.append('type', 'cars');
      const { data } = await api.post('/upload/multiple', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      const urls = data.files.map(f => f.url);
      setForm({ ...form, images: [...form.images, ...urls] });
      toast.success(`${urls.length} ta rasm yuklandi`);
    } catch (err) {
      toast.error('Xatolik');
    } finally {
      setUploading(false);
    }
  };

  const removeImage = (idx) => {
    setForm({ ...form, images: form.images.filter((_, i) => i !== idx) });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.mainImage) return toast.error('Bosh rasm majburiy');
    if (!form.company) return toast.error('Kompaniyani tanlang');

    setLoading(true);
    try {
      const payload = {
        ...form,
        dailyPrice: Number(form.dailyPrice),
        monthlyPrice: form.monthlyPrice ? Number(form.monthlyPrice) : undefined,
        horsePower: form.horsePower ? Number(form.horsePower) : undefined,
        seats: Number(form.seats),
        year: Number(form.year),
        latitude: form.latitude ? Number(form.latitude) : undefined,
        longitude: form.longitude ? Number(form.longitude) : undefined
      };

      if (carId) {
        await api.put(`/cars/${carId}`, payload);
        toast.success('Yangilandi');
      } else {
        await api.post('/cars', payload);
        toast.success('Qo\'shildi');
      }
      router.push('/cars');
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Nom *" required>
            <input type="text" required value={form.title} onChange={(e) => handleChange('title', e.target.value)}
              placeholder="BMW 430i cabrio (Blue), 2025" className="input" />
          </Field>
          <Field label="Kompaniya *" required>
            <select required value={form.company} onChange={(e) => handleChange('company', e.target.value)} className="input">
              <option value="">Tanlang...</option>
              {companies.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </Field>
          <Field label="Brend *"><input required value={form.brand} onChange={(e) => handleChange('brand', e.target.value)} placeholder="BMW" className="input" /></Field>
          <Field label="Model *"><input required value={form.model} onChange={(e) => handleChange('model', e.target.value)} placeholder="430i cabrio" className="input" /></Field>
          <Field label="Yil *"><input type="number" required value={form.year} onChange={(e) => handleChange('year', e.target.value)} className="input" /></Field>
          <Field label="Rang"><input value={form.color} onChange={(e) => handleChange('color', e.target.value)} placeholder="Blue" className="input" /></Field>
        </div>
      </Section>

      {/* Rasmlar */}
      <Section title="Rasmlar">
        <div className="mb-4">
          <label className="block text-sm font-medium mb-2">Bosh rasm *</label>
          {form.mainImage ? (
            <div className="relative inline-block">
              <img src={IMG(form.mainImage)} alt="" className="w-48 h-32 object-cover rounded-lg border border-gray-border" />
              <button type="button" onClick={() => handleChange('mainImage', '')}
                className="absolute top-2 right-2 bg-red-500 text-white w-7 h-7 rounded-full flex items-center justify-center">
                <X size={14} />
              </button>
            </div>
          ) : (
            <label className="border-2 border-dashed border-gray-border rounded-lg p-6 w-48 h-32 flex flex-col items-center justify-center cursor-pointer hover:border-primary transition">
              {uploading ? <Loader2 className="animate-spin text-gray-text" /> : <Upload className="text-gray-text" size={24} />}
              <span className="text-xs text-gray-text mt-2">Bosh rasm</span>
              <input type="file" accept="image/*" onChange={handleMainImage} className="hidden" />
            </label>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Galereya</label>
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
            {form.images.map((img, i) => (
              <div key={i} className="relative aspect-square">
                <img src={IMG(img)} alt="" className="w-full h-full object-cover rounded-lg border border-gray-border" />
                <button type="button" onClick={() => removeImage(i)}
                  className="absolute top-1 right-1 bg-red-500 text-white w-6 h-6 rounded-full flex items-center justify-center">
                  <X size={12} />
                </button>
              </div>
            ))}
            <label className="border-2 border-dashed border-gray-border rounded-lg aspect-square flex flex-col items-center justify-center cursor-pointer hover:border-primary transition">
              {uploading ? <Loader2 className="animate-spin text-gray-text" size={18} /> : <Upload className="text-gray-text" size={18} />}
              <span className="text-xs text-gray-text mt-1">Qo'shish</span>
              <input type="file" accept="image/*" multiple onChange={handleImages} className="hidden" />
            </label>
          </div>
        </div>
      </Section>

      {/* Narxlar */}
      <Section title="Narxlar">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Field label="Kunlik narx *"><input type="number" required value={form.dailyPrice} onChange={(e) => handleChange('dailyPrice', e.target.value)} placeholder="352" className="input" /></Field>
          <Field label="Oylik narx"><input type="number" value={form.monthlyPrice} onChange={(e) => handleChange('monthlyPrice', e.target.value)} placeholder="8500" className="input" /></Field>
          <Field label="Valyuta">
            <select value={form.currency} onChange={(e) => handleChange('currency', e.target.value)} className="input">
              <option>AED</option><option>USD</option><option>EUR</option>
            </select>
          </Field>
        </div>
      </Section>

      {/* Features */}
      <Section title="Xususiyatlari">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Field label="Tana tipi">
            <select value={form.bodyType} onChange={(e) => handleChange('bodyType', e.target.value)} className="input">
              <option>SUV</option><option>Sedan</option><option>Coupe</option><option>Convertible</option>
              <option>Hatchback</option><option>Van</option><option>Pickup</option><option>Sport</option>
            </select>
          </Field>
          <Field label="Transmissiya">
            <select value={form.transmission} onChange={(e) => handleChange('transmission', e.target.value)} className="input">
              <option>Automatic</option><option>Manual</option>
            </select>
          </Field>
          <Field label="Dvigatel"><input value={form.engine} onChange={(e) => handleChange('engine', e.target.value)} placeholder="Petrol, 2.0L" className="input" /></Field>
          <Field label="Ot kuchi (HP)"><input type="number" value={form.horsePower} onChange={(e) => handleChange('horsePower', e.target.value)} placeholder="258" className="input" /></Field>
          <Field label="O'rindiqlar"><input type="number" value={form.seats} onChange={(e) => handleChange('seats', e.target.value)} className="input" /></Field>
        </div>
      </Section>

      {/* Descriptions */}
      <Section title="Tavsif">
        <Field label="Qisqa tavsif">
          <input value={form.shortDescription} onChange={(e) => handleChange('shortDescription', e.target.value)}
            placeholder="Oilaviy sayohat uchun qulay SUV" className="input" />
        </Field>
        <Field label="To'liq tavsif">
          <textarea rows={5} value={form.detailedDescription} onChange={(e) => handleChange('detailedDescription', e.target.value)}
            placeholder="Batafsil tavsif..." className="input resize-none" />
        </Field>
      </Section>

      {/* Rental terms */}
      <Section title="Ijara shartlari">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="flex items-center gap-2 border border-gray-border rounded-lg p-3 cursor-pointer">
            <input type="checkbox" checked={form.noDeposit} onChange={(e) => handleChange('noDeposit', e.target.checked)} className="w-4 h-4 text-primary" />
            <span className="text-sm">Depozitsiz (No deposit)</span>
          </label>
          <label className="flex items-center gap-2 border border-gray-border rounded-lg p-3 cursor-pointer">
            <input type="checkbox" checked={form.freeCancellation} onChange={(e) => handleChange('freeCancellation', e.target.checked)} className="w-4 h-4 text-primary" />
            <span className="text-sm">Bepul bekor qilish</span>
          </label>
        </div>
      </Section>

      {/* Cheklovlar */}
      <Section title="Cheklovlar">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Field label="Min. ijara (kun)"><input type="number" value={form.minimumRentalDays} onChange={(e) => handleChange('minimumRentalDays', e.target.value)} className="input" /></Field>
          <Field label="Yurish limiti (km/kun)"><input type="number" value={form.mileageLimit} onChange={(e) => handleChange('mileageLimit', e.target.value)} className="input" /></Field>
          <Field label="Min. haydovchi yoshi"><input type="number" value={form.minDriverAge} onChange={(e) => handleChange('minDriverAge', e.target.value)} className="input" /></Field>
          <Field label="Limitdan ortiq (AED/km)"><input type="number" value={form.overlimitCharge} onChange={(e) => handleChange('overlimitCharge', e.target.value)} className="input" /></Field>
        </div>
      </Section>

      {/* Location */}
      <Section title="Manzil">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Manzil (to'liq)">
            <input value={form.address} onChange={(e) => handleChange('address', e.target.value)}
              placeholder="Warehouse 4 - 5th Street - Al Quoz - Dubai" className="input" />
          </Field>
          <Field label="Shahar">
            <select value={form.city} onChange={(e) => handleChange('city', e.target.value)} className="input">
              <option>Dubai</option><option>Abu Dhabi</option><option>Sharjah</option><option>Ras Al Khaimah</option>
            </select>
          </Field>
          <Field label="Latitude"><input type="number" step="any" value={form.latitude} onChange={(e) => handleChange('latitude', e.target.value)} placeholder="25.1412" className="input" /></Field>
          <Field label="Longitude"><input type="number" step="any" value={form.longitude} onChange={(e) => handleChange('longitude', e.target.value)} placeholder="55.2326" className="input" /></Field>
        </div>
      </Section>

      {/* Status */}
      <Section title="Holat">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <label className="flex items-center gap-2 border border-gray-border rounded-lg p-3 cursor-pointer">
            <input type="checkbox" checked={form.isActive} onChange={(e) => handleChange('isActive', e.target.checked)} className="w-4 h-4 text-primary" />
            <span className="text-sm">Faol (ko'rinadigan)</span>
          </label>
          <label className="flex items-center gap-2 border border-gray-border rounded-lg p-3 cursor-pointer">
            <input type="checkbox" checked={form.isFeatured} onChange={(e) => handleChange('isFeatured', e.target.checked)} className="w-4 h-4 text-primary" />
            <span className="text-sm">Featured (bosh sahifada)</span>
          </label>
          <label className="flex items-center gap-2 border border-gray-border rounded-lg p-3 cursor-pointer">
            <input type="checkbox" checked={form.isBestPrice} onChange={(e) => handleChange('isBestPrice', e.target.checked)} className="w-4 h-4 text-primary" />
            <span className="text-sm">Best price badge</span>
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
          {carId ? 'Yangilash' : 'Saqlash'}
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
