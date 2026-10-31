/**
 * Image Proxy & CDN Optimizer Helper
 * Tự động tối ưu hóa URL hình ảnh qua CDN toàn cầu (WordPress Jetpack CDN / i0.wp.com)
 * Giúp nén ảnh WebP/JPEG tối ưu, cache Edge gần Việt Nam và tăng tốc độ tải (<0.3s).
 */

const CLOUDFLARE_IMAGE_WORKER_URL = process.env.NEXT_PUBLIC_IMAGE_PROXY_URL || process.env.IMAGE_PROXY_URL || '';

/**
 * Tối ưu hóa URL hình ảnh
 * @param originalUrl URL hình ảnh gốc (phimimg.com hoặc nguồn khác)
 * @param width Độ rộng mong muốn (mặc định 500, dùng 1920 cho Hero Banner/Backdrop)
 * @param quality Chất lượng nén ảnh (mặc định 80, tự động nâng lên 95 cho Banner >= 1200px)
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

  // Nếu là local asset (ví dụ /logof.png, /vietnam-map.png) không phải đường dẫn upload
  if (
    originalUrl.startsWith('/') && 
    !originalUrl.startsWith('//') && 
    !originalUrl.includes('/upload/') && 
    !originalUrl.startsWith('/upload')
  ) {
    return originalUrl;
  }

  // Với ảnh kích thước lớn (như banner backdrop >= 1200px), tự động thiết lập chất lượng sắc nét Full HD (tối thiểu 95)
  const finalQuality = width >= 1200 ? Math.max(quality, 95) : quality;

  // Xử lý và chuẩn hóa URL từ phimimg.com hoặc URL đã từng qua CDN wp.com (cho phép nâng cấp kích thước)
  if (originalUrl.includes('phimimg.com') || originalUrl.includes('wp.com')) {
    // Tách protocol, host wp.com cũ (nếu có), và query parameters cũ (?w=...&quality=...)
    let cleanPath = originalUrl
      .replace(/^https?:\/\//, '')
      .replace(/^\/\//, '')
      .replace(/^i[0-9]\.wp\.com\//, '')
      .split('?')[0];

    // Đảm bảo có tên miền phimimg.com
    if (!cleanPath.includes('phimimg.com')) {
      cleanPath = `phimimg.com/${cleanPath.replace(/^\//, '')}`;
    }

    return `https://i0.wp.com/${cleanPath}?w=${width}&quality=${finalQuality}`;
  }

  // Nếu là đường dẫn tương đối phimimg.com (e.g. upload/vod/... hoặc /upload/vod/...)
  if (originalUrl.includes('upload/') || originalUrl.includes('/upload/')) {
    const cleanRel = originalUrl.replace(/^\/+/, '');
    return `https://i0.wp.com/phimimg.com/${cleanRel}?w=${width}&quality=${finalQuality}`;
  }

  // Đảm bảo URL có protocol đầy đủ
  let formatted = originalUrl;
  if (formatted.startsWith('//')) {
    formatted = `https:${formatted}`;
  } else if (!formatted.startsWith('http://') && !formatted.startsWith('https://')) {
    formatted = `https://phimimg.com/${formatted.replace(/^\//, '')}`;
    const cleanPath = formatted.replace(/^https?:\/\//, '').split('?')[0];
    return `https://i0.wp.com/${cleanPath}?w=${width}&quality=${finalQuality}`;
  }

  // Nếu có Worker Proxy khác
  if (CLOUDFLARE_IMAGE_WORKER_URL && !CLOUDFLARE_IMAGE_WORKER_URL.includes('workers.dev')) {
    const proxyBase = CLOUDFLARE_IMAGE_WORKER_URL.replace(/\/$/, '');
    return `${proxyBase}/?url=${encodeURIComponent(formatted)}&w=${width}&q=${finalQuality}`;
  }

  return formatted;
}
