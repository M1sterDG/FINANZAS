import { z } from 'zod';

export const PLAZOS_VALIDOS = [12, 24, 36, 48, 60] as const;

/**
 * Reglas exactas del diccionario de datos (sección 4 del informe).
 * Se valida tanto en el cliente (antes de enviar el formulario) como aquí,
 * que es la fuente de verdad usada por el server action antes de persistir.
 */
export const esquemaSimulacion = z
  .object({
    id_cliente: z.string().uuid('Selecciona un cliente.'),
    id_vehiculo: z.string().uuid('Selecciona un vehículo.'),
    precio_vehiculo: z.coerce.number().gt(0, 'El precio del vehículo debe ser mayor a 0.'),
    cuota_inicial_pct: z.coerce
      .number()
      .min(0.1, 'La cuota inicial debe ser al menos 10%.')
      .max(0.5, 'La cuota inicial no puede superar 50%.'),
    moneda: z.enum(['Soles', 'Dolares']),
    tipo_tasa: z.enum(['TNA', 'TEA']),
    frecuencia_cap: z.enum(['Diaria', 'Mensual', 'Semestral']).optional(),
    valor_tasa: z.coerce.number().gt(0, 'La tasa debe ser mayor a 0.'),
    plazo_meses: z.coerce.number().refine((v) => (PLAZOS_VALIDOS as readonly number[]).includes(v), {
      message: 'El plazo debe ser 12, 24, 36, 48 o 60 meses.',
    }),
    tipo_gracia: z.enum(['Total', 'Parcial', 'Ninguna']),
    plazo_gracia: z.coerce.number().int().min(0, 'El plazo de gracia no puede ser negativo.'),
    balon_pct: z.coerce
      .number()
      .min(0.2, 'La cuota balón debe ser al menos 20%.')
      .max(0.5, 'La cuota balón no puede superar 50%.'),
    cok_mensual: z.coerce.number().optional(),
  })
  .superRefine((datos, ctx) => {
    if (datos.tipo_tasa === 'TNA' && !datos.frecuencia_cap) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['frecuencia_cap'],
        message: 'La frecuencia de capitalización es obligatoria cuando la tasa es TNA.',
      });
    }
    if (datos.plazo_gracia >= datos.plazo_meses) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['plazo_gracia'],
        message: 'El plazo de gracia debe ser menor al plazo total.',
      });
    }
    if (datos.tipo_gracia === 'Ninguna' && datos.plazo_gracia !== 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['plazo_gracia'],
        message: 'Si no hay periodo de gracia, el plazo de gracia debe ser 0.',
      });
    }
  });

export type DatosSimulacion = z.infer<typeof esquemaSimulacion>;
