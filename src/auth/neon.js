import { createAuthClient } from '@neon/auth';
import { SupabaseAuthAdapter } from '@neon/auth/vanilla/adapters';

// Neon Managed Better Auth base URL. Frontend uses the VITE_ prefix.
const neonAuthUrl =
  import.meta.env.VITE_NEON_AUTH_URL ||
  import.meta.env.VITE_NEON_AUTH_BASE_URL ||
  '';

export const hasNeonAuthConfig = Boolean(neonAuthUrl);

export const auth = hasNeonAuthConfig
  ? createAuthClient(neonAuthUrl, {
      adapter: SupabaseAuthAdapter(), // adapters are factories
    })
  : null;

