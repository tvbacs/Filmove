/**
 * Format số lượt xem thông minh & chính xác:
 * - Chỉ hiển thị đơn vị M (Triệu) khi số lượt xem >= 1.000.000
 * - Từ 1.000 đến dưới 1.000.000: hiển thị phân tách hàng nghìn chuẩn tiếng Việt (vd: 450.000 lượt xem)
 * - Dưới 1.000: hiển thị số nguyên chính xác (vd: 850 lượt xem)
 */
export function formatViews(views: number | undefined): string {
  const count = typeof views === 'number' ? views : 0;
  if (count >= 1_000_000) {
    const m = (count / 1_000_000).toFixed(1).replace(/\.0$/, '');
    return `${m}M lượt xem`;
  }
  if (count >= 1_000) {
    return `${count.toLocaleString('vi-VN')} lượt xem`;
  }
  return `${count} lượt xem`;
}

/**
 * Format số lượt xem rút gọn cho Card / Badge nhỏ:
 * - >= 1.000.000: "1.5M" / "12M"
 * - >= 10.000: "450K" / "85K"
 * - < 10.000: "8.500" / "950" / "484"
 */
export function formatViewsShort(views: number | undefined): string {
  const count = typeof views === 'number' ? views : 0;
  if (count >= 1_000_000) {
    const m = (count / 1_000_000).toFixed(1).replace(/\.0$/, '');
    return `${m}M`;
  }
  if (count >= 10_000) {
    const k = (count / 1_000).toFixed(1).replace(/\.0$/, '');
    return `${k}K`;
  }
  if (count >= 1_000) {
    return count.toLocaleString('vi-VN');
  }
  return `${count}`;
}

/**
 * Cắt bỏ phần mở ngoặc ( và toàn bộ nội dung phía sau khỏi tên phim đồng thời chuẩn hóa tên
 * Ví dụ: "Đấu Phá Thương Khung (Phần 5)" -> "Đấu Phá Thương Khung"
 */
export function formatMovieTitle(title: string | undefined): string {
  if (!title) return '';
  let clean = title;
  const lower = clean.toLowerCase();
  if (lower.includes('chọn ngày phi thăng') || lower.includes('chon ngay phi thang')) {
    clean = clean.replace(/chọn ngày phi thăng/gi, 'Trạch Nhật Phi Thăng').replace(/chon ngay phi thang/gi, 'Trạch Nhật Phi Thăng');
  }
  const idx = clean.indexOf('(');
  return idx !== -1 ? clean.substring(0, idx).trim() : clean;
}
