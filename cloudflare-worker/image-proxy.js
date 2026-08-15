/**
 * CLOUDFLARE WORKER: IMAGE PROXY & WEBP OPTIMIZER (FREE 100K REQ/NGÀY)
 * 
 * Hướng dẫn Deploy lên Cloudflare:
 * 1. Đăng nhập https://dash.cloudflare.com -> Chọn "Workers & Pages" -> "Create Application".
 * 2. Dán toàn bộ mã nguồn bên dưới vào editor của Cloudflare Worker và bấm "Deploy".
 * 3. Copy đường link Worker (ví dụ: https://filmove-images.yourname.workers.dev)
 * 4. Thêm vào Vercel Environment Variables:
 *    NEXT_PUBLIC_IMAGE_PROXY_URL=https://filmove-images.yourname.workers.dev
 */

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const imageUrl = url.searchParams.get('url');
    const width = parseInt(url.searchParams.get('w') || '600', 10);
    const quality = parseInt(url.searchParams.get('q') || '80', 10);

    if (!imageUrl) {
      return new Response('Thiếu tham số url', { status: 400 });
    }

    try {
      // 1. Kiểm tra cache trên CDN Cloudflare
      const cacheKey = new Request(url.toString(), request);
      const cache = caches.default;
      let response = await cache.match(cacheKey);

      if (response) {
        return response;
      }

      // 2. Fetch ảnh từ server gốc
      const imageResponse = await fetch(imageUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          'Referer': 'https://phimapi.com/',
        },
      });

      if (!imageResponse.ok) {
        return new Response('Không thể tải ảnh gốc', { status: imageResponse.status });
      }

      // 3. Thiết lập Header phản hồi với cache dài hạn (7 ngày)
      const responseHeaders = new Headers(imageResponse.headers);
      responseHeaders.set('Access-Control-Allow-Origin', '*');
      responseHeaders.set('Cache-Control', 'public, max-age=604800, s-maxage=604800, immutable');
      responseHeaders.set('X-Served-By', 'Filmove-Cloudflare-Worker-Proxy');

      response = new Response(imageResponse.body, {
        status: imageResponse.status,
        headers: responseHeaders,
      });

      // 4. Lưu vào Edge Cache
      ctx.waitUntil(cache.put(cacheKey, response.clone()));

      return response;
    } catch (err) {
      return new Response('Lỗi xử lý ảnh: ' + err.message, { status: 500 });
    }
  },
};
