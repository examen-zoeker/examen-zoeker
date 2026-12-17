// Examenzoeker op Cloudflare Workers.
// Gewone bestanden komen uit de statische assets (deze repo);
// pdf's onder /app/pdf/ komen uit R2-bucket examen-zoeker-pdf (binding PDFS).
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/app/pdf/')) return env.ASSETS.fetch(request);
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response('Methode niet toegestaan', { status: 405 });
    }
    let naam;
    try { naam = decodeURIComponent(url.pathname.slice('/app/pdf/'.length)); }
    catch { return new Response('Niet gevonden', { status: 404 }); }
    const obj = naam ? await env.PDFS.get(naam, { onlyIf: request.headers }) : null;
    if (!obj) return new Response('Niet gevonden', { status: 404 });
    const headers = new Headers();
    obj.writeHttpMetadata(headers);
    headers.set('etag', obj.httpEtag);
    headers.set('content-type', 'application/pdf');
    headers.set('cache-control', 'public, max-age=86400');
    headers.set('content-length', String(obj.size));
    if (!('body' in obj)) return new Response(null, { status: 304, headers });
    return new Response(request.method === 'HEAD' ? null : obj.body, { headers });
  },
};
