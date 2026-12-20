import type { Env } from '../../shared/env';
import { fromOff } from '../../shared/food';

export const onRequestGet: PagesFunction<Env> = async ({ request }) => {
  const code = new URL(request.url).searchParams.get('code')?.replace(/\D/g, '');
  if (!code) return Response.json({ error: 'No barcode' }, { status: 400 });

  const fields = 'product_name,brands,serving_quantity,nutriments';
  const res = await fetch(`https://world.openfoodfacts.org/api/v2/product/${code}?fields=${fields}`, {
    headers: { 'User-Agent': 'KcalPersonal/1.0 (personal use)' },
  });
  if (res.status === 404) return Response.json({ food: null });
  if (!res.ok) return Response.json({ error: `Barcode lookup failed (${res.status})` }, { status: 502 });
  const body = (await res.json()) as { status?: number; product?: Parameters<typeof fromOff>[0] };
  return Response.json({ food: body.status === 1 && body.product ? fromOff(body.product) : null });
};
