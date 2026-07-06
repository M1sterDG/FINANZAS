import type {
  FilaCronograma,
  FrecuenciaCapitalizacion,
  GenerarCronogramaInput,
  ResultadoCronograma,
} from './types';

/**
 * Frecuencia de capitalización anual usada para convertir TNA -> TEA.
 * Diaria usa 365 (no 360): confirmado por el caso de prueba del informe
 * (financiamiento $22,500 al 10% TNA capitalización diaria).
 */
const FREQ_CAP_ANUAL: Record<FrecuenciaCapitalizacion, number> = {
  Diaria: 365,
  Mensual: 12,
  Semestral: 2,
};

/**
 * Traducción literal del pseudocódigo GenerarCronograma sustentado en el informe.
 * Se conservan los nombres de variable originales (snake_case) para trazabilidad
 * con el documento entregado al curso.
 */
export function generarCronograma(input: GenerarCronogramaInput): ResultadoCronograma {
  const {
    precio_vehiculo,
    cuota_inicial_pct,
    plazo_total,
    tasa_anual,
    tipo_tasa,
    freq_cap,
    balon_pct,
    meses_gracia,
    tipo_gracia,
  } = input;

  const financiamiento = precio_vehiculo * (1 - cuota_inicial_pct);
  const cuota_balon = precio_vehiculo * balon_pct;
  let saldo_capital = financiamiento;
  const cronograma: FilaCronograma[] = [];

  // Normalización de tasa a TEM
  let TEA: number;
  if (tipo_tasa === 'TNA') {
    const freq_cap_valor = FREQ_CAP_ANUAL[freq_cap ?? 'Mensual'];
    TEA = Math.pow(1 + tasa_anual / freq_cap_valor, freq_cap_valor) - 1;
  } else {
    TEA = tasa_anual;
  }
  const TEM = Math.pow(1 + TEA, 30 / 360) - 1;

  // Pre-cálculo de cuota constante (si no hay gracia total)
  const plazo_pago = plazo_total - (tipo_gracia === 'Total' ? meses_gracia : 0);
  let cuota_mensual = 0;
  if (tipo_gracia !== 'Total') {
    const factor_anualidad = (1 - Math.pow(1 + TEM, -plazo_pago)) / TEM;
    const vp_balon = cuota_balon / Math.pow(1 + TEM, plazo_pago);
    cuota_mensual = (saldo_capital - vp_balon) / factor_anualidad;
  }

  for (let mes = 1; mes <= plazo_total; mes++) {
    const interes_mes = saldo_capital * TEM;
    let pago_total: number;
    let amortizacion: number;

    if (mes <= meses_gracia) {
      if (tipo_gracia === 'Total') {
        pago_total = 0;
        amortizacion = -interes_mes; // el interés se capitaliza (aumenta el saldo)
        if (mes === meses_gracia) {
          // recalcular cuota con el saldo ya capitalizado
          const saldo_proyectado = saldo_capital + interes_mes;
          const factor_anualidad = (1 - Math.pow(1 + TEM, -plazo_pago)) / TEM;
          const vp_balon = cuota_balon / Math.pow(1 + TEM, plazo_pago);
          cuota_mensual = (saldo_proyectado - vp_balon) / factor_anualidad;
        }
      } else {
        // Parcial
        pago_total = interes_mes;
        amortizacion = 0;
      }
    } else if (mes === plazo_total) {
      // liquidación final: cuota regular + cuota balón
      pago_total = cuota_mensual + cuota_balon;
      amortizacion = saldo_capital;
    } else {
      pago_total = cuota_mensual;
      amortizacion = pago_total - interes_mes;
    }

    const saldo_final = saldo_capital - amortizacion;
    cronograma.push({ mes, saldo_capital, interes_mes, amortizacion, pago_total, saldo_final });
    saldo_capital = saldo_final;
  }

  return { financiamiento, cuota_balon, cuota_mensual, tea: TEA, tem: TEM, cronograma };
}
