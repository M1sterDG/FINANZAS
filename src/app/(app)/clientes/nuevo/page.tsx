import { ClienteForm } from '../ClienteForm';
import { crearCliente } from '../actions';

export default function NuevoClientePage() {
  return <ClienteForm action={crearCliente} titulo="Nuevo cliente" />;
}
