import { VehiculoForm } from '../VehiculoForm';
import { crearVehiculo } from '../actions';

export default function NuevoVehiculoPage() {
  return <VehiculoForm action={crearVehiculo} titulo="Nuevo vehículo" />;
}
