'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import type { EstadoVehiculo } from './actions';

interface Props {
  action: (prevState: EstadoVehiculo, formData: FormData) => Promise<EstadoVehiculo>;
  valoresIniciales?: {
    marca: string;
    modelo: string;
    anio: number;
    precio_lista: number;
    moneda_referencial: string;
  };
  titulo: string;
}

export function VehiculoForm({ action, valoresIniciales, titulo }: Props) {
  const [estado, formAction, pendiente] = useActionState(action, {} as EstadoVehiculo);

  return (
    <div className="mx-auto max-w-lg">
      <div className="mb-6 flex items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-base ring-1 ring-inset ring-indigo-600/10">🚗</span>
        <h1 className="text-xl font-bold text-slate-900">{titulo}</h1>
      </div>
      <form action={formAction} className="tarjeta space-y-4 p-6">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="campo-label" htmlFor="marca">Marca</label>
            <input id="marca" name="marca" required defaultValue={valoresIniciales?.marca} className="campo-input" />
          </div>
          <div>
            <label className="campo-label" htmlFor="modelo">Modelo</label>
            <input id="modelo" name="modelo" required defaultValue={valoresIniciales?.modelo} className="campo-input" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="campo-label" htmlFor="anio">Año</label>
            <input id="anio" name="anio" type="number" required defaultValue={valoresIniciales?.anio} className="campo-input" />
          </div>
          <div>
            <label className="campo-label" htmlFor="precio_lista">Precio de lista</label>
            <input id="precio_lista" name="precio_lista" type="number" step="0.01" min="0.01" required defaultValue={valoresIniciales?.precio_lista} className="campo-input" />
          </div>
        </div>
        <div>
          <label className="campo-label" htmlFor="moneda_referencial">Moneda referencial</label>
          <select id="moneda_referencial" name="moneda_referencial" defaultValue={valoresIniciales?.moneda_referencial ?? 'Soles'} className="campo-input">
            <option value="Soles">Soles</option>
            <option value="Dolares">Dólares</option>
          </select>
        </div>

        {estado.error && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{estado.error}</p>}

        <div className="flex justify-end gap-3">
          <Link href="/vehiculos" className="boton-secundario">Cancelar</Link>
          <button type="submit" disabled={pendiente} className="boton-primario">
            {pendiente ? 'Guardando…' : 'Guardar'}
          </button>
        </div>
      </form>
    </div>
  );
}
