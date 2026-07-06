import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { ClienteForm } from '../ClienteForm';
import { actualizarCliente } from '../actions';

export default async function EditarClientePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: cliente } = await supabase.from('cliente').select('*').eq('id_cliente', id).single();

  if (!cliente) {
    notFound();
  }

  return (
    <ClienteForm
      action={actualizarCliente.bind(null, id)}
      valoresIniciales={cliente}
      titulo={`Editar cliente: ${cliente.nombre} ${cliente.apellido}`}
    />
  );
}
