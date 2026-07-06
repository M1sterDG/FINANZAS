export function formatMoneda(valor: number, moneda: string): string {
  const simbolo = moneda === 'Soles' ? 'S/' : 'US$';
  return `${simbolo} ${valor.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function formatPorcentaje(valor: number, decimales = 2): string {
  return `${(valor * 100).toFixed(decimales)}%`;
}

export function formatFecha(fechaIso: string): string {
  return new Date(fechaIso).toLocaleDateString('es-PE', { year: 'numeric', month: 'short', day: '2-digit' });
}
