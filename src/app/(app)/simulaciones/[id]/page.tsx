import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { formatFecha, formatMoneda, formatPorcentaje } from '@/lib/formato';

export default async function DetalleSimulacionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: simulacion } = await supabase
    .from('simulacion')
    .select('*, cliente(nombre, apellido, dni_ce), vehiculo(marca, modelo, anio)')
    .eq('id_simulacion', id)
    .single();

  if (!simulacion) {
    notFound();
  }

  const { data: cuotas } = await supabase
    .from('cuota')
    .select('*')
    .eq('id_simulacion', id)
    .order('nro_cuota');

  const ultimaCuota = cuotas?.[cuotas.length - 1];
  const cuotaBalon = Number(simulacion.precio_venta) * Number(simulacion.cuota_final_pct);
  const cuotaMensual = ultimaCuota ? Number(ultimaCuota.monto_cuota) - cuotaBalon : 0;

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            {simulacion.vehiculo?.marca} {simulacion.vehiculo?.modelo} ({simulacion.vehiculo?.anio})
          </h1>
          <p className="text-sm text-slate-500">
            Cliente: {simulacion.cliente?.nombre} {simulacion.cliente?.apellido} · {simulacion.cliente?.dni_ce} · Registrado el{' '}
            {formatFecha(simulacion.fecha_registro)}
          </p>
        </div>
        <Link href="/simulaciones" className="boton-secundario">← Volver al listado</Link>
      </div>

      {/* Indicadores clave */}
      <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-5">
        <Indicador icono="💵" titulo="Cuota mensual" valor={formatMoneda(cuotaMensual, simulacion.moneda)} />
        <Indicador icono="🎯" titulo="Cuota balón" valor={formatMoneda(cuotaBalon, simulacion.moneda)} />
        <Indicador icono="📈" titulo="VAN (deudor)" valor={formatMoneda(Number(simulacion.van), simulacion.moneda)} />
        <Indicador icono="🔁" titulo="TIR (deudor)" valor={formatPorcentaje(Number(simulacion.tir))} />
        <Indicador icono="⭐" titulo="TCEA" valor={formatPorcentaje(Number(simulacion.tcea))} destacado />
      </div>

      {/* Condiciones de la simulación */}
      <div className="tarjeta mb-6 grid grid-cols-2 gap-x-4 gap-y-5 p-6 text-sm md:grid-cols-4">
        <Dato etiqueta="Precio de venta" valor={formatMoneda(Number(simulacion.precio_venta), simulacion.moneda)} />
        <Dato etiqueta="Cuota inicial" valor={formatPorcentaje(Number(simulacion.cuota_inicial_pct))} />
        <Dato etiqueta="Plazo" valor={`${simulacion.plazo_meses} meses`} />
        <Dato
          etiqueta="Tasa"
          valor={`${formatPorcentaje(Number(simulacion.tasa_valor), 4)} ${simulacion.tasa_tipo}${simulacion.cap_frecuencia ? ` (${simulacion.cap_frecuencia})` : ''}`}
        />
        <Dato etiqueta="Cuota balón" valor={formatPorcentaje(Number(simulacion.cuota_final_pct))} />
        <Dato etiqueta="Periodo de gracia" valor={`${simulacion.tipo_gracia}${simulacion.meses_gracia ? ` (${simulacion.meses_gracia} meses)` : ''}`} />
        <Dato etiqueta="Moneda" valor={simulacion.moneda} />
      </div>

      {/* Cronograma completo */}
      <div className="tarjeta overflow-hidden">
        <div className="border-b border-slate-100 px-6 py-4">
          <h2 className="text-sm font-semibold text-slate-900">Cronograma de pagos</h2>
          <p className="text-xs text-slate-500">{cuotas?.length ?? 0} cuotas · método francés vencido ordinario</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50/80 text-left text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Mes</th>
                <th className="px-4 py-3">Saldo inicial</th>
                <th className="px-4 py-3">Interés</th>
                <th className="px-4 py-3">Amortización</th>
                <th className="px-4 py-3">Cuota</th>
                <th className="px-4 py-3">Saldo final</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {cuotas?.map((fila, idx) => {
                const esUltima = idx === (cuotas.length - 1);
                return (
                  <tr key={fila.id_cuota} className={`fila-tabla ${esUltima ? 'bg-indigo-50/40' : ''}`}>
                    <td className="px-4 py-2 font-medium text-slate-900">{fila.nro_cuota}</td>
                    <td className="px-4 py-2 text-slate-600">{formatMoneda(Number(fila.saldo_inicial), simulacion.moneda)}</td>
                    <td className="px-4 py-2 text-slate-600">{formatMoneda(Number(fila.interes), simulacion.moneda)}</td>
                    <td className="px-4 py-2 text-slate-600">{formatMoneda(Number(fila.amortizacion), simulacion.moneda)}</td>
                    <td className="px-4 py-2 font-semibold text-slate-900">
                      {formatMoneda(Number(fila.monto_cuota), simulacion.moneda)}
                      {esUltima && <span className="pastilla pastilla-marca ml-2">balón</span>}
                    </td>
                    <td className="px-4 py-2 text-slate-600">{formatMoneda(Number(fila.saldo_final), simulacion.moneda)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function Indicador({ icono, titulo, valor, destacado }: { icono: string; titulo: string; valor: string; destacado?: boolean }) {
  return (
    <div className={`tarjeta p-4 ${destacado ? 'bg-linear-to-br from-indigo-600 to-indigo-800 ring-1 ring-indigo-900/10' : ''}`}>
      <div className="flex items-center gap-2">
        <span className={`flex h-7 w-7 items-center justify-center rounded-md text-sm ${destacado ? 'bg-white/15' : 'bg-slate-100'}`}>{icono}</span>
        <p className={`text-xs font-medium uppercase tracking-wide ${destacado ? 'text-indigo-100' : 'text-slate-500'}`}>{titulo}</p>
      </div>
      <p className={`mt-2 text-lg font-bold ${destacado ? 'text-white' : 'text-slate-900'}`}>{valor}</p>
    </div>
  );
}

function Dato({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <div>
      <p className="text-xs text-slate-500">{etiqueta}</p>
      <p className="font-medium text-slate-900">{valor}</p>
    </div>
  );
}
