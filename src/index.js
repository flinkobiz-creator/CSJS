export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Stream all KV chunks back as one zip.
    if (url.pathname === "/valve.zip") {
      const { readable, writable } = new TransformStream();
      const writer = writable.getWriter();

      (async () => {
        try {
          for (let i = 1; i <= 200; i++) {
            const buf = await env.CSJS_KV.get(`valve.${i}`, "arrayBuffer");
            if (!buf) break;                       // no more chunks
            await writer.write(new Uint8Array(buf));
          }
          await writer.close();
        } catch (e) {
          await writer.abort(e);
        }
      })();

      return new Response(readable, {
        headers: {
          "content-type": "application/zip",
          "cache-control": "public, max-age=3600",
        },
      });
    }

    // Individual chunks (kept for debugging)
    const m = url.pathname.match(/^\/chunk\/(\d+)$/);
    if (m) {
      const buf = await env.CSJS_KV.get(`valve.${m[1]}`, "arrayBuffer");
      if (!buf) return new Response("not found", { status: 404 });
      return new Response(buf, {
        headers: { "content-type": "application/octet-stream" },
      });
    }

    return env.ASSETS.fetch(request);
  },
};
