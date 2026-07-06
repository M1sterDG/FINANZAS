'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const ENLACES = [
  { href: '/simulaciones', label: 'Simulaciones' },
  { href: '/simulaciones/nueva', label: 'Nueva simulación' },
  { href: '/clientes', label: 'Clientes' },
  { href: '/vehiculos', label: 'Vehículos' },
];

export function NavLinks() {
  const pathname = usePathname();

  return (
    <nav className="flex items-center gap-1 text-sm">
      {ENLACES.map((enlace) => {
        const activo = enlace.href === '/simulaciones' ? pathname === enlace.href : pathname.startsWith(enlace.href);
        return (
          <Link
            key={enlace.href}
            href={enlace.href}
            aria-current={activo ? 'page' : undefined}
            className={`rounded-full px-3.5 py-1.5 font-medium transition-colors ${
              activo ? 'bg-white/10 text-white' : 'text-slate-300 hover:bg-white/5 hover:text-white'
            }`}
          >
            {enlace.label}
          </Link>
        );
      })}
    </nav>
  );
}
