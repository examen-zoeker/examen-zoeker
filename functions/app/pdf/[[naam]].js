// Pdf's komen uit Cloudflare R2 (bucket examen-zoeker-pdf, binding PDFS).
// Staat een pdf (nog) niet in R2, dan valt de site terug op het bestand in de repo.
export async function onRequest({ request, env, params }) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response('Methode niet toegestaan', { status: 405 });
  }
  const naam = [].concat(params.naam || []).join('/');
  const obj = naam && env.PDFS ? await env.PDFS.get(naam, { onlyIf: request.headers }) : null;
  if (!obj) return env.ASSETS.fetch(request);
  const headers = new Headers();
  obj.writeHttpMetadata(headers);
  headers.set('etag', obj.httpEtag);
  headers.set('content-type', 'application/pdf');
  headers.set('cache-control', 'public, max-age=86400');
  if (!('body' in obj)) return new Response(null, { status: 304, headers });
  return new Response(request.method === 'HEAD' ? null : obj.body, { headers });
}
