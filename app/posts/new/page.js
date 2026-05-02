'use client';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import PostForm from '../../../components/PostForm';

export default function NewPostPage() {
  return (
    <div className="p-6 md:p-8">
      <Link href="/posts" className="inline-flex items-center gap-2 text-sm text-gray-text hover:text-dark mb-4">
        <ArrowLeft size={16} /> Orqaga
      </Link>
      <h1 className="text-2xl font-bold mb-6">Yangi post yaratish</h1>
      <PostForm />
    </div>
  );
}
