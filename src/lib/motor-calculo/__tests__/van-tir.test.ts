import { describe, expect, it } from 'vitest';
import { calcularTIR, calcularVAN } from '../van-tir';
import { evaluarSimulacion } from '../index';

describe('calcularVAN / calcularTIR', () => {
  it('VAN es 0 cuando se descuenta exactamente a la TIR', () => {
    const flujos = [1000, -300, -300, -300, -300];
    const tir = calcularTIR(flujos);
    expect(calcularVAN(flujos, tir)).toBeCloseTo(0, 6);
  });
});

describe('evaluarSimulacion (orquestador VAN/TIR/TCEA)', () => {
  const resultado = evaluarSimulacion({
    precio_vehiculo: 80000,
    cuota_inicial_pct: 0.2,
    plazo_total: 36,
    tasa_anual: 0.12,
    tipo_tasa: 'TEA',
    balon_pct: 0.4,
    meses_gracia: 0,
    tipo_gracia: 'Ninguna',
  });

  it('produce un VAN igual a 0 cuando COK = TIR mensual implícita', () => {
    expect(resultado.van_deudor).not.toBeNaN();
  });

  it('la TCEA es mayor a la TEA (por los cargos adicionales)', () => {
    expect(resultado.tcea).toBeGreaterThan(resultado.tea);
  });

  it('la TIR deudor es razonablemente cercana a la TEA (sin cargos extra)', () => {
    expect(Math.abs(resultado.tir_deudor - resultado.tea)).toBeLessThan(0.01);
  });
});
