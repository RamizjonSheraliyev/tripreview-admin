'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Loader2 } from 'lucide-react';
import api from '../../../lib/api';
import PostForm from '../../../components/PostForm';

export default function EditPostPage() {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/posts/id/${id}`)
      .then(res => setPost(res.data))
      .catch(() => setPost(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <div className="p-8 flex items-center gap-2 text-gray-text"><Loader2 className="animate-spin" size={18} /> Yuklanmoqda...</div>;
  }

  if (!post) {
    return <div className="p-8">Post topilmadi. <Link href="/posts" className="text-primary">Orqaga</Link></div>;
  }

  return (
    <div className="p-6 md:p-8">
      <Link href="/posts" className="inline-flex items-center gap-2 text-sm text-gray-text hover:text-dark mb-4">
        <ArrowLeft size={16} /> Orqaga
      </Link>
      <h1 className="text-2xl font-bold mb-6">Tahrirlash: {post.title}</h1>
      <PostForm initialData={post} postId={post._id} />
    </div>
  );
}
