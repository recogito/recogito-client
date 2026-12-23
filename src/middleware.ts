import type { MiddlewareHandler } from 'astro';

const NO_CACHE_HEADERS = {
  'Cache-Control': 'private, no-cache, no-store, must-revalidate, max-age=0',
  Expires: '0',
  Pragma: 'no-cache',
};

// Responses that set cookies can carry a user's session (e.g. after a token
// refresh), so a CDN or proxy must never cache them and serve them to others.
export const onRequest: MiddlewareHandler = async ({ cookies }, next) => {
  const response = await next();

  const setsCookie =
    !cookies.headers().next().done || response.headers.has('Set-Cookie');

  if (setsCookie || !response.headers.has('Cache-Control')) {
    for (const [name, value] of Object.entries(NO_CACHE_HEADERS)) {
      response.headers.set(name, value);
    }
  }

  return response;
};
