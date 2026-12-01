export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const m = url.pathname.match(/^\/chunk\/(\d+)$/);

    if (m) {
      const buf = await env.CSJS_KV.get(`valve.${m[1]}`, "arrayBuffer");
      if (!buf) return new Response("not found", { status: 404 });
      return new Response(buf, {
        headers: {
          "content-type": "application/octet-stream",
          "cache-control": "public, max-age=86400",
        },
      });
    }

    return env.ASSETS.fetch(request);
  },
};
