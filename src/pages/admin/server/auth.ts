import { getCookie, getRequestHeader } from '@tanstack/react-start/server';
import { env } from 'cloudflare:workers';
import { createRemoteJWKSet, jwtVerify } from 'jose';

let keys: ReturnType<typeof createRemoteJWKSet> | undefined;

function token() {
  return getRequestHeader('cf-access-jwt-assertion') ?? getCookie('CF_Authorization');
}

async function signedIn() {
  const jwt = token();
  if (!jwt || !env.ACCESS_AUD) {
    return false;
  }
  const issuer = `https://${env.ACCESS_TEAM}`;
  keys ??= createRemoteJWKSet(new URL(`${issuer}/cdn-cgi/access/certs`));
  try {
    await jwtVerify(jwt, keys, { audience: env.ACCESS_AUD, issuer });
    return true;
  } catch {
    return false;
  }
}

export async function isAdmin() {
  return import.meta.env.DEV || (await signedIn());
}
