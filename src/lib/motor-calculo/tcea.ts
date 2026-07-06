import type { CalculoTceaInput, FilaCronograma } from './types';

/**
 * SUPUESTO A SUSTENTAR EN LA EXPOSICIÓN:
 * El informe no fija montos exactos para los cargos obligatorios de la TCEA
 * (portes, gastos administrativos, seguro de desgravamen, seguro vehicular).
 * Se asumen valores de mercado típicos para una entidad financiera peruana:
 *  - seguro_desgravamen_pct: 0.035% mensual sobre el saldo de capital (cubre el
 *    riesgo de fallecimiento/invalidez del deudor, se cobra junto a la cuota).
 *  - seguro_vehicular_monto: cargo mensual fijo (equivalente a prorratear la
 *    prima anual del seguro vehicular obligatorio) sumado a cada cuota.
 *  - gastos_administrativos: cargo único (portes + gastos de originación) que
 *    se descuenta del desembolso inicial que efectivamente recibe el cliente.
 * Estos valores son configurables por el usuario en el formulario, con estos
 * defaults solo como punto de partida razonable.
 */
export const CARGOS_TCEA_DEFAULT: CalculoTceaInput = {
  seguro_desgravamen_pct: 0.00035,
  seguro_vehicular_monto: 35,
  gastos_administrativos: 100,
};

/**
 * Flujo "limpio" desde la óptica del deudor: recibe el financiamiento en t=0
 * y paga cada cuota (incluida la cuota balón en el último mes) en t=1..n.
 */
export function construirFlujoLimpio(financiamiento: number, cronograma: FilaCronograma[]): number[] {
  return [financiamiento, ...cronograma.map((fila) => -fila.pago_total)];
}

/**
 * Flujo "sucio" desde la óptica del deudor: además de la cuota, incluye los
 * cargos obligatorios que determinan la TCEA (ver supuesto arriba).
 */
export function construirFlujoTCEA(
  financiamiento: number,
  cronograma: FilaCronograma[],
  cargos: CalculoTceaInput = CARGOS_TCEA_DEFAULT,
): number[] {
  const desembolsoNeto = financiamiento - cargos.gastos_administrativos;
  const pagos = cronograma.map(
    (fila) =>
      -(fila.pago_total + cargos.seguro_vehicular_monto + fila.saldo_capital * cargos.seguro_desgravamen_pct),
  );
  return [desembolsoNeto, ...pagos];
}
