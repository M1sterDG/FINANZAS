'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useActionState } from 'react';
import { iniciarSesion, type EstadoLogin } from './actions';

const estadoInicial: EstadoLogin = {};

function AvisoRegistro() {
  const searchParams = useSearchParams();
  const registrado = searchParams.get('registrado') === '1';

  if (!registrado) return null;

  return (
    <p className="mb-5 flex items-start gap-2 rounded-lg bg-indigo-500/10 px-3 py-2.5 text-sm text-indigo-200 ring-1 ring-inset ring-indigo-400/20">
      <span aria-hidden="true">✓</span>
      Cuenta creada. Si tu organización requiere confirmación por correo, revisa tu email antes de ingresar.
    </p>
  );
}

export default function LoginPage() {
  const [estado, formAction, pendiente] = useActionState(iniciarSesion, estadoInicial);

  return (
    <main className="fondo-auth flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-linear-to-br from-indigo-400 to-indigo-700 shadow-lg shadow-indigo-900/40 ring-1 ring-white/10">
            <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6 text-white">
              <path d="M4 16.5V10l2-4h12l2 4v6.5a1 1 0 0 1-1 1h-1a1 1 0 0 1-1-1V16H7v.5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
              <circle cx="7.5" cy="16" r="1.4" fill="currentColor" />
              <circle cx="16.5" cy="16" r="1.4" fill="currentColor" />
              <path d="M5 11h14" stroke="currentColor" strokeWidth="1.6" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">FinanCar</h1>
          <p className="mt-1 text-sm text-slate-400">Compra Inteligente · Panel de la entidad financiera</p>
        </div>

        <Suspense fallback={null}>
          <AvisoRegistro />
        </Suspense>

        <form action={formAction} className="space-y-4 rounded-2xl border border-white/10 bg-white/[0.04] p-6 shadow-2xl shadow-black/40 backdrop-blur-xl">
          <div>
            <label className="campo-label text-slate-200" htmlFor="email">Email</label>
            <input id="email" name="email" type="email" required autoComplete="email" className="campo-input" placeholder="analista@financar.pe" />
          </div>
          <div>
            <label className="campo-label text-slate-200" htmlFor="password">Contraseña</label>
            <input id="password" name="password" type="password" required autoComplete="current-password" className="campo-input" placeholder="••••••••" />
          </div>

          {estado.error && (
            <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300 ring-1 ring-inset ring-red-500/20">{estado.error}</p>
          )}

          <button type="submit" disabled={pendiente} className="boton-primario w-full">
            {pendiente ? 'Ingresando…' : 'Ingresar'}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-slate-400">
          ¿No tienes cuenta?{' '}
          <Link href="/registro" className="font-medium text-indigo-300 hover:text-indigo-200">
            Regístrate
          </Link>
        </p>
      </div>
    </main>
  );
}
