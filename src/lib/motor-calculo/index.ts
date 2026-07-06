import { generarCronograma } from './cronograma';
import type { CalculoTceaInput, GenerarCronogramaInput, ResultadoCronograma } from './types';
import { CARGOS_TCEA_DEFAULT, construirFlujoLimpio, construirFlujoTCEA } from './tcea';
import { anualizar, calcularTIR, calcularVAN } from './van-tir';

export * from './types';
export { generarCronograma } from './cronograma';
export { calcularVAN, calcularTIR, anualizar } from './van-tir';
export { CARGOS_TCEA_DEFAULT, construirFlujoLimpio, construirFlujoTCEA } from './tcea';

export interface EvaluarSimulacionInput extends GenerarCronogramaInput {
  /** Costo de oportunidad del capital (tasa mensual). Default: igual a la TEM calculada. */
  cok_mensual?: number;
  cargosTcea?: CalculoTceaInput;
}

export interface EvaluarSimulacionResultado extends ResultadoCronograma {
  van_deudor: number;
  tir_deudor: number;
  tcea: number;
}

/**
 * Orquesta el motor de cálculo completo: cronograma + VAN + TIR + TCEA,
 * todos desde la óptica del deudor, tal como exige el enunciado.
 */
export function evaluarSimulacion(input: EvaluarSimulacionInput): EvaluarSimulacionResultado {
  const resultadoCronograma = generarCronograma(input);
  const { financiamiento, cronograma, tem } = resultadoCronograma;

  const cok_mensual = input.cok_mensual ?? tem;
  const flujoLimpio = construirFlujoLimpio(financiamiento, cronograma);
  const van_deudor = calcularVAN(flujoLimpio, cok_mensual);

  const tir_mensual = calcularTIR(flujoLimpio, tem);
  const tir_deudor = anualizar(tir_mensual, 12);

  const flujoTcea = construirFlujoTCEA(financiamiento, cronograma, input.cargosTcea ?? CARGOS_TCEA_DEFAULT);
  const tcea_mensual = calcularTIR(flujoTcea, tem);
  const tcea = anualizar(tcea_mensual, 12);

  return { ...resultadoCronograma, van_deudor, tir_deudor, tcea };
}
