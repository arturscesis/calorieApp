import type { Env } from '../../shared/env';

export const onRequest: PagesFunction<Env> = async ({ request, env, next }) => {
  if (!env.APP_PASSCODE || request.headers.get('x-passcode') !== env.APP_PASSCODE) {
    return Response.json({ error: 'Wrong or missing passcode' }, { status: 401 });
  }
  return next();
};
