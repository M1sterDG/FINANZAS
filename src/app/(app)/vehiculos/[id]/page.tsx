import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { VehiculoForm } from '../VehiculoForm';
import { actualizarVehiculo } from '../actions';

export default async function EditarVehiculoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: vehiculo } = await supabase.from('vehiculo').select('*').eq('id_vehiculo', id).single();

  if (!vehiculo) {
    notFound();
  }

  return (
    <VehiculoForm
      action={actualizarVehiculo.bind(null, id)}
      valoresIniciales={vehiculo}
      titulo={`Editar vehículo: ${vehiculo.marca} ${vehiculo.modelo}`}
    />
  );
}
