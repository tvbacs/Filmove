---
name: filmove-design-system
version: 1.0.0
author: Filmove Architecture & Impeccable Design Standard
tokens:
  colors:
    background:
      canvas: "#050505"         # OLED Pure Black Canvas
      surface: "#0c0c0c"        # Elevated Surface
      surface-raised: "#121212" # Card / Modal Surface
      surface-overlay: "rgba(18, 18, 18, 0.85)"
    text:
      primary: "#f8fafc"        # High contrast white
      secondary: "#94a3b8"      # Slate secondary text
      muted: "#64748b"          # Slate helper text
      dim: "rgba(255, 255, 255, 0.25)"
    accent:
      amber: "#f59e0b"          # Primary brand amber
      amber-hover: "#d97706"    # Active amber
      amber-glow: "rgba(245, 158, 11, 0.45)"
      amber-subtle: "rgba(245, 158, 11, 0.12)"
    status:
      emerald: "#10b981"        # Ongoing / Active status
      red: "#ef4444"            # Alert / Danger
      cyan: "#06b6d4"           # Info / Tag
  typography:
    fonts:
      display: "var(--font-display), 'Cinzel', 'Plus Jakarta Sans', serif"
      body: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif"
    scale:
      hero-title: "clamp(24px, 4vw, 46px)"
      section-title: "clamp(18px, 2.8vw, 24px)"
      card-title: "14px"
      body: "14px"
      caption: "12px"
      badge: "11px"
  spacing:
    unit: 4px
    scale:
      1: "4px"
      2: "8px"
      3: "12px"
      4: "16px"
      5: "20px"
      6: "24px"
      8: "32px"
      10: "40px"
      12: "48px"
      16: "64px"
  radius:
    none: "0px"
    sm: "6px"
    md: "10px"
    lg: "14px"
    full: "9999px"
  shadows:
    subtle: "0 2px 10px rgba(0, 0, 0, 0.4)"
    card: "0 10px 30px rgba(0, 0, 0, 0.85)"
    glow: "0 0 20px rgba(245, 158, 11, 0.4)"
---

# Filmove Design System (Impeccable Standard)

Quy chuẩn thiết kế giao diện cao cấp dành cho **Filmove**. Mọi mã nguồn CSS/JSX được tạo ra hoặc tinh chỉnh bởi AI **BẮT BUỘC** phải tuân thủ nghiêm ngặt các nguyên tắc dưới đây để đảm bảo giao diện đạt đẳng cấp Studio Thủ Công, loại bỏ 100% cảm giác "mùi AI" (AI Slop).

---

## 1. Triết Lý Thiết Kế Cốt Lõi (Core Philosophy)

* **Pure Cinema OLED Immersion:** Nền đen tuyệt đối `#050505`, các lớp phủ bề mặt đậm đà `#0c0c0c` và `#121212`. Mọi thành phần đều phục vụ trải nghiệm xem phim điện ảnh sống động.
* **Single Focal Accent (Màu Điểm Nhấn Độc Tôn):** Chỉ sử dụng **Golden Amber (`#f59e0b` / `#d97706`)** làm màu nhận diện thương hiệu. Tuyệt đối không pha tạp gradient tím/xanh ngọc vô định.
* **Intentional Borderlessness (Hạn chế Viền Rác):** Loại bỏ các viền `1px solid rgba(255,255,255,0.15)` thô cứng trên các nút bấm hoặc thẻ card. Sử dụng phân tầng màu nền (Background Elevation) và đổ bóng nhẹ (Shadow Depth) để tạo chiều sâu thay vì dùng đường viền.
* **Strict 8-Point Grid Rhythm:** Toàn bộ `padding`, `margin`, `gap`, `height`, `width` phải chia hết cho 4 hoặc 8.

---

## 2. Quy Chuẩn Thành Phần (Component Blueprints)

### A. Nút Bấm (Buttons & Interactive Elements)
1. **Primary Button (Nút Chính):**
   * Background: `linear-gradient(135deg, #f59e0b, #d97706)`
   * Color: `#000000` (Chữ đen tuyền, tương phản cao, font-weight: 800)
   * Border: `none`
   * Shadow: `0 0 20px rgba(245, 158, 11, 0.4)`
   * Radius: `9999px` (Pill) hoặc `8px`

2. **Secondary / Glass Button (Nút Kính Mờ Phụ):**
   * Background: `rgba(255, 255, 255, 0.08)` hoặc `rgba(255, 255, 255, 0.12)`
   * Backdrop Filter: `blur(8px)`
   * Color: `#f8fafc`
   * Border: `none` (Không bao giờ thêm viền trắng trừ khi được yêu cầu rõ)
   * Hover: Background chuyển sang `rgba(245, 158, 11, 0.2)` và Color chuyển sang `#f59e0b`

