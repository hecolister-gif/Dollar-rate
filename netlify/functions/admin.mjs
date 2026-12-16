
import { getStore } from '@netlify/blobs';
import { createHash, timingSafeEqual } from 'node:crypto';
const hash = s => createHash('sha256').update(String(s)).digest();
export default async req => {
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405 });
  const secret = Netlify.env.get('ADMIN_PASSWORD');
  if (!secret || secret.length < 12) return new Response('Set ADMIN_PASSWORD (12+ characters) in Netlify', { status: 503 });
  if (!timingSafeEqual(hash(req.headers.get('x-admin-password')), hash(secret)))
    return new Response('Wrong password', { status: 401 });
  const text = await req.text();
  if (text.length > 500000) return new Response('Too large', { status: 413 });
  const { data } = JSON.parse(text || '{}');
  if (data) await getStore({ name: 'naijarates', consistency: 'strong' }).setJSON('site', data);
  return Response.json({ ok: true });
};
export const config = { path: '/api/admin', rateLimit: { windowLimit: 20, windowSize: 180, aggregateBy: ['ip', 'domain'] } };
