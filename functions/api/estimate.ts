import Anthropic from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';
import { z } from 'zod';
import type { Env } from '../../shared/env';

const Item = z.object({
  name: z.string(),
  grams: z.number(),
  kcal: z.number(),
  protein: z.number(),
  carbs: z.number(),
  fat: z.number(),
});
const Estimate = z.object({ items: z.array(Item), note: z.string() });

type Mode = 'plate' | 'label' | 'text';

const PROMPTS: Record<Mode, string> = {
  plate:
    'Estimate the nutrition of the food in this photo. List each distinct food as its own item with your best estimate of its weight in grams and the kcal, protein, carbs and fat (grams) for that weight. Include cooking oil, sauces and drinks if visible. Use the user note to correct portions or identify foods. In "note", say in one short sentence what was hardest to judge.',
  label:
    'Read the nutrition label in this photo. Return one item named after the product. If a per-100 g (or 100 ml) column exists, set grams to 100 and use those values; otherwise use the per-serving values and set grams to the serving size. In "note", mention anything unclear on the label.',
  text:
    'Estimate the nutrition of the food the user describes. List each food as its own item with its weight in grams (use the stated amount, otherwise a typical portion) and the kcal, protein, carbs and fat (grams) for that weight. In "note", state any assumption you made in one short sentence.',
};

const MAX_IMAGE_CHARS = 3_000_000;

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const { mode, image, text } = (await request.json()) as { mode?: Mode; image?: string; text?: string };
  if (!mode || !(mode in PROMPTS)) return Response.json({ error: 'Bad mode' }, { status: 400 });
  if (mode !== 'text' && !image) return Response.json({ error: 'No image' }, { status: 400 });
  if (mode === 'text' && !text?.trim()) return Response.json({ error: 'Describe the food' }, { status: 400 });
  if (image && image.length > MAX_IMAGE_CHARS) return Response.json({ error: 'Image too large' }, { status: 413 });

  const content: Anthropic.Beta.BetaContentBlockParam[] = [];
  if (image && mode !== 'text') {
    content.push({ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: image } });
  }
  content.push({ type: 'text', text: text?.trim() ? `${PROMPTS[mode]}\n\nUser note: ${text.trim()}` : PROMPTS[mode] });

  const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
  try {
    const res = await client.beta.messages.parse({
      model: env.CLAUDE_MODEL || 'claude-opus-5-5',
      max_tokens: 8000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      output_config: { effort: 'low', format: betaZodOutputFormat(Estimate) },
      messages: [{ role: 'user', content }],
    });
    if (res.stop_reason === 'refusal' || !res.parsed_output) {
      return Response.json({ error: 'Could not estimate this one' }, { status: 502 });
    }
    return Response.json(res.parsed_output);
  } catch (e) {
    if (e instanceof Anthropic.RateLimitError) return Response.json({ error: 'Rate limited, try again shortly' }, { status: 429 });
    if (e instanceof Anthropic.APIError) return Response.json({ error: `AI request failed (${e.status})` }, { status: 502 });
    throw e;
  }
};
