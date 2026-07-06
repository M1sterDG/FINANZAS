'use server';

import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { esquemaSimulacion } from '@/lib/validacion/simulacion';
import { evaluarSimulacion } from '@/lib/motor-calculo';

export interface EstadoSimulacion {
  error?: string;
}

export async function crearSimulacion(_prevState: EstadoSimulacion, formData: FormData): Promise<EstadoSimulacion> {
  const crudo = {
    id_cliente: String(formData.get('id_cliente') ?? ''),
    id_vehiculo: String(formData.get('id_vehiculo') ?? ''),
    precio_vehiculo: String(formData.get('precio_vehiculo') ?? ''),
    cuota_inicial_pct: String(formData.get('cuota_inicial_pct') ?? ''),
    moneda: String(formData.get('moneda') ?? ''),
    tipo_tasa: String(formData.get('tipo_tasa') ?? ''),
    frecuencia_cap: formData.get('frecuencia_cap') ? String(formData.get('frecuencia_cap')) : undefined,
    valor_tasa: String(formData.get('valor_tasa') ?? ''),
    plazo_meses: String(formData.get('plazo_meses') ?? ''),
    tipo_gracia: String(formData.get('tipo_gracia') ?? ''),
    plazo_gracia: String(formData.get('plazo_gracia') ?? '0'),
    balon_pct: String(formData.get('balon_pct') ?? ''),
    cok_mensual: formData.get('cok_mensual') ? String(formData.get('cok_mensual')) : undefined,
  };

  const resultado = esquemaSimulacion.safeParse(crudo);
  if (!resultado.success) {
    return { error: resultado.error.issues[0]?.message ?? 'Datos de la simulación inválidos.' };
  }
  const datos = resultado.data;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { error: 'Tu sesión expiró. Vuelve a iniciar sesión.' };
  }

  const evaluacion = evaluarSimulacion({
    precio_vehiculo: datos.precio_vehiculo,
    cuota_inicial_pct: datos.cuota_inicial_pct,
    plazo_total: datos.plazo_meses,
    tasa_anual: datos.valor_tasa,
    tipo_tasa: datos.tipo_tasa,
    freq_cap: datos.frecuencia_cap,
    balon_pct: datos.balon_pct,
    meses_gracia: datos.plazo_gracia,
    tipo_gracia: datos.tipo_gracia,
    cok_mensual: datos.cok_mensual,
  });

  const { data: simulacionCreada, error: errorSimulacion } = await supabase
    .from('simulacion')
    .insert({
      id_usuario: user.id,
      id_cliente: datos.id_cliente,
      id_vehiculo: datos.id_vehiculo,
      precio_venta: datos.precio_vehiculo,
      cuota_inicial_pct: datos.cuota_inicial_pct,
      moneda: datos.moneda,
      tasa_valor: datos.valor_tasa,
      tasa_tipo: datos.tipo_tasa,
      cap_frecuencia: datos.frecuencia_cap ?? null,
      plazo_meses: datos.plazo_meses,
      cuota_final_pct: datos.balon_pct,
      tipo_gracia: datos.tipo_gracia,
      meses_gracia: datos.plazo_gracia,
      van: evaluacion.van_deudor,
      tir: evaluacion.tir_deudor,
      tcea: evaluacion.tcea,
    })
    .select('id_simulacion')
    .single();

  if (errorSimulacion || !simulacionCreada) {
    return { error: 'No se pudo guardar la simulación: ' + errorSimulacion?.message };
  }

  const filasCuota = evaluacion.cronograma.map((fila) => ({
    id_simulacion: simulacionCreada.id_simulacion,
    nro_cuota: fila.mes,
    saldo_inicial: fila.saldo_capital,
    interes: fila.interes_mes,
    amortizacion: fila.amortizacion,
    monto_cuota: fila.pago_total,
    saldo_final: fila.saldo_final,
  }));

  const { error: errorCuotas } = await supabase.from('cuota').insert(filasCuota);
  if (errorCuotas) {
    return { error: 'La simulación se guardó pero el cronograma falló: ' + errorCuotas.message };
  }

  redirect(`/simulaciones/${simulacionCreada.id_simulacion}`);
}
