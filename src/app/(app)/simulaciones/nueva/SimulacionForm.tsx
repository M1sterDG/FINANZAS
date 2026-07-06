'use client';

import Link from 'next/link';
import { useActionState, useState } from 'react';
import { AyudaTooltip } from '@/components/AyudaTooltip';
import { crearSimulacion, type EstadoSimulacion } from './actions';

interface Cliente {
  id_cliente: string;
  nombre: string;
  apellido: string;
  dni_ce: string;
}

interface Vehiculo {
  id_vehiculo: string;
  marca: string;
  modelo: string;
  anio: number;
  precio_lista: number;
  moneda_referencial: string;
}

const estadoInicial: EstadoSimulacion = {};

export function SimulacionForm({ clientes, vehiculos }: { clientes: Cliente[]; vehiculos: Vehiculo[] }) {
  const [estado, formAction, pendiente] = useActionState(crearSimulacion, estadoInicial);

  const [idVehiculo, setIdVehiculo] = useState('');
  const [precioVehiculo, setPrecioVehiculo] = useState('');
  const [moneda, setMoneda] = useState('Soles');
  const [tipoTasa, setTipoTasa] = useState<'TNA' | 'TEA'>('TEA');
  const [tipoGracia, setTipoGracia] = useState<'Total' | 'Parcial' | 'Ninguna'>('Ninguna');
  const [errorCliente, setErrorCliente] = useState<string | null>(null);

  function alSeleccionarVehiculo(id: string) {
    setIdVehiculo(id);
    const vehiculo = vehiculos.find((v) => v.id_vehiculo === id);
    if (vehiculo) {
      setPrecioVehiculo(String(vehiculo.precio_lista));
      setMoneda(vehiculo.moneda_referencial);
    }
  }

  function validarAntesDeEnviar(e: React.FormEvent<HTMLFormElement>) {
    const form = e.currentTarget;
    const idCliente = (form.elements.namedItem('id_cliente') as HTMLSelectElement | null)?.value;
    if (!idCliente) {
      e.preventDefault();
      setErrorCliente('Selecciona un cliente.');
      return;
    }
    setErrorCliente(null);
  }

  return (
    <form action={formAction} onSubmit={validarAntesDeEnviar} className="space-y-6">
      {/* Datos del vehículo */}
      <section className="tarjeta p-6">
        <h2 className="encabezado-seccion"><span aria-hidden="true">🚗</span> Datos del vehículo</h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="campo-label" htmlFor="id_vehiculo">
              Vehículo <AyudaTooltip texto="Selecciona el vehículo de la oferta. Su precio de lista y moneda se autocompletan, pero puedes ajustarlos si hay negociación." />
            </label>
            <select
              id="id_vehiculo"
              name="id_vehiculo"
              required
              value={idVehiculo}
              onChange={(e) => alSeleccionarVehiculo(e.target.value)}
              className="campo-input"
            >
              <option value="">— Selecciona —</option>
              {vehiculos.map((v) => (
                <option key={v.id_vehiculo} value={v.id_vehiculo}>
                  {v.marca} {v.modelo} ({v.anio})
                </option>
              ))}
            </select>
            {!vehiculos.length && (
              <p className="mt-1 text-xs text-amber-700">
                No hay vehículos registrados. <Link href="/vehiculos/nuevo" className="underline">Registra uno primero</Link>.
              </p>
            )}
          </div>

          <div>
            <label className="campo-label" htmlFor="precio_vehiculo">
              Precio de venta <AyudaTooltip texto="Precio final acordado con el cliente (puede diferir del precio de lista). Debe ser mayor a 0." />
            </label>
            <input
              id="precio_vehiculo"
              name="precio_vehiculo"
              type="number"
              step="0.01"
              min="0.01"
              required
              value={precioVehiculo}
              onChange={(e) => setPrecioVehiculo(e.target.value)}
              className="campo-input"
            />
          </div>

          <div>
            <label className="campo-label" htmlFor="moneda">
              Moneda <AyudaTooltip texto="Moneda en la que se desembolsa el crédito y se pagan las cuotas: Soles o Dólares." />
            </label>
            <select id="moneda" name="moneda" value={moneda} onChange={(e) => setMoneda(e.target.value)} className="campo-input">
              <option value="Soles">Soles</option>
              <option value="Dolares">Dólares</option>
            </select>
          </div>

          <div>
            <label className="campo-label" htmlFor="id_cliente">
              Cliente <AyudaTooltip texto="Cliente al que se le ofrece este crédito. Debe estar registrado previamente." />
            </label>
            <select id="id_cliente" name="id_cliente" required className="campo-input" onChange={() => setErrorCliente(null)}>
              <option value="">— Selecciona —</option>
              {clientes.map((c) => (
                <option key={c.id_cliente} value={c.id_cliente}>
                  {c.nombre} {c.apellido} — {c.dni_ce}
                </option>
              ))}
            </select>
            {errorCliente && <p className="mt-1 text-xs text-red-600">{errorCliente}</p>}
            {!clientes.length && (
              <p className="mt-1 text-xs text-amber-700">
                No hay clientes registrados. <Link href="/clientes/nuevo" className="underline">Registra uno primero</Link>.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Condiciones del crédito */}
      <section className="tarjeta p-6">
        <h2 className="encabezado-seccion"><span aria-hidden="true">💳</span> Condiciones del crédito</h2>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="campo-label" htmlFor="cuota_inicial_pct">
              Cuota inicial (%) <AyudaTooltip texto="Porcentaje del precio que el cliente paga por adelantado. Debe estar entre 10% y 50%." />
            </label>
            <input id="cuota_inicial_pct" name="cuota_inicial_pct" type="number" step="0.0001" min="0.10" max="0.50" required defaultValue="0.20" className="campo-input" />
          </div>

          <div>
            <label className="campo-label" htmlFor="plazo_meses">
              Plazo (meses) <AyudaTooltip texto="Duración total del crédito. Solo se permiten 12, 24, 36, 48 o 60 meses." />
            </label>
            <select id="plazo_meses" name="plazo_meses" required defaultValue="36" className="campo-input">
              {[12, 24, 36, 48, 60].map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="campo-label" htmlFor="balon_pct">
              Cuota balón (%) <AyudaTooltip texto="Porcentaje del precio que se paga como pago único al final del crédito (modalidad Compra Inteligente). Entre 20% y 50%." />
            </label>
            <input id="balon_pct" name="balon_pct" type="number" step="0.0001" min="0.20" max="0.50" required defaultValue="0.30" className="campo-input" />
          </div>

          <div>
            <label className="campo-label" htmlFor="tipo_tasa">
              Tipo de tasa <AyudaTooltip texto="TNA (Nominal Anual) requiere indicar la frecuencia de capitalización. TEA (Efectiva Anual) ya incorpora el efecto de esa capitalización." />
            </label>
            <select id="tipo_tasa" name="tipo_tasa" value={tipoTasa} onChange={(e) => setTipoTasa(e.target.value as 'TNA' | 'TEA')} className="campo-input">
              <option value="TEA">TEA</option>
              <option value="TNA">TNA</option>
            </select>
          </div>

          {tipoTasa === 'TNA' && (
            <div>
              <label className="campo-label" htmlFor="frecuencia_cap">
                Frecuencia de capitalización <AyudaTooltip texto="Cada cuánto se capitaliza el interés dentro del año: Diaria (365), Mensual (12) o Semestral (2)." />
              </label>
              <select id="frecuencia_cap" name="frecuencia_cap" required defaultValue="Mensual" className="campo-input">
                <option value="Diaria">Diaria</option>
                <option value="Mensual">Mensual</option>
                <option value="Semestral">Semestral</option>
              </select>
            </div>
          )}

          <div>
            <label className="campo-label" htmlFor="valor_tasa">
              Valor de la tasa <AyudaTooltip texto="Valor de la tasa anual en formato decimal (ej. 0.12 para 12%). Debe ser mayor a 0." />
            </label>
            <input id="valor_tasa" name="valor_tasa" type="number" step="0.000001" min="0.000001" required placeholder="0.12" className="campo-input" />
          </div>

          <div>
            <label className="campo-label" htmlFor="cok_mensual">
              COK mensual (opcional) <AyudaTooltip texto="Costo de oportunidad del capital del deudor, usado para descontar el flujo de caja al calcular el VAN. Si lo dejas vacío, se usa la TEM del crédito." />
            </label>
            <input id="cok_mensual" name="cok_mensual" type="number" step="0.000001" className="campo-input" placeholder="Igual a la TEM" />
          </div>
        </div>
      </section>

      {/* Periodo de gracia */}
      <section className="tarjeta p-6">
        <h2 className="encabezado-seccion"><span aria-hidden="true">⏳</span> Periodo de gracia</h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="campo-label" htmlFor="tipo_gracia">
              Tipo de gracia{' '}
              <AyudaTooltip texto="Total: no se paga nada y el interés se capitaliza sobre el saldo. Parcial: solo se paga el interés generado, el saldo no baja. Ninguna: no hay periodo de gracia." />
            </label>
            <select
              id="tipo_gracia"
              name="tipo_gracia"
              value={tipoGracia}
              onChange={(e) => setTipoGracia(e.target.value as 'Total' | 'Parcial' | 'Ninguna')}
              className="campo-input"
            >
              <option value="Ninguna">Ninguna</option>
              <option value="Parcial">Parcial</option>
              <option value="Total">Total</option>
            </select>
          </div>

          <div>
            <label className="campo-label" htmlFor="plazo_gracia">
              Meses de gracia <AyudaTooltip texto="Cantidad de meses de gracia. Debe ser menor al plazo total y 0 si el tipo de gracia es Ninguna." />
            </label>
            <input
              id="plazo_gracia"
              name="plazo_gracia"
              type="number"
              min="0"
              step="1"
              disabled={tipoGracia === 'Ninguna'}
              defaultValue={0}
              className="campo-input disabled:bg-slate-100 disabled:text-slate-400"
            />
          </div>
        </div>
      </section>

      {estado.error && <p className="rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">{estado.error}</p>}

      <div className="flex justify-end gap-3">
        <button type="submit" disabled={pendiente} className="boton-primario">
          {pendiente ? 'Calculando…' : 'Calcular simulación'}
        </button>
      </div>
    </form>
  );
}
