import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { getSessionUser } from '@/src/lib/auth/session';
import { homePathForRole } from '@/src/lib/auth/roles';

export default function HomePage() {
  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <Suspense fallback={<Splash />}>
        <HomeRedirect />
      </Suspense>
    </main>
  );
}

async function HomeRedirect() {
  await connection();
  const user = await getSessionUser();
  return redirect(user ? homePathForRole(user.role) : '/login');
}

function Splash() {
  return (
    <div className="sigap-glass-shell flex flex-col items-center gap-3 rounded-[28px] px-10 py-8">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FBBF24] to-[#F59E0B] text-[#0B1E47] shadow-md shadow-amber-500/30">
        <svg viewBox="0 0 24 24" fill="currentColor" className="h-6 w-6" aria-hidden="true">
          <path d="M3.75 8.25a.75.75 0 0 1 .75-.75h2.89l5.05-3.366A1 1 0 0 1 14 4.966V19.034a1 1 0 0 1-1.56.832L7.39 16.5H4.5a.75.75 0 0 1-.75-.75V8.25zm12.5 1.5a1 1 0 0 1 1 1 3.5 3.5 0 0 1 0 2.5 1 1 0 1 1-1.898-.633 1.5 1.5 0 0 0 0-1.234 1 1 0 0 1 .898-.633zM18 5.75a1 1 0 0 1 1 1 7.5 7.5 0 0 1 0 10.5 1 1 0 1 1-1.5-1.32 5.5 5.5 0 0 0 0-7.86 1 1 0 0 1 .5-2.32z" />
        </svg>
      </div>
      <p className="text-base font-extrabold tracking-tight text-ink">SIGAP Surabaya</p>
      <p className="text-xs font-medium text-muted">Memuat portal layanan...</p>
    </div>
  );
}
