import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { cerrarSesion } from '@/lib/auth-actions';
import { NavLinks } from '@/components/NavLinks';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const inicial = (user.email ?? '?').charAt(0).toUpperCase();

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className="sticky top-0 z-40 border-b border-slate-800/60 bg-slate-900/95 text-white shadow-lg shadow-slate-900/10 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-6 py-3">
          <div className="flex items-center gap-8">
            <Link href="/simulaciones" className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-linear-to-br from-indigo-400 to-indigo-700 shadow-sm shadow-indigo-900/40">
                <svg viewBox="0 0 24 24" fill="none" className="h-4.5 w-4.5 text-white">
                  <path d="M4 16.5V10l2-4h12l2 4v6.5a1 1 0 0 1-1 1h-1a1 1 0 0 1-1-1V16H7v.5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
                  <circle cx="7.5" cy="16" r="1.3" fill="currentColor" />
                  <circle cx="16.5" cy="16" r="1.3" fill="currentColor" />
                </svg>
              </span>
              <span className="text-base font-bold tracking-tight">
                FinanCar <span className="hidden font-normal text-slate-400 sm:inline">· Compra Inteligente</span>
              </span>
            </Link>
            <NavLinks />
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 rounded-full bg-white/5 py-1 pl-1 pr-3 ring-1 ring-white/10">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-500 text-[11px] font-bold text-white">
                {inicial}
              </span>
              <span className="hidden text-xs text-slate-300 md:inline">{user.email}</span>
            </div>
            <form action={cerrarSesion}>
              <button type="submit" className="rounded-full border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-slate-600 hover:bg-slate-800">
                Cerrar sesión
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-8">{children}</main>
    </div>
  );
}
