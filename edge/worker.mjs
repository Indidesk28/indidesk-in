/** Static site stays static. Handle only legacy query redirects and preview index protection. */
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const production = url.hostname === 'indidesk.in' || url.hostname === 'www.indidesk.in';
    if (production && (url.hostname === 'www.indidesk.in' || url.protocol !== 'https:')) {
      url.hostname = 'indidesk.in'; url.protocol = 'https:';
      return Response.redirect(url, 301);
    }
    const previewSafe = response => {
      if (production) return response;
      const headers = new Headers(response.headers);
      headers.set('X-Robots-Tag', 'noindex, nofollow');
      return new Response(response.body,{status:response.status,statusText:response.statusText,headers});
    };
    if (['/article','/article/','/article/index.html'].includes(url.pathname) && url.searchParams.has('slug')) {
      const slugs = url.searchParams.getAll('slug');
      const slug = slugs[0];
      if (slugs.length===1 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) && slug.length<=150) {
        const destination = new URL((url.searchParams.get('lang')==='hi'?'/hi':'')+'/article/'+slug+'/',url);
        // The actual generated asset is the allowlist. Unknown slugs never redirect.
        const probe = await env.ASSETS.fetch(new Request(destination,{method:'HEAD'}));
        if (probe.status===200 && (probe.headers.get('content-type')||'').includes('text/html')) {
          return previewSafe(new Response(null,{status:301,headers:{Location:destination.pathname,'Cache-Control':'public, max-age=3600'}}));
        }
      }
      const missing = await env.ASSETS.fetch(new Request(new URL('/404.html',url)));
      return previewSafe(new Response(request.method==='HEAD'?null:missing.body,{status:404,headers:{'Content-Type':'text/html; charset=utf-8','X-Robots-Tag':'noindex'}}));
    }
    return previewSafe(await env.ASSETS.fetch(request));
  }
};
