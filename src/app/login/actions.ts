'use server';

import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export interface EstadoLogin {
  error?: string;
}

export async function iniciarSesion(_prevState: EstadoLogin, formData: FormData): Promise<EstadoLogin> {
  const email = String(formData.get('email') ?? '').trim();
  const password = String(formData.get('password') ?? '');

  if (!email || !password) {
    return { error: 'Email y contraseña son obligatorios.' };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    return { error: 'Credenciales inválidas. Verifica tu email y contraseña.' };
  }

  if (data.user) {
    await supabase.from('usuario').update({ last_login: new Date().toISOString() }).eq('id_usuario', data.user.id);
  }

  redirect('/simulaciones');
}
