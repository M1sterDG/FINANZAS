'use server';

import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export interface EstadoRegistro {
  error?: string;
}

export async function registrarUsuario(_prevState: EstadoRegistro, formData: FormData): Promise<EstadoRegistro> {
  const username = String(formData.get('username') ?? '').trim();
  const email = String(formData.get('email') ?? '').trim();
  const password = String(formData.get('password') ?? '');
  const confirmarPassword = String(formData.get('confirmarPassword') ?? '');

  if (!username || !email || !password) {
    return { error: 'Todos los campos son obligatorios.' };
  }
  if (password.length < 6) {
    return { error: 'La contraseña debe tener al menos 6 caracteres.' };
  }
  if (password !== confirmarPassword) {
    return { error: 'Las contraseñas no coinciden.' };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { username } },
  });

  if (error) {
    return { error: error.message === 'User already registered' ? 'Ese email ya está registrado.' : error.message };
  }

  if (data.session) {
    redirect('/simulaciones');
  }

  redirect('/login?registrado=1');
}
