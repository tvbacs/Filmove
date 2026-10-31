/**
 * Cloudflare Image Proxy & CDN Optimizer Helper
 * Chuyển đổi và tối ưu hóa URL hình ảnh qua Proxy để tránh chặn mạng và nén WebP siêu nhẹ.
 */

const CLOUDFLARE_IMAGE_WORKER_URL = process.env.NEXT_PUBLIC_IMAGE_PROXY_URL || process.env.IMAGE_PROXY_URL || '';

/**
 * Tối ưu hóa URL hình ảnh
 * @param originalUrl URL hình ảnh gốc (phimimg.com hoặc nguồn khác)
 * @param width Độ rộng mong muốn
 * @param quality Chất lượng nén ảnh (mặc định 80)
 */
export function getOptimizedImageUrl(
  originalUrl?: string, 
  width: number = 500, 
  quality: number = 80
): string {
  if (!originalUrl) {
    return 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=500&auto=format&fit=crop&q=80';
  }

  // Nếu là ảnh Unsplash thì Unsplash đã có sẵn CDN tự tối ưu
  if (originalUrl.includes('unsplash.com')) {
    return originalUrl;
  }

  // Đảm bảo URL có protocol đầy đủ
  let formatted = originalUrl;
  if (formatted.startsWith('//')) {
    formatted = `https:${formatted}`;
  } else if (!formatted.startsWith('http://') && !formatted.startsWith('https://')) {
    formatted = `https://phimimg.com/${formatted.replace(/^\//, '')}`;
  }

  // Nếu đã cấu hình Cloudflare Image Worker Proxy
  if (CLOUDFLARE_IMAGE_WORKER_URL) {
    const proxyBase = CLOUDFLARE_IMAGE_WORKER_URL.replace(/\/$/, '');
    return `${proxyBase}/?url=${encodeURIComponent(formatted)}&w=${width}&q=${quality}`;
  }

  return formatted;
}
