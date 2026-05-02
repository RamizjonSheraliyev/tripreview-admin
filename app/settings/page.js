'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import api, { IMG } from '../../lib/api';
import toast from 'react-hot-toast';
import Cookies from 'js-cookie';
import { Trash2, Loader2 } from 'lucide-react';

export default function SettingsMyAccountPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [country, setCountry] = useState('Uzbekistan');
  const [phone, setPhone] = useState('');
  const [avatar, setAvatar] = useState('');
  const [oldPwd, setOldPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const u = Cookies.get('user');
    if (u) {
      try {
        const parsed = JSON.parse(u);
        setUser(parsed);
        setName(`${parsed.firstName || ''} ${parsed.lastName || ''}`.trim());
        setEmail(parsed.email || '');
        setPhone(parsed.phone || '');
        setAvatar(parsed.avatar || '');
      } catch {}
    }
  }, []);

  const editField = async (field, value) => {
    try {
      const payload = {};
      if (field === 'name') {
        const [firstName, ...rest] = value.split(' ');
        payload.firstName = firstName;
        payload.lastName = rest.join(' ');
      } else {
        payload[field] = value;
      }
      await api.put('/users/public', payload);
      toast.success('Saqlandi');
    } catch { toast.error('Xato'); }
  };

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
      await api.put('/users/public', { avatar: data.url });
      toast.success('Avatar yangilandi');
    } catch { toast.error('Xato'); }
    finally { setUploading(false); }
  };

  const updatePwd = async () => {
    if (newPwd && newPwd !== confirmPwd) return toast.error('Parollar mos emas');
    try {
      await api.put('/users/password', { oldPassword: oldPwd, newPassword: newPwd });
      toast.success('Parol yangilandi');
      setOldPwd(''); setNewPwd(''); setConfirmPwd('');
    } catch (err) { toast.error(err.response?.data?.message || 'Xato'); }
  };

  return (
    <div className="p-6 lg:p-8 max-w-3xl">
      <div className="text-sm text-gray-500 mb-2">⚙️ Settings <span className="text-gray-300">/</span> My account</div>

      <div className="flex items-center gap-6 border-b border-gray-200 mb-6">
        <Link href="/settings" className="pb-3 border-b-2 border-gray-900 text-gray-900 font-semibold text-sm">My account</Link>
        <Link href="/settings/admins" className="pb-3 text-sm text-gray-500 hover:text-gray-900">Admins</Link>
      </div>

      <h2 className="text-lg font-bold mb-5">My account</h2>

      {/* Avatar */}
      <div className="flex items-center justify-between mb-5 pb-5 border-b border-gray-100">
        <div className="flex items-center gap-4">
          <span className="text-sm font-medium w-20">Avatar</span>
          <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden">
            {avatar ? <img src={IMG(avatar)} alt="" className="w-full h-full object-cover" />
              : <span className="text-xl font-bold text-gray-400">{name?.[0] || 'A'}</span>}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs border border-gray-200 rounded-lg px-3 py-1.5 hover:bg-gray-50 cursor-pointer">
            {uploading ? <Loader2 className="animate-spin" size={12} /> : 'Upload'}
            <input type="file" accept="image/*" onChange={uploadAvatar} className="hidden" />
          </label>
          {avatar && (
            <button onClick={() => { setAvatar(''); api.put('/users/public', { avatar: '' }); }}
              className="text-xs text-red-600 hover:underline flex items-center gap-1">
              <Trash2 size={12} /> Delete image
            </button>
          )}
        </div>
      </div>

      {/* Name */}
      <Row label="Name" value={name} onChange={setName} onSave={() => editField('name', name)} />
      <Row label="Email" value={email} onChange={setEmail} onSave={() => editField('email', email)} />
      <Row label="Country" value={country} onChange={setCountry} onSave={() => editField('country', country)} />
      <Row label="Phone" value={phone} onChange={setPhone} onSave={() => editField('phone', phone)} />

      {/* Password */}
      <div className="mt-8">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold">Password</h3>
          <button onClick={updatePwd}
            className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-1.5 rounded-lg text-sm">
            Update
          </button>
        </div>

        <div className="space-y-3">
          <PwdRow label="Enter password" value={oldPwd} onChange={setOldPwd} placeholder="●●●●●●●●●●●●●" />
          <PwdRow label="Confirm password" value={confirmPwd} onChange={setConfirmPwd} placeholder="●●●●●●●●●●●●●" />
        </div>
        <p className="text-xs text-gray-400 mt-3">If you do not wish to change your password, then just leave the field empty.</p>
      </div>
    </div>
  );
}

function Row({ label, value, onChange, onSave }) {
  const [editing, setEditing] = useState(false);
  return (
    <div className="flex items-center justify-between py-3 border-b border-gray-100">
      <span className="text-sm font-medium w-20">{label}</span>
      <input value={value || ''} onChange={(e) => onChange(e.target.value)} disabled={!editing}
        className={`flex-1 mx-4 px-3 py-2 text-sm rounded-lg border outline-none ${
          editing ? 'border-primary' : 'border-transparent bg-gray-50'
        }`} />
      <button onClick={() => { if (editing) onSave?.(); setEditing(!editing); }}
        className="text-xs border border-gray-200 rounded-lg px-3 py-1.5 hover:bg-gray-50">
        {editing ? 'Save' : 'Edit'}
      </button>
    </div>
  );
}

function PwdRow({ label, value, onChange, placeholder }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm w-32 text-gray-600">{label}</span>
      <input type="password" value={value} onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="flex-1 ml-4 px-3 py-2 text-sm rounded-lg border border-gray-200 outline-none focus:border-primary" />
    </div>
  );
}
