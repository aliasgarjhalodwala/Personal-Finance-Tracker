import * as jose from 'jose';

export async function signJWT(payload: { id: string; email: string }, secret: string): Promise<string> {
  const secretKey = new TextEncoder().encode(secret);
  return await new jose.SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(secretKey);
}

export async function verifyJWT(token: string, secret: string): Promise<{ id: string; email: string }> {
  const secretKey = new TextEncoder().encode(secret);
  const { payload } = await jose.jwtVerify(token, secretKey);
  return {
    id: payload.id as string,
    email: payload.email as string
  };
}
