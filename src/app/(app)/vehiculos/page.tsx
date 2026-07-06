import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';

export default async function VehiculosPage() {
  const supabase = await createClient();
  const { data: vehiculos } = await supabase.from('vehiculo').select('*').order('marca');

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Vehículos</h1>
          <p className="text-sm text-slate-500">Oferta vehicular disponible para simulación de crédito.</p>
        </div>
        <Link href="/vehiculos/nuevo" className="boton-primario">
          <span aria-hidden="true">+</span> Nuevo vehículo
        </Link>
      </div>

      <div className="tarjeta overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50/80 text-left text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Marca / Modelo</th>
              <th className="px-4 py-3">Año</th>
              <th className="px-4 py-3">Precio de lista</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {vehiculos?.map((vehiculo) => (
              <tr key={vehiculo.id_vehiculo} className="fila-tabla">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-sm">🚗</span>
                    <span className="font-medium text-slate-900">
                      {vehiculo.marca} {vehiculo.modelo}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3 text-slate-600">{vehiculo.anio}</td>
                <td className="px-4 py-3 text-slate-600">
                  <span className="font-medium text-slate-900">{vehiculo.moneda_referencial === 'Soles' ? 'S/' : 'US$'} {Number(vehiculo.precio_lista).toLocaleString('es-PE', { minimumFractionDigits: 2 })}</span>
                  <span className={`pastilla ml-2 ${vehiculo.moneda_referencial === 'Soles' ? 'pastilla-marca' : 'pastilla-exito'}`}>
                    {vehiculo.moneda_referencial}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <Link href={`/vehiculos/${vehiculo.id_vehiculo}`} className="font-medium text-indigo-700 hover:text-indigo-800 hover:underline">
                    Editar
                  </Link>
                </td>
              </tr>
            ))}
            {!vehiculos?.length && (
              <tr>
                <td colSpan={4} className="px-4 py-16 text-center">
                  <p className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-lg">🚗</p>
                  <p className="mt-3 text-sm font-medium text-slate-500">Aún no hay vehículos registrados.</p>
                  <Link href="/vehiculos/nuevo" className="mt-1 inline-block text-sm font-medium text-indigo-700 hover:underline">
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
