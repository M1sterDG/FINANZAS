'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { esquemaCliente } from '@/lib/validacion/cliente-vehiculo';

export interface EstadoCliente {
  error?: string;
}

function datosDesdeFormulario(formData: FormData) {
  return {
    nombre: String(formData.get('nombre') ?? ''),
    apellido: String(formData.get('apellido') ?? ''),
    dni_ce: String(formData.get('dni_ce') ?? ''),
    telefono: String(formData.get('telefono') ?? ''),
    direccion: String(formData.get('direccion') ?? ''),
  };
}

export async function crearCliente(_prevState: EstadoCliente, formData: FormData): Promise<EstadoCliente> {
  const resultado = esquemaCliente.safeParse(datosDesdeFormulario(formData));
  if (!resultado.success) {
    return { error: resultado.error.issues[0]?.message ?? 'Datos inválidos.' };
  }

  const supabase = await createClient();
  const { error } = await supabase.from('cliente').insert(resultado.data);
  if (error) {
    return { error: 'No se pudo guardar el cliente: ' + error.message };
  }

  revalidatePath('/clientes');
  redirect('/clientes');
}

export async function actualizarCliente(
  id_cliente: string,
  _prevState: EstadoCliente,
  formData: FormData,
): Promise<EstadoCliente> {
  const resultado = esquemaCliente.safeParse(datosDesdeFormulario(formData));
  if (!resultado.success) {
    return { error: resultado.error.issues[0]?.message ?? 'Datos inválidos.' };
  }

  const supabase = await createClient();
  const { error } = await supabase.from('cliente').update(resultado.data).eq('id_cliente', id_cliente);
  if (error) {
    return { error: 'No se pudo actualizar el cliente: ' + error.message };
  }

  revalidatePath('/clientes');
  redirect('/clientes');
}
