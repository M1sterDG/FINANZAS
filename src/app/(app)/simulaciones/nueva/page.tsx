import { createClient } from '@/lib/supabase/server';
import { SimulacionForm } from './SimulacionForm';

export default async function NuevaSimulacionPage() {
  const supabase = await createClient();
  const [{ data: clientes }, { data: vehiculos }] = await Promise.all([
    supabase.from('cliente').select('id_cliente, nombre, apellido, dni_ce').order('apellido'),
    supabase.from('vehiculo').select('id_vehiculo, marca, modelo, anio, precio_lista, moneda_referencial').order('marca'),
  ]);

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-6 flex items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-base ring-1 ring-inset ring-indigo-600/10">📊</span>
        <div>
          <h1 className="text-xl font-bold text-slate-900">Nueva simulación de crédito</h1>
          <p className="text-sm text-slate-500">Método Francés Vencido Ordinario (base 360/30) con cuota balón — Compra Inteligente.</p>
        </div>
      </div>
      <SimulacionForm clientes={clientes ?? []} vehiculos={vehiculos ?? []} />
    </div>
  );
}
