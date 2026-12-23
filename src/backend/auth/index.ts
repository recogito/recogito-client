import type { SupabaseClient, User } from '@supabase/supabase-js';

export const getUser = async (supabase: SupabaseClient): Promise<User> => {
  const { error: sessionError, data: sessionData } =
    await supabase.auth.getSession();

  if (sessionError || !sessionData?.session) {
    throw sessionError || 'Unauthorized';
  }

  const { error, data } = await supabase.auth.getUser();

  if (error) {
    throw error;
  }

  if (data.user?.role !== 'authenticated') {
    throw 'Unauthorized';
  }

  return data.user;
};

export const isLoggedIn = (supabase: SupabaseClient) =>
  getUser(supabase)
    .then((user) => Boolean(user))
    .catch(() => false);
