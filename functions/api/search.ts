import type { Env } from '../../shared/env';
import { fromUsda, type FoodResult } from '../../shared/food';

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const q = new URL(request.url).searchParams.get('q')?.trim();
  if (!q) return Response.json({ results: [] });

  const url = new URL('https://api.nal.usda.gov/fdc/v1/foods/search');
  url.searchParams.set('api_key', env.USDA_API_KEY || 'DEMO_KEY');
  url.searchParams.set('query', q);
  url.searchParams.set('dataType', 'Foundation,SR Legacy');
  url.searchParams.set('pageSize', '25');

  const res = await fetch(url);
  if (!res.ok) return Response.json({ error: `Food search failed (${res.status})` }, { status: 502 });
  const body = (await res.json()) as { foods?: Parameters<typeof fromUsda>[0][] };
  const results = (body.foods ?? []).map(fromUsda).filter((f): f is FoodResult => f !== null);
  return Response.json({ results });
};
