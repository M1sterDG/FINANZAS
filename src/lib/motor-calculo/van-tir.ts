/**
 * VAN de un flujo de caja. flujos[0] es el desembolso en t=0 (positivo para el
 * deudor, que recibe el financiamiento), flujos[t] para t>=1 son los pagos
 * (negativos). tasa es la tasa de descuento por periodo (mismo periodo que el flujo).
 */
export function calcularVAN(flujos: number[], tasa: number): number {
  return flujos.reduce((acc, flujo, t) => acc + flujo / Math.pow(1 + tasa, t), 0);
}

/**
 * TIR por Newton-Raphson con respaldo por bisección si no converge.
 * No existe solución cerrada para un flujo con cuota balón, por eso se resuelve
 * numéricamente buscando la tasa que hace VAN(flujos, tasa) = 0.
 */
export function calcularTIR(flujos: number[], guess = 0.05): number {
  const maxIter = 200;
  const tol = 1e-10;

  let tasa = guess;
  for (let i = 0; i < maxIter; i++) {
    let van = 0;
    let derivada = 0;
    for (let t = 0; t < flujos.length; t++) {
      van += flujos[t] / Math.pow(1 + tasa, t);
      if (t > 0) derivada += (-t * flujos[t]) / Math.pow(1 + tasa, t + 1);
    }
    if (derivada === 0) break;
    const nuevaTasa = tasa - van / derivada;
    if (!Number.isFinite(nuevaTasa)) break;
    if (Math.abs(nuevaTasa - tasa) < tol) return nuevaTasa;
    tasa = nuevaTasa;
  }

  return calcularTIRPorBiseccion(flujos);
}

function calcularTIRPorBiseccion(flujos: number[]): number {
  let lo = -0.99;
  let hi = 10;
  let vanLo = calcularVAN(flujos, lo);
  const vanHi = calcularVAN(flujos, hi);

  if (Number.isNaN(vanLo) || Number.isNaN(vanHi) || vanLo * vanHi > 0) {
    throw new Error('No se pudo acotar la TIR: el flujo de caja no cambia de signo.');
  }

  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    const vanMid = calcularVAN(flujos, mid);
    if (Math.abs(vanMid) < 1e-9) return mid;
    if (vanLo * vanMid < 0) {
      hi = mid;
    } else {
      lo = mid;
      vanLo = vanMid;
    }
  }
  return (lo + hi) / 2;
}

/** Convierte una tasa efectiva periódica a su equivalente efectiva anual. */
export function anualizar(tasaPeriodica: number, periodosPorAnio: number): number {
  return Math.pow(1 + tasaPeriodica, periodosPorAnio) - 1;
}
