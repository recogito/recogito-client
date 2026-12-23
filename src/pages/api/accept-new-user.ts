import { createClient } from '@supabase/supabase-js';
import type { APIRoute } from 'astro';
import { decrypt } from '@backend/crypto';
import type { ApiAcceptOrgInvite } from '../../Types';

const INVITE_CRYPTO_KEY =
  process.env.INVITE_CRYPTO_KEY || import.meta.env.INVITE_CRYPTO_KEY;

const supabaseServerUrl =
  import.meta.env.SUPABASE_SERVERCLIENT_URL || import.meta.env.PUBLIC_SUPABASE;

const invitesAllowed = import.meta.env.PUBLIC_ENABLE_USER_INVITE === 'TRUE';

const ONE_DAY_MS = 8.64e7;

export const POST: APIRoute = async ({ request }) => {
  // Should this be callable at all?
  if (!invitesAllowed) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
    });
  }

  const data: ApiAcceptOrgInvite = await request.json();

  // Verify the token
  const key = Buffer.from(INVITE_CRYPTO_KEY, 'base64');
  const token = data.token;

  if (!token) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
    });
  }

  let values: string;

  // Decrypt the token
  try {
    values = decrypt(token, key);
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid token' }), {
      status: 401,
    });
  }

  const check = values.split('|');

  // Get the user
  const supa = await createClient(
    supabaseServerUrl,
    import.meta.env.SUPABASE_SERVICE_KEY,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  );

  const getUserResp = await supa.auth.admin.getUserById(check[0]);
  if (getUserResp.error) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
    });
  }

  // Verify email
  if (getUserResp.data.user.email !== data.email) {
    return new Response(JSON.stringify({ error: 'Email not authorized' }), {
      status: 401,
    });
  }

  // Verify time
  const timestamp = parseInt(check[1], 10);
  const sent = new Date(timestamp);
  const diffInMs = Date.now() - sent.getTime();

  if (diffInMs > ONE_DAY_MS) {
    return new Response(JSON.stringify({ error: 'Token Expired' }), {
      status: 401,
    });
  }

  // Update the user
  const updateUserResp = await supa.auth.admin.updateUserById(
    getUserResp.data.user.id,
    { password: data.password, email_confirm: true }
  );

  if (updateUserResp.error) {
    console.log(updateUserResp.error);
    return new Response(JSON.stringify({ error: 'Failed to update user' }), {
      status: 500,
    });
  }

  return new Response(JSON.stringify({ success: true }), { status: 200 });
};