3. **Icon Buttons (Bookmark, Settings, Nav):**
   * Shape: Tròn hoặc vuông bo góc nhẹ (`8px`)
   * Kích thước chuẩn: `36px x 36px` hoặc `40px x 40px`
   * Padding: Cân xứng tuyệt đối, icon căn giữa tâm

---

### B. Thẻ Phim & Carousel (Movie Cards & Media Items)
1. **Tỷ Lệ Poster:**
   * Tỷ lệ khung hình chuẩn: `2:3` hoặc `3:4.2`
   * Bán kính bo góc: `10px` (Mobile) / `14px` (Desktop)
   * Overflow: `hidden`

2. **Active State / Hover State:**
   * Scale nhẹ nhàng: `scale(1.03)` đến `scale(1.04)`
   * Transition: `all 0.25s cubic-bezier(0.2, 0.9, 0.3, 1)`
   * Glow: `0 10px 26px rgba(0, 0, 0, 0.8), 0 0 16px rgba(245, 158, 11, 0.35)`
   * **Quy tắc chống cắt xén (No-Clip Rule):** Container chứa danh sách cuộn ngang (`.carousel-scroll-track`) luôn phải có đủ vertical padding (`padding-top: 20px+`, `padding-bottom: 20px+`) để đón phần tử phóng to mà không bị cắt cạnh.

---

### C. Trạng Thái Tập Phim (Episode Selectors)
1. **Tập Đang Xem (Active / Current Episode):**
   * Background: `linear-gradient(135deg, #f59e0b, #d97706)`
   * Text Color: `#000000` (Font weight: 800)
   * Shadow: `0 0 12px rgba(245, 158, 11, 0.4)`

2. **Tập Đã Xem (Watched Episode):**
   * Background: `#1c1c24` (Khối tối ngả hổ phách)
   * Text Color: `#f59e0b` (Màu vàng nhận diện rõ đã từng xem)
   * Font weight: 700

3. **Tập Chưa Xem (Unwatched Episode):**
   * Background: `#101013`
   * Text Color: `#cbd5e1`
   * Hover: Background `#1c1c22`, Text Color `#f59e0b`

---

## 3. Danh Sách Anti-Patterns (CÁC ĐIỀU CẤM KỴ - KHÔNG ĐƯỢC PHÉP LÀM)

| ❌ Anti-Pattern (Lỗi "Mùi AI") | ✅ Quy Chuẩn Đúng của Filmove |
| :--- | :--- |
| **Gradient tím - xanh (Purple/Cyan AI default)** | Dùng màu Hổ phách Amber `#f59e0b` + Nền Cinema OLED Black. |
| **Border rác quanh mọi nút bấm & card** | `border: none`, dùng đổ bóng hoặc nền tối phân lớp. |
| **Padding/Margin số lẻ vô nghĩa (13px, 27px...)** | Bắt buộc chia hết cho 4 hoặc 8 (8px, 12px, 16px, 24px, 32px). |
| **Xếp chồng quá nhiều khung viền (Cards inside Cards soup)** | Tinh giản khung cha, phân tách bằng khoảng trống âm (Whitespace). |
| **Bị giật scroll khi reload / mount** | Sử dụng `overflow-anchor: none` và `scrollRestoration = 'manual'`. |
| **Text cắt cụt trên mobile hoặc tràn lề** | Sử dụng `clamp()` linh hoạt và `overflow: hidden; text-overflow: ellipsis;`. |

---

## 4. Quy Trình Tinh Chỉnh Giao Diện (Design Commands)

Mỗi khi người dùng yêu cầu tinh chỉnh hoặc cải tiến giao diện, AI áp dụng các quy chuẩn hành vi sau:
* **`quieter` (Tinh giản):** Lược bỏ viền thừa, giảm độ chói của các chi tiết phụ, tăng khoảng trống thở.
* **`bolder` (Nhấn mạnh):** Tăng độ đậm nét và tương phản của tiêu đề chính / nút CTA xem phim.
* **`typeset` (Chuẩn hóa chữ):** Rà soát font chữ, độ cao dòng (`line-height: 1.2 - 1.5`), khoảng cách ký tự (`letter-spacing`).
* **`polish` (Hoàn thiện):** Kiểm tra chuyển động mượt mà (60fps transition), padding chống cắt viền, responsive từ 320px đến 4K.
