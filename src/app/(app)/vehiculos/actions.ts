'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { esquemaVehiculo } from '@/lib/validacion/cliente-vehiculo';

export interface EstadoVehiculo {
  error?: string;
}

function datosDesdeFormulario(formData: FormData) {
  return {
    marca: String(formData.get('marca') ?? ''),
    modelo: String(formData.get('modelo') ?? ''),
    anio: String(formData.get('anio') ?? ''),
    precio_lista: String(formData.get('precio_lista') ?? ''),
    moneda_referencial: String(formData.get('moneda_referencial') ?? ''),
  };
}

export async function crearVehiculo(_prevState: EstadoVehiculo, formData: FormData): Promise<EstadoVehiculo> {
  const resultado = esquemaVehiculo.safeParse(datosDesdeFormulario(formData));
  if (!resultado.success) {
    return { error: resultado.error.issues[0]?.message ?? 'Datos inválidos.' };
  }

  const supabase = await createClient();
  const { error } = await supabase.from('vehiculo').insert(resultado.data);
  if (error) {
    return { error: 'No se pudo guardar el vehículo: ' + error.message };
  }

  revalidatePath('/vehiculos');
  redirect('/vehiculos');
}

export async function actualizarVehiculo(
  id_vehiculo: string,
  _prevState: EstadoVehiculo,
  formData: FormData,
): Promise<EstadoVehiculo> {
  const resultado = esquemaVehiculo.safeParse(datosDesdeFormulario(formData));
  if (!resultado.success) {
    return { error: resultado.error.issues[0]?.message ?? 'Datos inválidos.' };
  }

  const supabase = await createClient();
  const { error } = await supabase.from('vehiculo').update(resultado.data).eq('id_vehiculo', id_vehiculo);
  if (error) {
    return { error: 'No se pudo actualizar el vehículo: ' + error.message };
  }

  revalidatePath('/vehiculos');
  redirect('/vehiculos');
}
