import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { formatFecha, formatMoneda, formatPorcentaje } from '@/lib/formato';

export default async function SimulacionesPage() {
  const supabase = await createClient();
  const { data: simulaciones } = await supabase
    .from('simulacion')
    .select('*, cliente(nombre, apellido), vehiculo(marca, modelo, anio)')
    .order('fecha_registro', { ascending: false });

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Mis simulaciones</h1>
          <p className="text-sm text-slate-500">Historial de simulaciones de crédito realizadas.</p>
        </div>
        <Link href="/simulaciones/nueva" className="boton-primario">
          <span aria-hidden="true">+</span> Nueva simulación
        </Link>
      </div>

      <div className="tarjeta overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50/80 text-left text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Fecha</th>
              <th className="px-4 py-3">Cliente</th>
              <th className="px-4 py-3">Vehículo</th>
              <th className="px-4 py-3">Precio de venta</th>
              <th className="px-4 py-3">Plazo</th>
              <th className="px-4 py-3">TCEA</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {simulaciones?.map((s) => (
              <tr key={s.id_simulacion} className="fila-tabla">
                <td className="px-4 py-3 text-slate-500">{formatFecha(s.fecha_registro)}</td>
                <td className="px-4 py-3 font-medium text-slate-900">
                  {s.cliente?.nombre} {s.cliente?.apellido}
                </td>
                <td className="px-4 py-3 text-slate-600">
                  {s.vehiculo?.marca} {s.vehiculo?.modelo} ({s.vehiculo?.anio})
                </td>
                <td className="px-4 py-3 text-slate-600">{formatMoneda(Number(s.precio_venta), s.moneda)}</td>
                <td className="px-4 py-3 text-slate-600">{s.plazo_meses} meses</td>
                <td className="px-4 py-3">
                  <span className="pastilla pastilla-marca">{s.tcea != null ? formatPorcentaje(Number(s.tcea)) : '—'}</span>
                </td>
                <td className="px-4 py-3 text-right">
                  <Link href={`/simulaciones/${s.id_simulacion}`} className="font-medium text-indigo-700 hover:text-indigo-800 hover:underline">
                    Ver detalle →
                  </Link>
                </td>
              </tr>
            ))}
            {!simulaciones?.length && (
              <tr>
                <td colSpan={7} className="px-4 py-16 text-center">
                  <p className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-lg">📊</p>
                  <p className="mt-3 text-sm font-medium text-slate-500">Aún no has creado ninguna simulación.</p>
                  <Link href="/simulaciones/nueva" className="mt-1 inline-block text-sm font-medium text-indigo-700 hover:underline">
                    Crea la primera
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
