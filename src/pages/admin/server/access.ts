import { createMiddleware } from '@tanstack/react-start';
import { getCookie, getRequestHeader, setResponseStatus } from '@tanstack/react-start/server';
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

export const adminOnly = createMiddleware({ type: 'function' }).server(async ({ next }) => {
  if (!import.meta.env.DEV && !(await signedIn())) {
    setResponseStatus(403);
    throw new Error('admin access required');
  }
  return next();
});
