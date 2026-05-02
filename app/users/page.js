'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function UsersRoot() {
  const router = useRouter();
  useEffect(() => { router.replace('/users/providers'); }, []);
  return null;
}
