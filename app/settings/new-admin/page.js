'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import api, { IMG } from '../../../lib/api';
import toast from 'react-hot-toast';
import { Trash2, Loader2 } from 'lucide-react';

export default function NewAdminPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [country, setCountry] = useState('');
  const [phone, setPhone] = useState('');
  const [permissions, setPermissions] = useState('System');
  const [password, setPassword] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [avatar, setAvatar] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  const uploadAvatar = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('type', 'avatars');
      const { data } = await api.post('/upload/single?type=avatars', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setAvatar(data.url);
    } catch { toast.error('Xato'); }
    finally { setUploading(false); }
  };

  const handleSubmit = async () => {
    if (password !== confirmPwd) return toast.error('Parollar mos emas');
    if (!email || !password) return toast.error('Email va parol kerak');

    setLoading(true);
    try {
      const [firstName, ...rest] = name.split(' ');
      await api.post('/auth/register', {
        firstName, lastName: rest.join(' '), email, phone, password,
        avatar, role: 'admin', isVerified: true
      });
      toast.success('Yangi admin qo\'shildi');
      router.push('/settings/admins');
    } catch (err) { toast.error(err.response?.data?.message || 'Xato'); }
    finally { setLoading(false); }
  };

  return (
    <div className="p-6 lg:p-8 max-w-3xl">
      <div className="text-sm text-gray-500 mb-2">⚙️ Settings <span className="text-gray-300">/</span> New admin</div>

      <div className="flex items-center gap-6 border-b border-gray-200 mb-6">
        <Link href="/settings" className="pb-3 text-sm text-gray-500 hover:text-gray-900">My account</Link>
        <Link href="/settings/admins" className="pb-3 text-sm text-gray-500 hover:text-gray-900">Admins</Link>
      </div>

      <h2 className="text-lg font-bold mb-5">Add new admin</h2>

      {/* Avatar */}
      <div className="flex items-center justify-between mb-5 pb-5 border-b border-gray-100">
        <div className="flex items-center gap-4">
          <span className="text-sm font-medium w-20">Avatar</span>
          <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden">
            {avatar ? <img src={IMG(avatar)} alt="" className="w-full h-full object-cover" />
              : <span className="text-xl">👤</span>}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs border border-gray-200 rounded-lg px-3 py-1.5 hover:bg-gray-50 cursor-pointer">
            {uploading ? <Loader2 className="animate-spin" size={12} /> : 'Upload'}
            <input type="file" accept="image/*" onChange={uploadAvatar} className="hidden" />
          </label>
          {avatar && (
            <button onClick={() => setAvatar('')} className="text-xs text-red-600 hover:underline flex items-center gap-1">
              <Trash2 size={12} /> Delete image
            </button>
          )}
        </div>
      </div>

      <Field label="Name" value={name} onChange={setName} placeholder="Enter name" />
      <Field label="Email" value={email} onChange={setEmail} placeholder="enter@gmail.com" />
      <Field label="Country" value={country} onChange={setCountry} placeholder="Uzbekistan" />
      <Field label="Phone" value={phone} onChange={setPhone} placeholder="+99****74851" />

      <div className="flex items-center justify-between py-3 border-b border-gray-100">
        <span className="text-sm font-medium w-28">Permissions</span>
        <select value={permissions} onChange={(e) => setPermissions(e.target.value)}
          className="flex-1 ml-4 px-3 py-2 text-sm rounded-lg border border-gray-200 outline-none focus:border-primary bg-white">
          <option>System</option>
          <option>Limited</option>
          <option>Read only</option>
        </select>
      </div>

      <div className="mt-8">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold">Password</h3>
          <button onClick={handleSubmit} disabled={loading}
            className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-1.5 rounded-lg text-sm flex items-center gap-1 disabled:opacity-60">
            {loading && <Loader2 className="animate-spin" size={12} />}
            Update
          </button>
        </div>

        <div className="space-y-3">
          <div className="flex items-center">
            <span className="text-sm w-32 text-gray-600">Enter password</span>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
              placeholder="●●●●●●●●●●●●●"
              className="flex-1 ml-4 px-3 py-2 text-sm rounded-lg border border-gray-200 outline-none focus:border-primary" />
          </div>
          <div className="flex items-center">
            <span className="text-sm w-32 text-gray-600">Confirm password</span>
            <input type="password" value={confirmPwd} onChange={(e) => setConfirmPwd(e.target.value)}
              placeholder="●●●●●●●●●●●●●"
              className="flex-1 ml-4 px-3 py-2 text-sm rounded-lg border border-gray-200 outline-none focus:border-primary" />
          </div>
        </div>
        <p className="text-xs text-gray-400 mt-3">If you do not wish to change your password, then just leave the field empty.</p>
      </div>
    </div>
  );
}

function Field({ label, value, onChange, placeholder }) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-gray-100">
      <span className="text-sm font-medium w-28">{label}</span>
      <input value={value || ''} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
        className="flex-1 ml-4 px-3 py-2 text-sm rounded-lg border border-gray-200 outline-none focus:border-primary" />
    </div>
  );
}
