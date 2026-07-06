import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';

export default async function ClientesPage() {
  const supabase = await createClient();
  const { data: clientes } = await supabase.from('cliente').select('*').order('apellido');

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Clientes</h1>
          <p className="text-sm text-slate-500">Interesados registrados para seguimiento comercial.</p>
        </div>
        <Link href="/clientes/nuevo" className="boton-primario">
          <span aria-hidden="true">+</span> Nuevo cliente
        </Link>
      </div>

      <div className="tarjeta overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50/80 text-left text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Nombre</th>
              <th className="px-4 py-3">DNI/CE</th>
              <th className="px-4 py-3">Teléfono</th>
              <th className="px-4 py-3">Dirección</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {clientes?.map((cliente) => (
              <tr key={cliente.id_cliente} className="fila-tabla">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-bold text-indigo-700 ring-1 ring-inset ring-indigo-600/10">
                      {cliente.nombre?.charAt(0)}
                      {cliente.apellido?.charAt(0)}
                    </span>
                    <span className="font-medium text-slate-900">
                      {cliente.nombre} {cliente.apellido}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3 text-slate-600">{cliente.dni_ce}</td>
                <td className="px-4 py-3 text-slate-600">{cliente.telefono || '—'}</td>
                <td className="px-4 py-3 text-slate-600">{cliente.direccion || '—'}</td>
                <td className="px-4 py-3 text-right">
                  <Link href={`/clientes/${cliente.id_cliente}`} className="font-medium text-indigo-700 hover:text-indigo-800 hover:underline">
                    Editar
                  </Link>
                </td>
              </tr>
            ))}
            {!clientes?.length && (
              <tr>
                <td colSpan={5} className="px-4 py-16 text-center">
                  <p className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-lg">🧑‍💼</p>
                  <p className="mt-3 text-sm font-medium text-slate-500">Aún no hay clientes registrados.</p>
                  <Link href="/clientes/nuevo" className="mt-1 inline-block text-sm font-medium text-indigo-700 hover:underline">
                    Registra el primero
                  </Link>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
