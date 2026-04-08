"use client";

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { getToken } from '@/lib/auth';

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    if (getToken()) {
      router.push('/dashboard');
    }
  }, [router]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <div className="w-full max-w-md rounded-xl bg-white p-6 text-center shadow-md">
        <h1 className="mb-2 text-2xl font-bold text-slate-900">Invoice Dashboard</h1>
        <p className="mb-6 text-sm text-slate-600">
          Register or login to manage invoices with CRUD operations.
        </p>

        <div className="flex gap-3">
          <Link
            href="/login"
            className="flex-1 rounded bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700"
          >
            Login
          </Link>
          <Link
            href="/register"
            className="flex-1 rounded border border-indigo-600 px-4 py-2 text-indigo-600"
          >
            Register
          </Link>
        </div>
      </div>
    </main>
  );
}
