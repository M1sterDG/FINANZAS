import { z } from 'zod';

export const esquemaCliente = z.object({
  nombre: z.string().trim().min(1, 'El nombre es obligatorio.'),
  apellido: z.string().trim().min(1, 'El apellido es obligatorio.'),
  dni_ce: z.string().trim().min(6, 'DNI/CE inválido.'),
  telefono: z.string().trim().optional().or(z.literal('')),
  direccion: z.string().trim().optional().or(z.literal('')),
});

export const esquemaVehiculo = z.object({
  marca: z.string().trim().min(1, 'La marca es obligatoria.'),
  modelo: z.string().trim().min(1, 'El modelo es obligatorio.'),
  anio: z.coerce.number().int().min(1980).max(new Date().getFullYear() + 1),
  precio_lista: z.coerce.number().gt(0, 'El precio de lista debe ser mayor a 0.'),
  moneda_referencial: z.enum(['Soles', 'Dolares']),
});
