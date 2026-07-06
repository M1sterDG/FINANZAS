'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import type { EstadoCliente } from './actions';

interface Props {
  action: (prevState: EstadoCliente, formData: FormData) => Promise<EstadoCliente>;
  valoresIniciales?: {
    nombre: string;
    apellido: string;
    dni_ce: string;
    telefono: string | null;
    direccion: string | null;
  };
  titulo: string;
}

export function ClienteForm({ action, valoresIniciales, titulo }: Props) {
  const [estado, formAction, pendiente] = useActionState(action, {} as EstadoCliente);

  return (
    <div className="mx-auto max-w-lg">
      <div className="mb-6 flex items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-base ring-1 ring-inset ring-indigo-600/10">🧑‍💼</span>
        <h1 className="text-xl font-bold text-slate-900">{titulo}</h1>
      </div>
      <form action={formAction} className="tarjeta space-y-4 p-6">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="campo-label" htmlFor="nombre">Nombre</label>
            <input id="nombre" name="nombre" required defaultValue={valoresIniciales?.nombre} className="campo-input" />
          </div>
          <div>
            <label className="campo-label" htmlFor="apellido">Apellido</label>
            <input id="apellido" name="apellido" required defaultValue={valoresIniciales?.apellido} className="campo-input" />
          </div>
        </div>
        <div>
          <label className="campo-label" htmlFor="dni_ce">DNI / CE</label>
          <input id="dni_ce" name="dni_ce" required minLength={6} defaultValue={valoresIniciales?.dni_ce} className="campo-input" />
        </div>
        <div>
          <label className="campo-label" htmlFor="telefono">Teléfono</label>
          <input id="telefono" name="telefono" defaultValue={valoresIniciales?.telefono ?? ''} className="campo-input" />
        </div>
        <div>
          <label className="campo-label" htmlFor="direccion">Dirección</label>
          <input id="direccion" name="direccion" defaultValue={valoresIniciales?.direccion ?? ''} className="campo-input" />
        </div>

        {estado.error && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{estado.error}</p>}

        <div className="flex justify-end gap-3">
          <Link href="/clientes" className="boton-secundario">Cancelar</Link>
          <button type="submit" disabled={pendiente} className="boton-primario">
            {pendiente ? 'Guardando…' : 'Guardar'}
          </button>
        </div>
      </form>
    </div>
  );
}
