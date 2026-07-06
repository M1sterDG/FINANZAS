export type Moneda = 'Soles' | 'Dolares';
export type TipoTasa = 'TNA' | 'TEA';
export type FrecuenciaCapitalizacion = 'Diaria' | 'Mensual' | 'Semestral';
export type TipoGracia = 'Total' | 'Parcial' | 'Ninguna';

export interface GenerarCronogramaInput {
  precio_vehiculo: number;
  cuota_inicial_pct: number;
  plazo_total: number;
  tasa_anual: number;
  tipo_tasa: TipoTasa;
  /** Requerido solo si tipo_tasa === 'TNA' */
  freq_cap?: FrecuenciaCapitalizacion;
  balon_pct: number;
  meses_gracia: number;
  tipo_gracia: TipoGracia;
}

export interface FilaCronograma {
  mes: number;
  saldo_capital: number;
  interes_mes: number;
  amortizacion: number;
  pago_total: number;
  saldo_final: number;
}

export interface ResultadoCronograma {
  financiamiento: number;
  cuota_balon: number;
  cuota_mensual: number;
  tea: number;
  tem: number;
  cronograma: FilaCronograma[];
}

export interface CalculoTceaInput {
  seguro_desgravamen_pct: number;
  seguro_vehicular_monto: number;
  gastos_administrativos: number;
}
