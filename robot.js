import { getStore } from '@netlify/blobs';
export default async () => {
  const store = getStore({ name: 'naijarates', consistency: 'strong' });
  return Response.json((await store.get('site', { type: 'json' })) || {}, { headers: { 'Cache-Control': 'no-store' } });
};
export const config = { path: '/api/config' };

