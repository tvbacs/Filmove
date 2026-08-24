import { CultivationSystem, AvatarFrame } from '@/types/cultivation';

export const AVATAR_FRAMES: AvatarFrame[] = [
  {
    id: 'none',
    name: 'Không dùng khung',
    requiredExp: 0,
    borderColor: '#475569',
    glowColor: 'transparent',
    description: 'Ảnh đại diện nguyên bản, không sử dụng hiệu ứng viền trang trí.',
    category: 'default',
    iconNumber: 0,
    svgArt: '',
  },
  {
    id: 'frame-1',
    name: 'Thanh Phong Linh Kiếm',
    requiredExp: 300,
    borderColor: '#10b981',
    glowColor: 'rgba(16, 185, 129, 0.8)',
    description: 'Song kiếm ngọc bích phong lôi câu chuyển, luồng gió linh khí bao quanh thanh thoát.',
    category: 'rare',
    iconNumber: 1,
    svgArt: `
      <svg viewBox="0 0 120 120" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="g_wind" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#34d399"/>
            <stop offset="50%" stop-color="#10b981"/>
            <stop offset="100%" stop-color="#065f46"/>
          </linearGradient>
          <linearGradient id="g_blade" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#ecfdf5"/>
            <stop offset="50%" stop-color="#a7f3d0"/>
            <stop offset="100%" stop-color="#34d399"/>
          </linearGradient>
          <filter id="f_wind" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="1.5" result="b"/>
            <feComposite in="SourceGraphic" in2="b" operator="over"/>
          </filter>
        </defs>
        <!-- Wind Slash Outer Ring -->
        <circle cx="60" cy="60" r="46" stroke="url(#g_wind)" stroke-width="4" filter="url(#f_wind)"/>
        <circle cx="60" cy="60" r="50" stroke="#6ee7b7" stroke-width="1.2" stroke-dasharray="8 6" opacity="0.8"/>
        <!-- Spirit Wind Arcs -->
        <path d="M22 30 C12 45 10 75 24 90" stroke="#a7f3d0" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M98 30 C108 45 110 75 96 90" stroke="#a7f3d0" stroke-width="2.5" stroke-linecap="round"/>
        <!-- Top Left Flying Spirit Blade -->
        <g transform="translate(14, 8) rotate(-35)">
          <path d="M0 0 L5 22 L0 26 L-5 22 Z" fill="url(#g_blade)" stroke="#fff" stroke-width="0.8"/>
          <line x1="0" y1="2" x2="0" y2="24" stroke="#047857" stroke-width="1"/>
          <rect x="-4" y="24" width="8" height="2.5" rx="1" fill="#fbbf24"/>
          <circle cx="0" cy="29" r="2" fill="#10b981" stroke="#fff" stroke-width="0.6"/>
        </g>
        <!-- Top Right Flying Spirit Blade -->
        <g transform="translate(106, 8) rotate(35)">
          <path d="M0 0 L5 22 L0 26 L-5 22 Z" fill="url(#g_blade)" stroke="#fff" stroke-width="0.8"/>
          <line x1="0" y1="2" x2="0" y2="24" stroke="#047857" stroke-width="1"/>
          <rect x="-4" y="24" width="8" height="2.5" rx="1" fill="#fbbf24"/>
          <circle cx="0" cy="29" r="2" fill="#10b981" stroke="#fff" stroke-width="0.6"/>
        </g>
        <!-- Top Center Jade Talisman -->
        <polygon points="60,6 66,14 60,20 54,14" fill="#34d399" stroke="#fff" stroke-width="1.2"/>
        <circle cx="60" cy="14" r="2.5" fill="#fef08a"/>
        <!-- Bottom Jade Tassels & Core -->
        <circle cx="60" cy="106" r="6" fill="#10b981" stroke="#fff" stroke-width="1.5"/>
        <circle cx="60" cy="106" r="2.5" fill="#fef08a"/>
        <path d="M50 102 C55 112 65 112 70 102" stroke="#fbbf24" stroke-width="2" stroke-linecap="round"/>
        <circle cx="42" cy="96" r="3.5" fill="#34d399" stroke="#fff" stroke-width="0.8"/>
        <circle cx="78" cy="96" r="3.5" fill="#34d399" stroke="#fff" stroke-width="0.8"/>
      </svg>
    `,
  },
  {
    id: 'frame-2',
    name: 'Lục Giác Ma Pháp Trận',
    requiredExp: 800,
    borderColor: '#38bdf8',
    glowColor: 'rgba(56, 189, 248, 0.85)',
    description: 'Trận đồ ma pháp lục giác bí ẩn, xoay chuyển phù văn nguyên tố cổ ngữ lấp lánh.',
    category: 'rare',
    iconNumber: 2,
    svgArt: `
      <svg viewBox="0 0 120 120" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="g_magic" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#38bdf8"/>
            <stop offset="50%" stop-color="#818cf8"/>
            <stop offset="100%" stop-color="#c084fc"/>
          </linearGradient>
          <filter id="f_magic" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2" result="b"/>
            <feComposite in="SourceGraphic" in2="b" operator="over"/>
          </filter>
        </defs>
        <!-- Outer Rotating Hexagon Matrix -->
        <polygon points="60,8 105,34 105,86 60,112 15,86 15,34" stroke="url(#g_magic)" stroke-width="2.5" stroke-dasharray="6 4" filter="url(#f_magic)"/>
        <polygon points="60,112 105,86 105,34 60,8 15,34 15,86" stroke="#c084fc" stroke-width="1.2" opacity="0.6"/>
        <!-- Inner Circular Rings -->
        <circle cx="60" cy="60" r="46" stroke="url(#g_magic)" stroke-width="4"/>
        <circle cx="60" cy="60" r="49.5" stroke="#38bdf8" stroke-width="1" stroke-dasharray="3 5" opacity="0.9"/>
        <!-- 6 Vertex Power Crystals -->
        <polygon points="60,3 64,9 60,15 56,9" fill="#38bdf8" stroke="#fff" stroke-width="1"/>
        <polygon points="60,117 64,111 60,105 56,111" fill="#c084fc" stroke="#fff" stroke-width="1"/>
        <polygon points="107,32 109,38 103,40 101,34" fill="#818cf8" stroke="#fff" stroke-width="0.8"/>
        <polygon points="13,32 11,38 17,40 19,34" fill="#818cf8" stroke="#fff" stroke-width="0.8"/>
        <polygon points="107,88 101,86 103,80 109,82" fill="#c084fc" stroke="#fff" stroke-width="0.8"/>
        <polygon points="13,88 19,86 17,80 11,82" fill="#38bdf8" stroke="#fff" stroke-width="0.8"/>
        <!-- Arcane Runes & Corner Sigils -->
        <circle cx="60" cy="9" r="2" fill="#fff"/>
        <circle cx="60" cy="111" r="2" fill="#fff"/>
        <circle cx="34" cy="20" r="2" fill="#818cf8"/>
        <circle cx="86" cy="20" r="2" fill="#818cf8"/>
        <circle cx="34" cy="100" r="2" fill="#c084fc"/>
        <circle cx="86" cy="100" r="2" fill="#c084fc"/>
      </svg>
    `,
  },
  {
    id: 'frame-3',
    name: 'Huyết Nguyệt U Hồn',
    requiredExp: 1800,
    borderColor: '#e11d48',
    glowColor: 'rgba(225, 29, 72, 0.9)',
    description: 'Vầng trăng máu đỏ rực, đôi cánh dơi ác ma u tối và ngọn lửa linh hồn tà mị.',
    category: 'epic',
    iconNumber: 3,
    svgArt: `
      <svg viewBox="0 0 120 120" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="g_blood" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#fb7185"/>
            <stop offset="40%" stop-color="#e11d48"/>
            <stop offset="100%" stop-color="#881337"/>
          </linearGradient>
          <filter id="f_blood" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2" result="b"/>
            <feComposite in="SourceGraphic" in2="b" operator="over"/>
          </filter>
        </defs>
        <!-- Blood Moon Main Ring -->
        <circle cx="60" cy="60" r="46" stroke="url(#g_blood)" stroke-width="4.5" filter="url(#f_blood)"/>
        <!-- Top Demon Horns & Blood Gem -->
        <path d="M46 16 C38 6 32 4 28 8 C36 14 42 22 48 24 Z" fill="#e11d48" stroke="#fff" stroke-width="1"/>
        <path d="M74 16 C82 6 88 4 92 8 C84 14 78 22 72 24 Z" fill="#e11d48" stroke="#fff" stroke-width="1"/>
        <polygon points="60,4 67,14 60,24 53,14" fill="#e11d48" stroke="#ffd700" stroke-width="1.2"/>
        <circle cx="60" cy="14" r="3" fill="#ffffff"/>
        <!-- Side Bat Wing Spikes -->
        <path d="M12 45 C4 55 8 72 20 78 C14 68 15 56 22 48 Z" fill="#881337" stroke="#fb7185" stroke-width="1"/>
        <path d="M108 45 C116 55 112 72 100 78 C106 68 105 56 98 48 Z" fill="#881337" stroke="#fb7185" stroke-width="1"/>
        <!-- Bottom Blood Crescent & Soul Skull Talisman -->
        <path d="M36 100 C48 114 72 114 84 100 C74 106 46 106 36 100 Z" fill="#e11d48" stroke="#ffd700" stroke-width="1"/>
        <circle cx="60" cy="104" r="4" fill="#881337" stroke="#ffd700" stroke-width="1.2"/>
        <circle cx="58" cy="103" r="1" fill="#fff"/>
        <circle cx="62" cy="103" r="1" fill="#fff"/>
        <!-- Floating Crimson Wisps -->
        <circle cx="20" cy="30" r="2.5" fill="#fb7185"/>
        <circle cx="100" cy="30" r="2.5" fill="#fb7185"/>
        <circle cx="16" cy="88" r="2" fill="#e11d48"/>
        <circle cx="104" cy="88" r="2" fill="#e11d48"/>
      </svg>
    `,
  },
  {
    id: 'frame-4',
    name: 'Bát Hoang Hỏa Long',
    requiredExp: 3500,
    borderColor: '#f97316',
    glowColor: 'rgba(249, 115, 22, 0.95)',
    description: 'Thần long xích hỏa cuộn trào bùng cháy uy áp, ngậm long châu lửa rực rỡ bát hoang.',
    category: 'epic',
    iconNumber: 4,
    svgArt: `
      <svg viewBox="0 0 120 120" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="g_dragon" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#ef4444"/>
            <stop offset="35%" stop-color="#f97316"/>
            <stop offset="75%" stop-color="#eab308"/>
            <stop offset="100%" stop-color="#ffffff"/>
          </linearGradient>
          <filter id="f_dragon" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2.5" result="b"/>
            <feComposite in="SourceGraphic" in2="b" operator="over"/>
          </filter>
        </defs>
        <!-- Blazing Ring Aura -->
        <circle cx="60" cy="60" r="46.5" stroke="url(#g_dragon)" stroke-width="5" filter="url(#f_dragon)"/>
        <!-- Dragon Body Coils & Fire Scales -->
        <path d="M16 52 C10 32 28 14 52 12 C74 10 98 22 106 42 C114 62 104 88 88 100 C70 112 36 110 22 96 C10 82 22 64 16 52 Z" stroke="#ef4444" stroke-width="3.5" stroke-dasharray="7 5"/>
        <!-- Majestic Dragon Head at Top Right -->
        <path d="M84 14 C92 4 108 8 112 22 C106 32 94 28 84 14 Z" fill="#ef4444" stroke="#ffd700" stroke-width="1.8"/>
        <!-- Dragon Horns & Whiskers -->
        <path d="M96 10 C104 2 114 4 118 8" stroke="#ffd700" stroke-width="2" stroke-linecap="round"/>
        <path d="M92 16 C84 8 76 10 70 8" stroke="#f97316" stroke-width="1.5" stroke-linecap="round"/>
        <polygon points="106,18 116,20 110,25" fill="#fbbf24"/>
        <circle cx="98" cy="18" r="3" fill="#ffffff" stroke="#ef4444" stroke-width="0.8"/>
        <circle cx="99" cy="18" r="1.5" fill="#ef4444"/>
        <!-- Dragon Claws at Top Left and Bottom -->
        <path d="M12 40 L4 34 M14 44 L6 42 M16 48 L10 50" stroke="#ffd700" stroke-width="2.5" stroke-linecap="round"/>
        <!-- Blazing Dragon Pearl at Bottom Left -->
        <circle cx="28" cy="98" r="8" fill="#f97316" stroke="#ffd700" stroke-width="2"/>
        <circle cx="28" cy="98" r="4.5" fill="#fef08a"/>
        <circle cx="28" cy="98" r="2" fill="#ffffff"/>
        <!-- Flame Jets around rim -->
        <path d="M108 62 C116 66 114 78 104 74" stroke="#f59e0b" stroke-width="3" stroke-linecap="round"/>
        <path d="M60 110 C50 118 42 112 46 104" stroke="#ef4444" stroke-width="3" stroke-linecap="round"/>
      </svg>
    `,
  },
  {
    id: 'frame-5',
    name: 'Cửu U Ma Tôn',
    requiredExp: 6000,
    borderColor: '#a855f7',
    glowColor: 'rgba(168, 85, 247, 0.95)',
    description: 'Sừng ma tộc tím thẫm tỏa hắc khí vực sâu, ngọc ma nhãn và ma văn cổ đại bá đạo.',
    category: 'epic',
    iconNumber: 5,
    svgArt: `
      <svg viewBox="0 0 120 120" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="g_demon" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#c084fc"/>
            <stop offset="50%" stop-color="#7c3aed"/>
            <stop offset="100%" stop-color="#2e1065"/>
          </linearGradient>
          <filter id="f_demon" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2.2" result="b"/>
            <feComposite in="SourceGraphic" in2="b" operator="over"/>
          </filter>
        </defs>
        <!-- Demonic Void Ring -->
        <circle cx="60" cy="60" r="46" stroke="url(#g_demon)" stroke-width="4.5" filter="url(#f_demon)"/>
        <circle cx="60" cy="60" r="50" stroke="#e879f9" stroke-width="1.2" stroke-dasharray="4 6" opacity="0.8"/>
        <!-- Giant Demonic Horns at Top -->
        <path d="M42 18 C30 4 18 2 12 10 C24 16 34 26 44 28 Z" fill="#7c3aed" stroke="#e879f9" stroke-width="1.5"/>
        <path d="M78 18 C90 4 102 2 108 10 C96 16 86 26 76 28 Z" fill="#7c3aed" stroke="#e879f9" stroke-width="1.5"/>
        <!-- Evil Eye Crown Jewel -->
        <polygon points="60,2 69,12 60,22 51,12" fill="#2e1065" stroke="#e879f9" stroke-width="1.5"/>
        <ellipse cx="60" cy="12" rx="5" ry="3.5" fill="#f43f5e"/>
        <circle cx="60" cy="12" r="1.5" fill="#ffffff"/>
        <!-- Spiked Shoulder Armors -->
        <polygon points="8,54 20,44 18,66" fill="#7c3aed" stroke="#e879f9" stroke-width="1.2"/>
        <polygon points="112,54 100,44 102,66" fill="#7c3aed" stroke="#e879f9" stroke-width="1.2"/>
        <!-- Bottom Demonic Seal Crest -->
        <polygon points="60,98 74,106 60,118 46,106" fill="#2e1065" stroke="#e879f9" stroke-width="1.5"/>
        <circle cx="60" cy="107" r="3.5" fill="#f43f5e" stroke="#fff" stroke-width="0.8"/>
        <!-- Dark Flames on Perimeter -->
        <circle cx="28" cy="92" r="2.5" fill="#c084fc"/>
        <circle cx="92" cy="92" r="2.5" fill="#c084fc"/>
      </svg>
    `,
  },
  {
    id: 'frame-6',
    name: 'Hải Thần Ba Đào',
    requiredExp: 10000,
    borderColor: '#06b6d4',
    glowColor: 'rgba(6, 182, 212, 0.95)',
    description: 'Tam xoa kích hoàng kim đại dương, sóng cuộn xanh ngọc và vảy rồng biển lấp lánh.',
    category: 'legendary',
    iconNumber: 6,
    svgArt: `
      <svg viewBox="0 0 120 120" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="g_ocean" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#38bdf8"/>
            <stop offset="50%" stop-color="#06b6d4"/>
            <stop offset="100%" stop-color="#0369a1"/>
          </linearGradient>
          <linearGradient id="g_trident" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#fef08a"/>
            <stop offset="50%" stop-color="#eab308"/>
            <stop offset="100%" stop-color="#ca8a04"/>
          </linearGradient>
          <filter id="f_ocean" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2" result="b"/>
            <feComposite in="SourceGraphic" in2="b" operator="over"/>
          </filter>
        </defs>
        <!-- Ocean Tidal Rings -->
        <circle cx="60" cy="60" r="46.5" stroke="url(#g_ocean)" stroke-width="4.5" filter="url(#f_ocean)"/>
        <circle cx="60" cy="60" r="50.5" stroke="#67e8f9" stroke-width="1.2" stroke-dasharray="6 4" opacity="0.85"/>
        <!-- Golden Sea Trident at Top -->
        <g transform="translate(60, 12)">
          <line x1="0" y1="2" x2="0" y2="16" stroke="url(#g_trident)" stroke-width="2.5"/>
          <path d="M0 -8 L0 6" stroke="url(#g_trident)" stroke-width="2.5" stroke-linecap="round"/>
          <path d="M-9 -3 C-7 4 -3 6 0 6 C3 6 7 4 9 -3 L9 -4" stroke="url(#g_trident)" stroke-width="2" fill="none"/>
          <polygon points="0,-10 3,-4 -3,-4" fill="#ffd700"/>
          <polygon points="-9,-6 -7,-1 -11,-1" fill="#ffd700"/>
          <polygon points="9,-6 7,-1 11,-1" fill="#ffd700"/>
          <circle cx="0" cy="6" r="3.5" fill="#06b6d4" stroke="#fff" stroke-width="1"/>
        </g>
        <!-- Ocean Wave Dragons on Sides -->
        <path d="M12 60 C8 42 22 34 26 46 C20 54 18 68 24 78" stroke="#38bdf8" stroke-width="3" stroke-linecap="round"/>
        <path d="M108 60 C112 42 98 34 94 46 C100 54 102 68 96 78" stroke="#38bdf8" stroke-width="3" stroke-linecap="round"/>
        <!-- Bottom Ocean Crest & Sea Pearls -->
        <path d="M38 100 C50 114 70 114 82 100 C72 106 48 106 38 100 Z" fill="#0284c7" stroke="#67e8f9" stroke-width="1.5"/>
        <circle cx="60" cy="106" r="5" fill="#67e8f9" stroke="#fff" stroke-width="1.5"/>
        <circle cx="60" cy="106" r="2" fill="#ffffff"/>
        <circle cx="44" cy="98" r="3" fill="#bae6fd" stroke="#fff" stroke-width="0.8"/>
        <circle cx="76" cy="98" r="3" fill="#bae6fd" stroke="#fff" stroke-width="0.8"/>
      </svg>
    `,
  },
  {
    id: 'frame-7',
    name: 'Băng Phách Tuyết Thần',
    requiredExp: 18000,
    borderColor: '#67e8f9',
    glowColor: 'rgba(103, 232, 249, 0.95)',
    description: 'Vương miện pha lê băng giá vạn năm, tinh thể tuyết kim cương bắc cực tỏa cực quang sắc lạnh.',
    category: 'legendary',
    iconNumber: 7,
    svgArt: `
      <svg viewBox="0 0 120 120" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="g_frost" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#ffffff"/>
            <stop offset="40%" stop-color="#67e8f9"/>
            <stop offset="100%" stop-color="#0284c7"/>
          </linearGradient>
          <filter id="f_frost" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2" result="b"/>
            <feComposite in="SourceGraphic" in2="b" operator="over"/>
          </filter>
        </defs>
        <!-- Diamond Frost Core Ring -->
        <circle cx="60" cy="60" r="46.5" stroke="url(#g_frost)" stroke-width="4.5" filter="url(#f_frost)"/>
        <!-- Top Multi-layered Ice Spikes Crown -->
        <polygon points="60,2 67,20 60,16 53,20" fill="#e0f2fe" stroke="#fff" stroke-width="1.2"/>
        <polygon points="45,6 52,22 46,18 40,22" fill="#7dd3fc" stroke="#fff" stroke-width="1"/>
        <polygon points="75,6 81,22 74,18 69,22" fill="#7dd3fc" stroke="#fff" stroke-width="1"/>
        <polygon points="32,14 38,26 33,23 28,26" fill="#38bdf8" stroke="#fff" stroke-width="0.8"/>
        <polygon points="88,14 92,26 87,23 82,26" fill="#38bdf8" stroke="#fff" stroke-width="0.8"/>
        <!-- Bottom Frost Spikes -->
        <polygon points="60,118 67,100 60,104 53,100" fill="#e0f2fe" stroke="#fff" stroke-width="1.2"/>
        <polygon points="44,112 50,98 44,101 38,98" fill="#7dd3fc" stroke="#fff" stroke-width="1"/>
        <polygon points="76,112 82,98 76,101 70,98" fill="#7dd3fc" stroke="#fff" stroke-width="1"/>
        <!-- Side Ice Diamonds -->
        <polygon points="10,60 18,52 24,60 18,68" fill="#bae6fd" stroke="#fff" stroke-width="1.2"/>
        <polygon points="110,60 102,52 96,60 102,68" fill="#bae6fd" stroke="#fff" stroke-width="1.2"/>
        <circle cx="18" cy="60" r="2" fill="#fff"/>
        <circle cx="102" cy="60" r="2" fill="#fff"/>
        <!-- Glacial Stars -->
        <circle cx="24" cy="36" r="2" fill="#ffffff"/>
        <circle cx="96" cy="36" r="2" fill="#ffffff"/>
        <circle cx="24" cy="84" r="2" fill="#67e8f9"/>
        <circle cx="96" cy="84" r="2" fill="#67e8f9"/>
      </svg>
    `,
  },
  {
    id: 'frame-8',
    name: 'Vạn Kiếm Quy Tông',
    requiredExp: 30000,
    borderColor: '#eab308',
    glowColor: 'rgba(234, 179, 8, 0.95)',
    description: 'Kiếm trận hoàng kim tỏa kiếm ý ngút trời, bát đại phi kiếm hộ thể tỏa hào quang rực rỡ.',
    category: 'legendary',
    iconNumber: 8,
    svgArt: `
      <svg viewBox="0 0 120 120" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="g_sword" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#ffffff"/>
            <stop offset="40%" stop-color="#fde047"/>
            <stop offset="80%" stop-color="#ca8a04"/>
            <stop offset="100%" stop-color="#854d0e"/>
          </linearGradient>
          <filter id="f_sword" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2.2" result="b"/>
            <feComposite in="SourceGraphic" in2="b" operator="over"/>
          </filter>
        </defs>
        <!-- Golden Sword Intent Halo -->
        <circle cx="60" cy="60" r="46.5" stroke="url(#g_sword)" stroke-width="4.5" filter="url(#f_sword)"/>
        <circle cx="60" cy="60" r="50.5" stroke="#fef08a" stroke-width="1.2" stroke-dasharray="5 7" opacity="0.9"/>
        <!-- Supreme Center Sky Sword at Top -->
        <g transform="translate(60, 4)">
          <path d="M0 0 L4 18 L0 22 L-4 18 Z" fill="url(#g_sword)" stroke="#fff" stroke-width="1"/>
          <line x1="0" y1="2" x2="0" y2="18" stroke="#ca8a04" stroke-width="1"/>
          <rect x="-6" y="18" width="12" height="2.5" rx="1" fill="#fde047" stroke="#fff" stroke-width="0.6"/>
          <circle cx="0" cy="23" r="2.5" fill="#ef4444" stroke="#fff" stroke-width="0.8"/>
        </g>
        <!-- 6 Orbital Spirit Swords (3 on Left, 3 on Right) -->
        <g transform="translate(22, 22) rotate(-45)">
          <path d="M0 0 L3 14 L0 17 L-3 14 Z" fill="url(#g_sword)" stroke="#fff" stroke-width="0.8"/>
          <rect x="-4" y="14" width="8" height="2" fill="#ffd700"/>
        </g>
        <g transform="translate(98, 22) rotate(45)">
          <path d="M0 0 L3 14 L0 17 L-3 14 Z" fill="url(#g_sword)" stroke="#fff" stroke-width="0.8"/>
          <rect x="-4" y="14" width="8" height="2" fill="#ffd700"/>
        </g>
        <g transform="translate(10, 60) rotate(-90)">
          <path d="M0 0 L3 14 L0 17 L-3 14 Z" fill="url(#g_sword)" stroke="#fff" stroke-width="0.8"/>
          <rect x="-4" y="14" width="8" height="2" fill="#ffd700"/>
        </g>
        <g transform="translate(110, 60) rotate(90)">
          <path d="M0 0 L3 14 L0 17 L-3 14 Z" fill="url(#g_sword)" stroke="#fff" stroke-width="0.8"/>
          <rect x="-4" y="14" width="8" height="2" fill="#ffd700"/>
        </g>
        <!-- Bottom Sword Formation Pedestal -->
        <g transform="translate(60, 114) rotate(180)">
          <path d="M0 0 L4 16 L0 20 L-4 16 Z" fill="url(#g_sword)" stroke="#fff" stroke-width="1"/>
          <rect x="-6" y="16" width="12" height="2.5" rx="1" fill="#fde047" stroke="#fff" stroke-width="0.6"/>
          <circle cx="0" cy="21" r="2.5" fill="#38bdf8" stroke="#fff" stroke-width="0.8"/>
        </g>
        <!-- Golden Sparkles -->
        <circle cx="36" cy="96" r="2.5" fill="#fef08a"/>
        <circle cx="84" cy="96" r="2.5" fill="#fef08a"/>
      </svg>
    `,
  },
  {
    id: 'frame-9',
    name: 'Thái Cổ Lôi Thần',
    requiredExp: 50000,
    borderColor: '#6366f1',
    glowColor: 'rgba(99, 102, 241, 0.95)',
    description: 'Lôi cổ cửu thiên phát ra sấm sét tím lam cuồng bạo, tích điện hồ quang chấn động đất trời.',
    category: 'legendary',
    iconNumber: 9,
    svgArt: `
      <svg viewBox="0 0 120 120" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="g_thunder" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#38bdf8"/>
            <stop offset="40%" stop-color="#818cf8"/>
            <stop offset="80%" stop-color="#6366f1"/>
            <stop offset="100%" stop-color="#312e81"/>
          </linearGradient>
          <filter id="f_thunder" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2.5" result="b"/>
            <feComposite in="SourceGraphic" in2="b" operator="over"/>
          </filter>
        </defs>
        <!-- Plasma Electric Core Ring -->
        <circle cx="60" cy="60" r="46.5" stroke="url(#g_thunder)" stroke-width="4.5" filter="url(#f_thunder)"/>
        <circle cx="60" cy="60" r="50.5" stroke="#38bdf8" stroke-width="1.2" stroke-dasharray="3 5" opacity="0.9"/>
        <!-- 4 Thunder God Drums / Plasma Orbs -->
        <g transform="translate(60, 10)">
          <circle cx="0" cy="0" r="8" fill="#312e81" stroke="#38bdf8" stroke-width="2"/>
          <circle cx="0" cy="0" r="4" fill="#a5f3fc"/>
          <polygon points="0,-4 3,1 -3,1" fill="#fff"/>
        </g>
        <g transform="translate(60, 110)">
          <circle cx="0" cy="0" r="8" fill="#312e81" stroke="#818cf8" stroke-width="2"/>
          <circle cx="0" cy="0" r="4" fill="#c084fc"/>
        </g>
        <g transform="translate(10, 60)">
          <circle cx="0" cy="0" r="7" fill="#312e81" stroke="#38bdf8" stroke-width="1.8"/>
          <circle cx="0" cy="0" r="3" fill="#a5f3fc"/>
        </g>
        <g transform="translate(110, 60)">
          <circle cx="0" cy="0" r="7" fill="#312e81" stroke="#38bdf8" stroke-width="1.8"/>
          <circle cx="0" cy="0" r="3" fill="#a5f3fc"/>
        </g>
        <!-- Branching High-Voltage Lightning Bolts -->
        <path d="M48 6 L54 14 L48 18 L58 28" stroke="#38bdf8" stroke-width="2" stroke-linecap="round" fill="none"/>
        <path d="M72 6 L66 14 L72 18 L62 28" stroke="#38bdf8" stroke-width="2" stroke-linecap="round" fill="none"/>
        <path d="M14 46 L22 50 L18 56 L28 58" stroke="#a5f3fc" stroke-width="1.8" stroke-linecap="round" fill="none"/>
        <path d="M106 46 L98 50 L102 56 L92 58" stroke="#a5f3fc" stroke-width="1.8" stroke-linecap="round" fill="none"/>
        <path d="M22 84 L30 80 L28 88 L38 86" stroke="#818cf8" stroke-width="1.8" stroke-linecap="round" fill="none"/>
        <path d="M98 84 L90 80 L92 88 L82 86" stroke="#818cf8" stroke-width="1.8" stroke-linecap="round" fill="none"/>
      </svg>
    `,
  },
  {
    id: 'frame-11',
    name: 'Hư Không Chúa Tể',
    requiredExp: 80000,
    borderColor: '#d946ef',
    glowColor: 'rgba(217, 70, 239, 0.95)',
    description: 'Vòng xoáy ngân hà vô tận, vết rách không gian đa chiều và các vì sao tinh vân huyền ảo.',
    category: 'special',
    iconNumber: 10,
    svgArt: `
      <svg viewBox="0 0 120 120" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="g_void" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#06b6d4"/>
            <stop offset="40%" stop-color="#a855f7"/>
            <stop offset="80%" stop-color="#ec4899"/>
            <stop offset="100%" stop-color="#3b82f6"/>
          </linearGradient>
          <filter id="f_void" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2.5" result="b"/>
            <feComposite in="SourceGraphic" in2="b" operator="over"/>
          </filter>
        </defs>
        <!-- Cosmic Dimensional Vortex Ring -->
        <circle cx="60" cy="60" r="46.5" stroke="url(#g_void)" stroke-width="5" filter="url(#f_void)"/>
        <!-- Dimensional Spatial Rift Shards -->
        <polygon points="60,4 66,16 54,16" fill="#06b6d4" stroke="#fff" stroke-width="1"/>
        <polygon points="40,8 48,18 36,20" fill="#a855f7" stroke="#fff" stroke-width="0.8"/>
        <polygon points="80,8 72,18 84,20" fill="#a855f7" stroke="#fff" stroke-width="0.8"/>
        <polygon points="14,40 24,46 16,56" fill="#ec4899" stroke="#fff" stroke-width="0.8"/>
        <polygon points="106,40 96,46 104,56" fill="#ec4899" stroke="#fff" stroke-width="0.8"/>
        <polygon points="16,80 26,76 22,90" fill="#06b6d4" stroke="#fff" stroke-width="0.8"/>
        <polygon points="104,80 94,76 98,90" fill="#06b6d4" stroke="#fff" stroke-width="0.8"/>
        <!-- Bottom Black Hole Event Horizon Disc -->
        <ellipse cx="60" cy="108" rx="22" ry="7" fill="#180d2b" stroke="url(#g_void)" stroke-width="2"/>
        <circle cx="60" cy="108" r="4" fill="#06b6d4" stroke="#fff" stroke-width="1"/>
        <!-- Orbiting Planets -->
        <circle cx="28" cy="24" r="3.5" fill="#38bdf8" stroke="#fff" stroke-width="0.8"/>
        <circle cx="92" cy="24" r="3.5" fill="#ec4899" stroke="#fff" stroke-width="0.8"/>
        <circle cx="8" cy="66" r="2.5" fill="#fbbf24"/>
        <circle cx="112" cy="66" r="2.5" fill="#a855f7"/>
      </svg>
    `,
  },
  {
    id: 'frame-12',
    name: 'Kim Thân Bất Diệt',
    requiredExp: 120000,
    borderColor: '#ffd700',
    glowColor: 'rgba(255, 215, 0, 0.95)',
    description: 'Phật quang phổ chiếu thái dương kim luân, hoa sen vàng và thần giáp bất hoại trường tồn.',
    category: 'special',
    iconNumber: 11,
    svgArt: `
      <svg viewBox="0 0 120 120" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="g_gold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#ffffff"/>
            <stop offset="30%" stop-color="#fde047"/>
            <stop offset="70%" stop-color="#eab308"/>
            <stop offset="100%" stop-color="#ca8a04"/>
          </linearGradient>
          <filter id="f_gold" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2.5" result="b"/>
            <feComposite in="SourceGraphic" in2="b" operator="over"/>
          </filter>
        </defs>
        <!-- 16 Sun Radiance Rays -->
        <g stroke="#ffd700" stroke-width="2" opacity="0.85" stroke-linecap="round">
          <line x1="60" y1="4" x2="60" y2="10"/>
          <line x1="60" y1="110" x2="60" y2="116"/>
          <line x1="4" y1="60" x2="10" y2="60"/>
          <line x1="110" y1="60" x2="116" y2="60"/>
          <line x1="20" y1="20" x2="25" y2="25"/>
          <line x1="100" y1="20" x2="95" y2="25"/>
          <line x1="20" y1="100" x2="25" y2="95"/>
          <line x1="100" y1="100" x2="95" y2="95"/>
        </g>
        <!-- Solar Gold Halo Ring -->
        <circle cx="60" cy="60" r="46.5" stroke="url(#g_gold)" stroke-width="5" filter="url(#f_gold)"/>
        <!-- Top Imperial Dragon Sun Crown -->
        <path d="M40 18 C50 6 70 6 80 18 L60 8 Z" fill="url(#g_gold)" stroke="#fff" stroke-width="1.5"/>
        <circle cx="60" cy="14" r="4.5" fill="#ef4444" stroke="#fff" stroke-width="1.2"/>
        <circle cx="60" cy="14" r="2" fill="#ffffff"/>
        <!-- Left & Right Solar Armors -->
        <polygon points="12,50 20,40 22,60 14,70" fill="url(#g_gold)" stroke="#fff" stroke-width="1"/>
        <polygon points="108,50 100,40 98,60 106,70" fill="url(#g_gold)" stroke="#fff" stroke-width="1"/>
        <!-- Bottom Golden Lotus Throne -->
        <path d="M38 102 C44 94 54 98 60 106 C66 98 76 94 82 102 C74 114 46 114 38 102 Z" fill="url(#g_gold)" stroke="#fff" stroke-width="1.5"/>
        <circle cx="60" cy="104" r="3.5" fill="#ef4444" stroke="#fff" stroke-width="1"/>
        <!-- Divine Light Motes -->
        <circle cx="30" cy="30" r="2.5" fill="#ffffff"/>
        <circle cx="90" cy="30" r="2.5" fill="#ffffff"/>
      </svg>
    `,
  },
  {
    id: 'frame-13',
    name: 'Viêm Đế Thần Hỏa',
    requiredExp: 170000,
    borderColor: '#ef4444',
    glowColor: 'rgba(239, 68, 68, 1)',
    description: 'Chúa tể dị hỏa ngưng tụ đôi cánh phượng hoàng ngũ sắc, liên hoa hỏa diễm rực cháy bất diệt.',
    category: 'special',
    iconNumber: 12,
    svgArt: `
      <svg viewBox="0 0 120 120" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="g_flame" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#fef08a"/>
            <stop offset="25%" stop-color="#f97316"/>
            <stop offset="60%" stop-color="#ef4444"/>
            <stop offset="100%" stop-color="#7f1d1d"/>
          </linearGradient>
          <linearGradient id="g_wing_fire" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#fef08a"/>
            <stop offset="40%" stop-color="#fb923c"/>
            <stop offset="100%" stop-color="#dc2626"/>
          </linearGradient>
          <filter id="f_flame" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2.8" result="b"/>
            <feComposite in="SourceGraphic" in2="b" operator="over"/>
          </filter>
        </defs>
        <!-- Primordial Flame Outer Ring -->
        <circle cx="60" cy="60" r="46.5" stroke="url(#g_flame)" stroke-width="5.5" filter="url(#f_flame)"/>
        <!-- Giant Phoenix Fire Wings on Left and Right -->
        <path d="M18 36 C4 24 2 54 12 70 C8 58 14 46 22 42 Z" fill="url(#g_wing_fire)" stroke="#fde047" stroke-width="1.2"/>
        <path d="M10 48 C0 38 0 64 8 76 C5 66 10 56 16 52 Z" fill="url(#g_wing_fire)"/>
        <path d="M102 36 C116 24 118 54 108 70 C112 58 106 46 98 42 Z" fill="url(#g_wing_fire)" stroke="#fde047" stroke-width="1.2"/>
        <path d="M110 48 C120 38 120 64 112 76 C115 66 110 56 104 52 Z" fill="url(#g_wing_fire)"/>
        <!-- Top Buddha Fury Flame Lotus -->
        <path d="M48 16 C54 4 66 4 72 16 C66 12 54 12 48 16 Z" fill="#fef08a" stroke="#ef4444" stroke-width="1.5"/>
        <polygon points="60,2 66,12 60,18 54,12" fill="#ef4444" stroke="#ffd700" stroke-width="1.2"/>
        <circle cx="60" cy="12" r="3" fill="#fef08a"/>
        <!-- Bottom Multi-Colored Flame Throne -->
        <path d="M36 102 C46 116 74 116 84 102 C72 108 48 108 36 102 Z" fill="#ef4444" stroke="#ffd700" stroke-width="1.5"/>
        <circle cx="60" cy="106" r="6" fill="#f97316" stroke="#fff" stroke-width="1.5"/>
        <circle cx="60" cy="106" r="3" fill="#fef08a"/>
        <!-- Fiery Sparks -->
        <circle cx="28" cy="22" r="2.5" fill="#fde047"/>
        <circle cx="92" cy="22" r="2.5" fill="#fde047"/>
        <circle cx="20" cy="88" r="2" fill="#f97316"/>
        <circle cx="100" cy="88" r="2" fill="#f97316"/>
      </svg>
    `,
  },
  {
    id: 'frame-15',
    name: 'Hồng Mông Tiên Đế',
    requiredExp: 230000,
    borderColor: '#ec4899',
    glowColor: 'rgba(236, 72, 153, 1)',
    description: 'Vương miện tiên đế hỗn độn khai thiên, âm dương thái cực luân chuyển sinh diệt càn khôn.',
    category: 'special',
    iconNumber: 13,
    svgArt: `
      <svg viewBox="0 0 120 120" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="g_emperor" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#ffd700"/>
            <stop offset="35%" stop-color="#ec4899"/>
            <stop offset="70%" stop-color="#8b5cf6"/>
            <stop offset="100%" stop-color="#38bdf8"/>
          </linearGradient>
          <filter id="f_emperor" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2.8" result="b"/>
            <feComposite in="SourceGraphic" in2="b" operator="over"/>
          </filter>
        </defs>
        <!-- Primordial Celestial Ring -->
        <circle cx="60" cy="60" r="46.5" stroke="url(#g_emperor)" stroke-width="5" filter="url(#f_emperor)"/>
        <circle cx="60" cy="60" r="51" stroke="#f472b6" stroke-width="1.5" stroke-dasharray="5 7" opacity="0.9"/>
        <!-- Top Imperial Jade-Gold Dragon Crown -->
        <path d="M42 16 L50 4 L60 12 L70 4 L78 16 L60 18 Z" fill="#ffd700" stroke="#fff" stroke-width="1.5"/>
        <circle cx="50" cy="4" r="2.5" fill="#ec4899" stroke="#fff" stroke-width="0.8"/>
        <circle cx="70" cy="4" r="2.5" fill="#38bdf8" stroke="#fff" stroke-width="0.8"/>
        <circle cx="60" cy="14" r="4" fill="#ec4899" stroke="#fff" stroke-width="1.2"/>
        <circle cx="60" cy="14" r="1.5" fill="#ffffff"/>
        <!-- Side Dragon/Phoenix Wings of Primordial Dao -->
        <path d="M14 44 C4 36 6 62 18 74 C12 60 16 50 24 46 Z" fill="#8b5cf6" stroke="#ffd700" stroke-width="1.2"/>
        <path d="M106 44 C116 36 114 62 102 74 C108 60 104 50 96 46 Z" fill="#8b5cf6" stroke="#ffd700" stroke-width="1.2"/>
        <!-- Bottom Rotating Yin-Yang Taiji Diagram -->
        <circle cx="60" cy="106" r="10" fill="#ffffff" stroke="#ffd700" stroke-width="1.5"/>
        <path d="M60 96 A5 5 0 0 1 60 106 A5 5 0 0 0 60 116 A10 10 0 0 1 60 96 Z" fill="#1e1b4b"/>
        <circle cx="60" cy="101" r="1.8" fill="#1e1b4b"/>
        <circle cx="60" cy="111" r="1.8" fill="#ffffff"/>
        <!-- 8 Daoist Sparkles -->
        <circle cx="28" cy="24" r="2.5" fill="#ffd700"/>
        <circle cx="92" cy="24" r="2.5" fill="#ffd700"/>
        <circle cx="18" cy="88" r="2" fill="#ec4899"/>
        <circle cx="102" cy="88" r="2" fill="#38bdf8"/>
      </svg>
    `,
  },
  {
    id: 'frame-10',
    name: 'Chí Tôn Thần Thánh',
    requiredExp: 300000,
    borderColor: '#38bdf8',
    glowColor: 'rgba(56, 189, 248, 1)',
    description: 'Đôi cánh thiên sứ hoàng kim bạch kim đa tầng thần thánh, thánh hạch lam ngọc và vầng quang hoa tối thượng lộng lẫy uy áp vạn giới!',
    category: 'special',
    iconNumber: 14,
    svgArt: `
      <svg viewBox="0 0 120 120" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="g_supreme_gold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#ffffff"/>
            <stop offset="30%" stop-color="#fef08a"/>
            <stop offset="70%" stop-color="#ffd700"/>
            <stop offset="100%" stop-color="#d97706"/>
          </linearGradient>
          <linearGradient id="g_supreme_wing" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#ffffff"/>
            <stop offset="40%" stop-color="#e0f2fe"/>
            <stop offset="80%" stop-color="#7dd3fc"/>
            <stop offset="100%" stop-color="#0284c7"/>
          </linearGradient>
          <linearGradient id="g_supreme_core" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#ffffff"/>
            <stop offset="50%" stop-color="#38bdf8"/>
            <stop offset="100%" stop-color="#0369a1"/>
          </linearGradient>
          <filter id="f_supreme" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3.2" result="b"/>
            <feComposite in="SourceGraphic" in2="b" operator="over"/>
          </filter>
        </defs>

        <!-- 1. Outer Radiant Divine Glow Ring -->
        <circle cx="60" cy="60" r="47" stroke="url(#g_supreme_gold)" stroke-width="5.5" filter="url(#f_supreme)"/>
        <!-- Inner Shimmering Star Orbit Ring -->
        <circle cx="60" cy="60" r="51.5" stroke="#38bdf8" stroke-width="1.5" stroke-dasharray="4 6" opacity="0.95"/>
        <circle cx="60" cy="60" r="44" stroke="#ffffff" stroke-width="1" opacity="0.8"/>

        <!-- 2. LEFT ARCHANGEL WINGS (Triple Layered) -->
        <!-- Layer 1: Giant Outer Platinum-Gold Wing -->
        <path d="M18 32 C4 18 2 52 14 74 C10 60 12 45 22 38 Z" fill="url(#g_supreme_wing)" stroke="url(#g_supreme_gold)" stroke-width="1.5"/>
        <!-- Layer 2: Middle Cyan Energy Feather -->
        <path d="M12 44 C2 34 2 62 12 78 C9 66 12 54 18 48 Z" fill="#38bdf8" opacity="0.85"/>
        <!-- Layer 3: Inner Golden Accent Feather -->
        <path d="M22 36 C14 28 16 50 22 62 Z" fill="url(#g_supreme_gold)"/>
        <!-- Wingtip Jewel -->
        <circle cx="14" cy="74" r="2.5" fill="#38bdf8" stroke="#fff" stroke-width="0.8"/>

        <!-- 3. RIGHT ARCHANGEL WINGS (Triple Layered) -->
        <!-- Layer 1: Giant Outer Platinum-Gold Wing -->
        <path d="M102 32 C116 18 118 52 106 74 C110 60 108 45 98 38 Z" fill="url(#g_supreme_wing)" stroke="url(#g_supreme_gold)" stroke-width="1.5"/>
        <!-- Layer 2: Middle Cyan Energy Feather -->
        <path d="M108 44 C118 34 118 62 108 78 C111 66 108 54 102 48 Z" fill="#38bdf8" opacity="0.85"/>
        <!-- Layer 3: Inner Golden Accent Feather -->
        <path d="M98 36 C106 28 104 50 98 62 Z" fill="url(#g_supreme_gold)"/>
        <!-- Wingtip Jewel -->
        <circle cx="106" cy="74" r="2.5" fill="#38bdf8" stroke="#fff" stroke-width="0.8"/>

        <!-- 4. TOP CELESTIAL SOVEREIGN DIADEM & CORE JEWEL -->
        <!-- Arching Royal Crown Structure -->
        <path d="M38 16 C48 4 72 4 82 16 L60 8 Z" fill="url(#g_supreme_wing)" stroke="url(#g_supreme_gold)" stroke-width="2"/>
        <!-- Crown Spikes -->
        <polygon points="46,12 50,2 54,12" fill="#ffd700" stroke="#fff" stroke-width="0.8"/>
        <polygon points="66,12 70,2 74,12" fill="#ffd700" stroke="#fff" stroke-width="0.8"/>
        <polygon points="57,6 60,0 63,6" fill="#fff" stroke="#ffd700" stroke-width="0.8"/>
        <!-- Radiant Central Core Orb (Thánh Hạch Lam Ngọc Tối Thượng) -->
        <circle cx="60" cy="14" r="7" fill="url(#g_supreme_core)" stroke="#ffd700" stroke-width="2"/>
        <circle cx="60" cy="14" r="3.5" fill="#ffffff"/>
        <!-- Radiant Corona Rays around Orb -->
        <line x1="60" y1="5" x2="60" y2="2" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/>
        <line x1="51" y1="14" x2="48" y2="14" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/>
        <line x1="69" y1="14" x2="72" y2="14" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/>

        <!-- 5. BOTTOM SOVEREIGN CREST & SACRED DIAMOND -->
        <path d="M36 100 C46 116 74 116 84 100 C74 108 46 108 36 100 Z" fill="url(#g_supreme_wing)" stroke="url(#g_supreme_gold)" stroke-width="2"/>
        <!-- Bottom Diamond Core Shield -->
        <polygon points="60,98 68,106 60,116 52,106" fill="url(#g_supreme_core)" stroke="#ffd700" stroke-width="1.5"/>
        <circle cx="60" cy="106" r="2.5" fill="#ffffff"/>
        <polygon points="42,102 46,108 40,108" fill="#ffd700"/>
        <polygon points="78,102 74,108 80,108" fill="#ffd700"/>

        <!-- 6. FLOATING CELESTIAL DIAMONDS & STARLIGHT -->
        <polygon points="26,22 28,18 30,22 28,26" fill="#ffffff" stroke="#38bdf8" stroke-width="0.6"/>
        <polygon points="94,22 92,18 90,22 92,26" fill="#ffffff" stroke="#38bdf8" stroke-width="0.6"/>
        <circle cx="18" cy="88" r="2.5" fill="#ffd700"/>
        <circle cx="102" cy="88" r="2.5" fill="#ffd700"/>
        <circle cx="6" cy="58" r="2" fill="#38bdf8"/>
        <circle cx="114" cy="58" r="2" fill="#38bdf8"/>
      </svg>
    `,
  },
  {
    id: 'frame-16',
    name: 'Thái Sơ Sáng Thế',
    requiredExp: 0,
    borderColor: '#00f0ff',
    glowColor: 'rgba(0, 240, 255, 1)',
    description: 'Khung thần thánh tối thượng độc quyền dành riêng cho Đạo Chủ Sáng Lập (bactrv.52@gmail)! Cánh thánh quang tứ dực chuyển động hào quang vĩnh hằng, nhật luân luân chuyển và thánh ngọc lam quang vô cực!',
    category: 'special',
    iconNumber: 15,
    svgArt: `
      <svg viewBox="0 0 120 120" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="g_f15_gold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#ffffff"/>
            <stop offset="25%" stop-color="#fef08a"/>
            <stop offset="60%" stop-color="#ffd700"/>
            <stop offset="90%" stop-color="#f59e0b"/>
            <stop offset="100%" stop-color="#d97706"/>
          </linearGradient>
          <linearGradient id="g_f15_cyan" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#ffffff"/>
            <stop offset="30%" stop-color="#a5f3fc"/>
            <stop offset="70%" stop-color="#38bdf8"/>
            <stop offset="100%" stop-color="#0284c7"/>
          </linearGradient>
          <linearGradient id="g_f15_core" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#ffffff"/>
            <stop offset="40%" stop-color="#38bdf8"/>
            <stop offset="80%" stop-color="#00f0ff"/>
            <stop offset="100%" stop-color="#0369a1"/>
          </linearGradient>
          <filter id="f_f15_glow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="3.5" result="blur"/>
            <feComposite in="SourceGraphic" in2="blur" operator="over"/>
          </filter>
        </defs>

        <style>
          @keyframes f15_pulse {
            0%, 100% { transform: scale(1); opacity: 0.95; filter: drop-shadow(0 0 4px #38bdf8); }
            50% { transform: scale(1.025); opacity: 1; filter: drop-shadow(0 0 10px #00f0ff) drop-shadow(0 0 16px #ffd700); }
          }
          @keyframes f15_spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
          @keyframes f15_wing {
            0%, 100% { transform: translateY(0px) rotate(0deg); }
            50% { transform: translateY(-1.5px) rotate(0.8deg); }
          }
          @keyframes f15_sparkle {
            0%, 100% { opacity: 0.4; transform: scale(0.85); }
            50% { opacity: 1; transform: scale(1.25); filter: drop-shadow(0 0 4px #fff); }
          }
          .f15-glow-ring { transform-origin: 60px 60px; animation: f15_pulse 3.5s ease-in-out infinite; }
          .f15-orbit { transform-origin: 60px 60px; animation: f15_spin 20s linear infinite; }
          .f15-wing-l { transform-origin: 20px 50px; animation: f15_wing 3.8s ease-in-out infinite; }
          .f15-wing-r { transform-origin: 100px 50px; animation: f15_wing 3.8s ease-in-out infinite reverse; }
          .f15-star { transform-origin: center; animation: f15_sparkle 2.4s ease-in-out infinite; }
        </style>

        <!-- 1. Glowing Sacred Rings -->
        <g class="f15-glow-ring">
          <circle cx="60" cy="60" r="47.5" stroke="url(#g_f15_gold)" stroke-width="6" filter="url(#f_f15_glow)"/>
          <circle cx="60" cy="60" r="45" stroke="#ffffff" stroke-width="1.2" opacity="0.9"/>
        </g>

        <!-- 2. Rotating Celestial Star Orbit with Sacred Runes -->
        <g class="f15-orbit">
          <circle cx="60" cy="60" r="53" stroke="#38bdf8" stroke-width="1.5" stroke-dasharray="6 8 3 8" opacity="0.95"/>
          <polygon points="60,6 62,9 60,12 58,9" fill="#ffffff" stroke="#38bdf8" stroke-width="0.5"/>
          <polygon points="60,114 62,111 60,108 58,111" fill="#ffffff" stroke="#38bdf8" stroke-width="0.5"/>
          <polygon points="6,60 9,58 12,60 9,62" fill="#ffffff" stroke="#38bdf8" stroke-width="0.5"/>
          <polygon points="114,60 111,58 108,60 111,62" fill="#ffffff" stroke="#38bdf8" stroke-width="0.5"/>
          <circle cx="23" cy="23" r="2.2" fill="#ffd700"/>
          <circle cx="97" cy="23" r="2.2" fill="#ffd700"/>
          <circle cx="23" cy="97" r="2.2" fill="#00f0ff"/>
          <circle cx="97" cy="97" r="2.2" fill="#00f0ff"/>
        </g>

        <!-- 3. Quad-Archangel Divine Wings (LEFT) -->
        <g class="f15-wing-l">
          <path d="M16 28 C2 12 -2 52 12 78 C8 60 10 44 22 36 Z" fill="url(#g_f15_cyan)" stroke="url(#g_f15_gold)" stroke-width="1.6"/>
          <path d="M10 42 C-2 30 -2 64 10 82 C7 68 10 54 18 46 Z" fill="#38bdf8" opacity="0.9"/>
          <path d="M22 32 C12 24 14 52 22 66 Z" fill="url(#g_f15_gold)"/>
          <path d="M20 22 C14 14 14 36 24 46 Z" fill="#ffffff" opacity="0.95"/>
          <circle cx="12" cy="78" r="3" fill="#00f0ff" stroke="#fff" stroke-width="1"/>
        </g>

        <!-- 4. Quad-Archangel Divine Wings (RIGHT) -->
        <g class="f15-wing-r">
          <path d="M104 28 C118 12 122 52 108 78 C112 60 110 44 98 36 Z" fill="url(#g_f15_cyan)" stroke="url(#g_f15_gold)" stroke-width="1.6"/>
          <path d="M110 42 C122 30 122 64 110 82 C113 68 110 54 102 46 Z" fill="#38bdf8" opacity="0.9"/>
          <path d="M98 32 C108 24 106 52 98 66 Z" fill="url(#g_f15_gold)"/>
          <path d="M100 22 C106 14 106 36 96 46 Z" fill="#ffffff" opacity="0.95"/>
          <circle cx="108" cy="78" r="3" fill="#00f0ff" stroke="#fff" stroke-width="1"/>
        </g>

        <!-- 5. Grand Sovereign Crown at Top -->
        <path d="M34 16 C46 2 74 2 86 16 L60 6 Z" fill="url(#g_f15_cyan)" stroke="url(#g_f15_gold)" stroke-width="2.2"/>
        <polygon points="44,12 48,0 52,12" fill="#ffd700" stroke="#fff" stroke-width="1"/>
        <polygon points="68,12 72,0 76,12" fill="#ffd700" stroke="#fff" stroke-width="1"/>
        <polygon points="56,6 60,-3 64,6" fill="#ffffff" stroke="#ffd700" stroke-width="1.2"/>
        
        <!-- Sacred Sovereign Heart Jewel (Thánh Hạch Lam Quang) -->
        <circle cx="60" cy="13" r="8" fill="url(#g_f15_core)" stroke="#ffd700" stroke-width="2.2"/>
        <circle cx="60" cy="13" r="4" fill="#ffffff"/>
        <line x1="60" y1="3" x2="60" y2="-2" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>
        <line x1="49" y1="13" x2="44" y2="13" stroke="#00f0ff" stroke-width="2" stroke-linecap="round"/>
        <line x1="71" y1="13" x2="76" y2="13" stroke="#00f0ff" stroke-width="2" stroke-linecap="round"/>

        <!-- 6. Sovereign Imperial Pedestal at Bottom -->
        <path d="M32 98 C44 118 76 118 88 98 C76 110 44 110 32 98 Z" fill="url(#g_f15_cyan)" stroke="url(#g_f15_gold)" stroke-width="2.2"/>
        <polygon points="60,96 70,105 60,118 50,105" fill="url(#g_f15_core)" stroke="#ffd700" stroke-width="1.8"/>
        <circle cx="60" cy="106" r="3" fill="#ffffff"/>
        <polygon points="40,100 45,107 38,107" fill="#ffd700"/>
        <polygon points="80,100 75,107 82,107" fill="#ffd700"/>

        <!-- 7. Twinkling Divine Diamonds -->
        <g class="f15-star">
          <polygon points="26,20 29,15 32,20 29,25" fill="#ffffff" stroke="#00f0ff" stroke-width="0.8"/>
          <polygon points="94,20 91,15 88,20 91,25" fill="#ffffff" stroke="#00f0ff" stroke-width="0.8"/>
          <circle cx="16" cy="90" r="2.8" fill="#ffd700" stroke="#fff" stroke-width="0.6"/>
          <circle cx="104" cy="90" r="2.8" fill="#ffd700" stroke="#fff" stroke-width="0.6"/>
        </g>
      </svg>
    `,
  },
];


export const CULTIVATION_SYSTEMS: CultivationSystem[] = [
  // ==================== HOẠT HÌNH 3D TRUNG QUỐC ====================
  {
    id: 'tien-nghich',
    name: 'Tiên Nghịch (Vương Lâm)',
    category: 'hh3d',
    icon: '',
    tagline: 'Thuận vi phàm, nghịch vi tiên! Con đường sát phạt đỉnh phong của Vương Ma Đầu.',
    color: '#8b5cf6',
    tiers: [
      { name: 'Ngưng Khí Kỳ', minExp: 0, maxExp: 200, badgeColor: '#94a3b8', glowColor: 'rgba(148, 163, 184, 0.4)', description: 'Tập tành thổ nạp linh khí đất trời.' },
      { name: 'Trúc Cơ Kỳ', minExp: 200, maxExp: 600, badgeColor: '#38bdf8', glowColor: 'rgba(56, 189, 248, 0.4)', description: 'Đắp nền đạo cơ, thoát khỏi thân xác phàm tục.' },
      { name: 'Kết Đan Kỳ', minExp: 600, maxExp: 1500, badgeColor: '#34d399', glowColor: 'rgba(52, 211, 153, 0.4)', description: 'Ngưng kết kim đan, thọ nguyên kéo dài 500 năm.' },
      { name: 'Nguyên Anh Kỳ', minExp: 1500, maxExp: 3500, badgeColor: '#a855f7', glowColor: 'rgba(168, 85, 247, 0.5)', description: 'Nguyên Anh xuất khiếu, uy chấn một phương.' },
      { name: 'Hóa Thần Kỳ', minExp: 3500, maxExp: 7500, badgeColor: '#f59e0b', glowColor: 'rgba(245, 158, 11, 0.5)', description: 'Lĩnh ngộ ý cảnh sinh tử, thiên đạo luân hồi.' },
      { name: 'Anh Biến Kỳ', minExp: 7500, maxExp: 15000, badgeColor: '#f97316', glowColor: 'rgba(249, 115, 22, 0.6)', description: 'Chuyển hóa linh lực thành tiên nguyên chi lực.' },
      { name: 'Vấn Đỉnh Kỳ', minExp: 15000, maxExp: 30000, badgeColor: '#ef4444', glowColor: 'rgba(239, 68, 68, 0.6)', description: 'Đỉnh phong tu chân tinh, vấn đỉnh thiên hạ.' },
      { name: 'Toái Niết Đại Viên Mãn', minExp: 30000, maxExp: 60000, badgeColor: '#ec4899', glowColor: 'rgba(236, 72, 153, 0.7)', description: 'Phá toái hư vô, niết bàn trùng sinh cảnh giới thứ hai.' },
      { name: 'Đạp Thiên Chí Tôn', minExp: 60000, maxExp: Infinity, badgeColor: '#ffd700', glowColor: 'rgba(255, 215, 0, 0.9)', description: 'Chân chính đạp toái hư không, chúa tể vạn giới!' },
    ],
  },
  {
    id: 'dau-pha',
    name: 'Đấu Phá Thương Khung',
    category: 'hh3d',
    icon: '',
    tagline: 'Ba mươi năm Hà Đông, ba mươi năm Hà Tây, đừng khinh thiếu niên nghèo!',
    color: '#f97316',
    tiers: [
      { name: 'Đấu Giả', minExp: 0, maxExp: 200, badgeColor: '#94a3b8', glowColor: 'rgba(148, 163, 184, 0.4)', description: 'Ngưng tụ Đấu Khí Khí Toàn, chính thức nhập môn.' },
      { name: 'Đấu Sư', minExp: 200, maxExp: 600, badgeColor: '#38bdf8', glowColor: 'rgba(56, 189, 248, 0.4)', description: 'Đấu khí hóa dịch thể, thực lực tăng vọt.' },
      { name: 'Đại Đấu Sư', minExp: 600, maxExp: 1500, badgeColor: '#10b981', glowColor: 'rgba(16, 185, 129, 0.4)', description: 'Đấu khí hóa thành khôi giáp, cứng rắn phi thường.' },
      { name: 'Đấu Linh', minExp: 1500, maxExp: 3500, badgeColor: '#06b6d4', glowColor: 'rgba(6, 182, 212, 0.5)', description: 'Đấu khí ngưng tụ thành vũ khí sắc bén.' },
      { name: 'Đấu Vương', minExp: 3500, maxExp: 7500, badgeColor: '#8b5cf6', glowColor: 'rgba(139, 92, 246, 0.5)', description: 'Đấu khí hóa cánh bay lượn trên không trung.' },
      { name: 'Đấu Hoàng', minExp: 7500, maxExp: 15000, badgeColor: '#f59e0b', glowColor: 'rgba(245, 158, 11, 0.6)', description: 'Cường giả cấp cao, uy chấn đế quốc.' },
      { name: 'Đấu Tông', minExp: 15000, maxExp: 30000, badgeColor: '#f97316', glowColor: 'rgba(249, 115, 22, 0.6)', description: 'Khống chế không gian, đạp không mà đi.' },
      { name: 'Đấu Tôn', minExp: 30000, maxExp: 50000, badgeColor: '#ef4444', glowColor: 'rgba(239, 68, 68, 0.7)', description: 'Nắm giữ quy tắc không gian, chưởng quản sơn hà.' },
      { name: 'Đấu Thánh', minExp: 50000, maxExp: 80000, badgeColor: '#d946ef', glowColor: 'rgba(217, 70, 239, 0.8)', description: 'Dời non lấp biển, mở ra không gian riêng.' },
      { name: 'Đấu Đế Chí Tôn', minExp: 80000, maxExp: Infinity, badgeColor: '#ffd700', glowColor: 'rgba(255, 215, 0, 0.9)', description: 'Vạn hỏa quy tông, chí tôn vô thượng của Đấu Khí Đại Lục!' },
    ],
  },
  {
    id: 'pham-nhan',
    name: 'Phàm Nhân Tu Tiên',
    category: 'hh3d',
    icon: '',
    tagline: 'Hàn Lập một lòng cầu đạo trường sinh, vững vàng cẩn trọng vượt vạn ức thiên kiếp.',
    color: '#10b981',
    tiers: [
      { name: 'Luyện Khí', minExp: 0, maxExp: 200, badgeColor: '#94a3b8', glowColor: 'rgba(148, 163, 184, 0.4)', description: 'Cảm nhận linh khí sơ khởi.' },
      { name: 'Trúc Cơ', minExp: 200, maxExp: 600, badgeColor: '#38bdf8', glowColor: 'rgba(56, 189, 248, 0.4)', description: 'Uống Trúc Cơ Đan, gột rửa kinh mạch.' },
      { name: 'Kết Đan', minExp: 600, maxExp: 1500, badgeColor: '#34d399', glowColor: 'rgba(52, 211, 153, 0.4)', description: 'Ngưng đan độ kiếp, trở thành đan sư chân nhân.' },
      { name: 'Nguyên Anh Lão Tổ', minExp: 1500, maxExp: 3500, badgeColor: '#a855f7', glowColor: 'rgba(168, 85, 247, 0.5)', description: 'Đứng đầu một tông môn, đại năng phương ngoại.' },
      { name: 'Hóa Thần Tu Sĩ', minExp: 3500, maxExp: 7500, badgeColor: '#f59e0b', glowColor: 'rgba(245, 158, 11, 0.5)', description: 'Linh giới tiếp dẫn, phi thăng thượng giới.' },
      { name: 'Luyện Hư Cường Giả', minExp: 7500, maxExp: 15000, badgeColor: '#f97316', glowColor: 'rgba(249, 115, 22, 0.6)', description: 'Lĩnh ngộ ngũ hành pháp tắc.' },
      { name: 'Hợp Thể Thánh Nhân', minExp: 15000, maxExp: 30000, badgeColor: '#ef4444', glowColor: 'rgba(239, 68, 68, 0.7)', description: 'Thân xác cùng nguyên thần hợp nhất hoàn mỹ.' },
      { name: 'Đại Thừa Kỳ', minExp: 30000, maxExp: 60000, badgeColor: '#ec4899', glowColor: 'rgba(236, 72, 153, 0.8)', description: 'Bán bộ chân tiên, chờ ngày độ kiếp.' },
      { name: 'Độ Kiếp Tiên Tôn', minExp: 60000, maxExp: Infinity, badgeColor: '#ffd700', glowColor: 'rgba(255, 215, 0, 0.9)', description: 'Phi thăng Tiên Giới, chưởng quản luân hồi đạo quả!' },
    ],
  },
  {
    id: 'thon-phe',
    name: 'Thôn Phệ Tinh Không',
    category: 'hh3d',
    icon: '',
    tagline: 'La Phong từ chiến sĩ Trái Đất vươn lên thành Chúa Tể Vũ Trụ vĩ đại.',
    color: '#06b6d4',
    tiers: [
      { name: 'Chiến Sĩ Học Đồ', minExp: 0, maxExp: 200, badgeColor: '#94a3b8', glowColor: 'rgba(148, 163, 184, 0.4)', description: 'Đột phá giới hạn sinh học nhân loại.' },
      { name: 'Hành Tinh Cấp', minExp: 200, maxExp: 800, badgeColor: '#38bdf8', glowColor: 'rgba(56, 189, 248, 0.4)', description: 'Thoát ly trọng lực Trái Đất, chiến đấu không gian.' },
      { name: 'Hằng Tinh Cấp', minExp: 800, maxExp: 2000, badgeColor: '#10b981', glowColor: 'rgba(16, 185, 129, 0.4)', description: 'Sở hữu năng lượng như một ngôi sao rực cháy.' },
      { name: 'Vũ Trụ Cấp', minExp: 2000, maxExp: 5000, badgeColor: '#8b5cf6', glowColor: 'rgba(139, 92, 246, 0.5)', description: 'Nắm trong tay hạm đội viễn chinh ngân hà.' },
      { name: 'Vực Chủ Cấp', minExp: 5000, maxExp: 12000, badgeColor: '#f59e0b', glowColor: 'rgba(245, 158, 11, 0.6)', description: 'Thống lĩnh cả một Tinh Vực rộng lớn.' },
      { name: 'Giới Chủ Cấp', minExp: 12000, maxExp: 25000, badgeColor: '#f97316', glowColor: 'rgba(249, 115, 22, 0.6)', description: 'Kiến tạo Thế Giới Thể Nội riêng biệt.' },
      { name: 'Bất Hủ Thần Linh', minExp: 25000, maxExp: 50000, badgeColor: '#ef4444', glowColor: 'rgba(239, 68, 68, 0.7)', description: 'Thần thể bất tử, thọ mệnh cùng vũ trụ bất diệt.' },
      { name: 'Vũ Trụ Tôn Giả', minExp: 50000, maxExp: 80000, badgeColor: '#d946ef', glowColor: 'rgba(217, 70, 239, 0.8)', description: 'Thao túng dòng thời gian và không gian.' },
      { name: 'Vũ Trụ Chi Chủ', minExp: 80000, maxExp: Infinity, badgeColor: '#ffd700', glowColor: 'rgba(255, 215, 0, 0.9)', description: 'Nắm giữ bí pháp tối thượng, chúa tể nguyên vũ trụ!' },
    ],
  },
  {
    id: 'the-gioi-hoan-my',
    name: 'Thế Giới Hoàn Mỹ',
    category: 'hh3d',
    icon: '',
    tagline: 'Hoang Thiên Đế một thân độc đoán vạn cổ, vì một người mà chinh phạt thượng thương!',
    color: '#e11d48',
    tiers: [
      { name: 'Chuyển Huyết Cảnh', minExp: 0, maxExp: 200, badgeColor: '#94a3b8', glowColor: 'rgba(148, 163, 184, 0.4)', description: 'Luyện khí huyết như sấm sét cuồn cuộn.' },
      { name: 'Động Thiên Cảnh', minExp: 200, maxExp: 700, badgeColor: '#38bdf8', glowColor: 'rgba(56, 189, 248, 0.4)', description: 'Khai mở Thập Động Thiên chí tôn vô thượng.' },
      { name: 'Hóa Linh Cảnh', minExp: 700, maxExp: 1800, badgeColor: '#10b981', glowColor: 'rgba(16, 185, 129, 0.4)', description: 'Thần hi hóa linh, thân thể thông linh.' },
      { name: 'Minh Văn Cảnh', minExp: 1800, maxExp: 4000, badgeColor: '#8b5cf6', glowColor: 'rgba(139, 92, 246, 0.5)', description: 'Khắc sâu phù văn bảo thuật vào cốt nhục.' },
      { name: 'Liệt Trận / Tôn Giả', minExp: 4000, maxExp: 10000, badgeColor: '#f59e0b', glowColor: 'rgba(245, 158, 11, 0.6)', description: 'Xưng vương xưng tôn ở bát hoang hạ giới.' },
      { name: 'Thần Hỏa Cảnh', minExp: 10000, maxExp: 22000, badgeColor: '#f97316', glowColor: 'rgba(249, 115, 22, 0.6)', description: 'Thắp sáng thần hỏa, tiến vào hàng ngũ ngụy thần.' },
      { name: 'Chân Nhất / Thánh Nhân', minExp: 22000, maxExp: 45000, badgeColor: '#ef4444', glowColor: 'rgba(239, 68, 68, 0.7)', description: 'Siêu phàm nhập thánh, xưng hùng 3000 châu.' },
      { name: 'Chí Tôn Cảnh', minExp: 45000, maxExp: 75000, badgeColor: '#d946ef', glowColor: 'rgba(217, 70, 239, 0.8)', description: 'Một lời định đoạt càn khôn đại đạo.' },
      { name: 'Hoang Thiên Đế (Tiên Đế)', minExp: 75000, maxExp: Infinity, badgeColor: '#ffd700', glowColor: 'rgba(255, 215, 0, 0.9)', description: 'Độc đoán vạn cổ, vô địch thiên hạ lưu truyền muôn đời!' },
    ],
  },
  {
    id: 'dau-la',
    name: 'Đấu La Đại Lục',
    category: 'hh3d',
    icon: '',
    tagline: 'Đường Tam thức tỉnh Song Sinh Vũ Hồn, phục hưng Đường Môn vang danh thiên hạ.',
    color: '#3b82f6',
    tiers: [
      { name: 'Hồn Sĩ (Cấp 1-10)', minExp: 0, maxExp: 200, badgeColor: '#94a3b8', glowColor: 'rgba(148, 163, 184, 0.4)', description: 'Thức tỉnh Võ Hồn sơ khởi.' },
      { name: 'Hồn Sư (1 Hồn Hoàn)', minExp: 200, maxExp: 600, badgeColor: '#38bdf8', glowColor: 'rgba(56, 189, 248, 0.4)', description: 'Hấp thụ hồn hoàn trăm năm đầu tiên.' },
      { name: 'Đại Hồn Sư (2 Hồn Hoàn)', minExp: 600, maxExp: 1500, badgeColor: '#10b981', glowColor: 'rgba(16, 185, 129, 0.4)', description: 'Tập hợp Sử Lai Khắc Thất Quái.' },
      { name: 'Hồn Tôn (3 Hồn Hoàn)', minExp: 1500, maxExp: 3500, badgeColor: '#8b5cf6', glowColor: 'rgba(139, 92, 246, 0.5)', description: 'Hồn hoàn nghìn năm màu tím lấp lánh.' },
      { name: 'Hồn Tông / Hồn Vương', minExp: 3500, maxExp: 8000, badgeColor: '#f59e0b', glowColor: 'rgba(245, 158, 11, 0.5)', description: 'Lĩnh ngộ Vạn Niên Hồn Hoàn màu đen uy áp.' },
      { name: 'Hồn Đế / Hồn Thánh', minExp: 8000, maxExp: 18000, badgeColor: '#f97316', glowColor: 'rgba(249, 115, 22, 0.6)', description: 'Khai mở Võ Hồn Chân Thân cuồng bạo.' },
      { name: 'Hồn Đấu La (8 Hoàn)', minExp: 18000, maxExp: 35000, badgeColor: '#ef4444', glowColor: 'rgba(239, 68, 68, 0.7)', description: 'Một bước chân vào hàng ngũ tông sư thế giới.' },
      { name: 'Phong Hào Đấu La (95+)', minExp: 35000, maxExp: 65000, badgeColor: '#d946ef', glowColor: 'rgba(217, 70, 239, 0.8)', description: 'Hồn Hoàn 10 vạn năm màu đỏ huyết rực cháy.' },
      { name: 'Hải Thần / Tu La Thần', minExp: 65000, maxExp: Infinity, badgeColor: '#ffd700', glowColor: 'rgba(255, 215, 0, 0.9)', description: 'Thần Cách Viên Mãn, Chúa Tể Thần Giới Đấu La!' },
    ],
  },
  {
    id: 'muc-than-ky',
    name: 'Mục Thần Ký (Tần Mục)',
    category: 'hh3d',
    icon: '',
    tagline: 'Tần Mục chăn thả thần ma, đập vỡ thiên quy, tái tạo trật tự thiên hạ!',
    color: '#eab308',
    tiers: [
      { name: 'Linh Thai Cảnh', minExp: 0, maxExp: 200, badgeColor: '#94a3b8', glowColor: 'rgba(148, 163, 184, 0.4)', description: 'Khai mở Linh Thai thần tàng, tu luyện Bá Thể Tam Đan Công.' },
      { name: 'Ngũ Diệu Cảnh', minExp: 200, maxExp: 600, badgeColor: '#38bdf8', glowColor: 'rgba(56, 189, 248, 0.4)', description: 'Nắm giữ sức mạnh Kim Mộc Thủy Hỏa Thổ ngũ tinh.' },
      { name: 'Lục Hợp Cảnh', minExp: 600, maxExp: 1500, badgeColor: '#10b981', glowColor: 'rgba(16, 185, 129, 0.4)', description: 'Lục Hợp quy nhất, hồn phách dung hòa thể phách.' },
      { name: 'Thất Tinh Cảnh', minExp: 1500, maxExp: 3500, badgeColor: '#8b5cf6', glowColor: 'rgba(139, 92, 246, 0.5)', description: 'Khai mở Thất Tinh thần tàng, ngự kiếm phi hành vạn dặm.' },
      { name: 'Thiên Nhân Cảnh', minExp: 3500, maxExp: 8000, badgeColor: '#f59e0b', glowColor: 'rgba(245, 158, 11, 0.5)', description: 'Thiên nhân hợp nhất, chưởng quản đại đạo sơn hà.' },
      { name: 'Sinh Tử Cảnh', minExp: 8000, maxExp: 18000, badgeColor: '#f97316', glowColor: 'rgba(249, 115, 22, 0.6)', description: 'Vượt qua lằn ranh sinh tử U Đô của Thổ Bá.' },
      { name: 'Thần Kiều Cảnh', minExp: 18000, maxExp: 35000, badgeColor: '#ef4444', glowColor: 'rgba(239, 68, 68, 0.7)', description: 'Nối lại Thần Kiều đã gãy, một bước đăng thiên.' },
      { name: 'Thiên Cung Cảnh', minExp: 35000, maxExp: 65000, badgeColor: '#d946ef', glowColor: 'rgba(217, 70, 239, 0.8)', description: 'Lập nên Nam Thiên Môn, Lăng Tiêu Bảo Điện xưng thần.' },
      { name: 'Mục Thần Bá Thể (Đại Thiên Tôn)', minExp: 65000, maxExp: Infinity, badgeColor: '#ffd700', glowColor: 'rgba(255, 215, 0, 0.9)', description: 'Bá Thể vô địch chăn dắt chư thần vạn giới!' },
    ],
  },
  {
    id: 'than-an-vuong-toa',
    name: 'Thần Ấn Vương Tọa (Long Hạo Thần)',
    category: 'hh3d',
    icon: '',
    tagline: 'Quang Minh Chi Tử thức tỉnh, dẫn dắt Lục Đại Thánh Điện chống lại Ma Tộc.',
    color: '#06b6d4',
    tiers: [
      { name: 'Kỵ Sĩ Thị Tòng', minExp: 0, maxExp: 200, badgeColor: '#94a3b8', glowColor: 'rgba(148, 163, 184, 0.4)', description: 'Luyện tập kiếm kỹ cơ bản tại Áo Đinh Trấn.' },
      { name: 'Chuẩn Kỵ Sĩ', minExp: 200, maxExp: 600, badgeColor: '#38bdf8', glowColor: 'rgba(56, 189, 248, 0.4)', description: 'Linh lực đạt 100 điểm, vượt qua khảo hạch sơ cấp.' },
      { name: 'Kỵ Sĩ', minExp: 600, maxExp: 1500, badgeColor: '#10b981', glowColor: 'rgba(16, 185, 129, 0.4)', description: 'Khế ước cùng ma thú Hạo Nguyệt thần bí.' },
      { name: 'Đại Kỵ Sĩ', minExp: 1500, maxExp: 3500, badgeColor: '#8b5cf6', glowColor: 'rgba(139, 92, 246, 0.5)', description: 'Linh lực đạt 500 điểm, gia nhập đoàn săn ma trẻ.' },
      { name: 'Đại Địa Kỵ Sĩ', minExp: 3500, maxExp: 8000, badgeColor: '#f59e0b', glowColor: 'rgba(245, 158, 11, 0.5)', description: 'Kỵ sĩ ngũ giai, dẫn dắt săn ma đoàn xông pha chiến trường.' },
      { name: 'Huy Diệu Kỵ Sĩ', minExp: 8000, maxExp: 18000, badgeColor: '#f97316', glowColor: 'rgba(249, 115, 22, 0.6)', description: 'Linh dịch hóa dịch thể, hào quang thánh khiết rực rỡ.' },
      { name: 'Thánh Điện Kỵ Sĩ', minExp: 18000, maxExp: 35000, badgeColor: '#ef4444', glowColor: 'rgba(239, 68, 68, 0.7)', description: 'Lực lượng nòng cốt bảo vệ Thánh Điện Liên Minh.' },
      { name: 'Thần Ấn Kỵ Sĩ', minExp: 35000, maxExp: 65000, badgeColor: '#d946ef', glowColor: 'rgba(217, 70, 239, 0.8)', description: 'Được Thần Ấn Vương Tọa công nhận, uy chấn Ma Thần Hoàng.' },
      { name: 'Quang Minh Thần Cách (Vĩnh Hằng Vương Tọa)', minExp: 65000, maxExp: Infinity, badgeColor: '#ffd700', glowColor: 'rgba(255, 215, 0, 0.9)', description: 'Chúa Tể Quang Minh Vĩnh Hằng và Sáng Tạo chi Thần!' },
    ],
  },

  // ==================== ANIME NHẬT BẢN ====================
  {
    id: 'solo-leveling',
    name: 'Solo Leveling (Hệ Thợ Săn)',
    category: 'anime',
    icon: '',
    tagline: 'Từ thợ săn yếu nhất nhân loại trở thành Quân Vương Bóng Tối bất khả chiến bại.',
    color: '#8b5cf6',
    tiers: [
      { name: 'Thợ Săn Hạng E', minExp: 0, maxExp: 200, badgeColor: '#94a3b8', glowColor: 'rgba(148, 163, 184, 0.4)', description: 'Thợ săn yếu nhất, dọn dẹp hầm ngục sơ cấp.' },
      { name: 'Thợ Săn Hạng D', minExp: 200, maxExp: 600, badgeColor: '#38bdf8', glowColor: 'rgba(56, 189, 248, 0.4)', description: 'Chiến đấu quái vật hầm ngục hạng D an toàn.' },
      { name: 'Thợ Săn Hạng C', minExp: 600, maxExp: 1500, badgeColor: '#10b981', glowColor: 'rgba(16, 185, 129, 0.4)', description: 'Trụ cột các nhóm đột kích phó bản hạng trung.' },
      { name: 'Thợ Săn Hạng B', minExp: 1500, maxExp: 3500, badgeColor: '#8b5cf6', glowColor: 'rgba(139, 92, 246, 0.5)', description: 'Được các bang hội lớn săn đón nồng nhiệt.' },
      { name: 'Thợ Săn Hạng A', minExp: 3500, maxExp: 8000, badgeColor: '#f59e0b', glowColor: 'rgba(245, 158, 11, 0.6)', description: 'Đội trưởng đột kích phó bản quái vật cấp cao.' },
      { name: 'Thợ Săn Hạng S', minExp: 8000, maxExp: 20000, badgeColor: '#ef4444', glowColor: 'rgba(239, 68, 68, 0.7)', description: 'Sức mạnh ngang ngửa một đạo quân quân sự.' },
      { name: 'Thợ Săn Cấp Quốc Gia', minExp: 20000, maxExp: 45000, badgeColor: '#d946ef', glowColor: 'rgba(217, 70, 239, 0.8)', description: 'Được thế giới công nhận, người mượn sức mạnh quân vương.' },
      { name: 'Quân Vương Bóng Tối (Arise)', minExp: 45000, maxExp: Infinity, badgeColor: '#ffd700', glowColor: 'rgba(255, 215, 0, 0.9)', description: 'Trỗi dậy! Quân đoàn bóng tối hàng triệu linh hồn bất diệt!' },
    ],
  },
  {
    id: 'naruto',
    name: 'Naruto (Hệ Nhẫn Giả)',
    category: 'anime',
    icon: '',
    tagline: 'Ta sẽ trở thành Hokage! Đó chính là nhẫn đạo của ta!',
    color: '#f97316',
    tiers: [
      { name: 'Học Viện Nhẫn Giả', minExp: 0, maxExp: 200, badgeColor: '#94a3b8', glowColor: 'rgba(148, 163, 184, 0.4)', description: 'Tập luyện nhẫn thuật phân thân cơ bản.' },
      { name: 'Hạ Nhẫn (Genin)', minExp: 200, maxExp: 600, badgeColor: '#38bdf8', glowColor: 'rgba(56, 189, 248, 0.4)', description: 'Đeo băng trán Làng Lá, làm nhiệm vụ cấp D-C.' },
      { name: 'Trung Nhẫn (Chunin)', minExp: 600, maxExp: 1500, badgeColor: '#10b981', glowColor: 'rgba(16, 185, 129, 0.4)', description: 'Đỗ kỳ thi Chunin, chỉ huy tiểu đội tác chiến.' },
      { name: 'Thượng Nhẫn (Jonin)', minExp: 1500, maxExp: 4000, badgeColor: '#8b5cf6', glowColor: 'rgba(139, 92, 246, 0.5)', description: 'Thông thạo nhiều thuộc tính Chakra, thực hiện nhiệm vụ cấp S.' },
      { name: 'Ám Bộ ANBU', minExp: 4000, maxExp: 10000, badgeColor: '#f59e0b', glowColor: 'rgba(245, 158, 11, 0.6)', description: 'Lực lượng tinh nhuệ bí mật bảo vệ làng.' },
      { name: 'Sannin Huyền Thoại', minExp: 10000, maxExp: 25000, badgeColor: '#ef4444', glowColor: 'rgba(239, 68, 68, 0.7)', description: 'Tiên nhân cảnh giới, danh xưng chấn động Ngũ Đại Quốc.' },
      { name: 'Hokage (Kage Đệ Thất)', minExp: 25000, maxExp: 55000, badgeColor: '#d946ef', glowColor: 'rgba(217, 70, 239, 0.8)', description: 'Lãnh tụ tối cao bảo vệ toàn bộ dân làng.' },
      { name: 'Lục Đạo Tiên Nhân', minExp: 55000, maxExp: Infinity, badgeColor: '#ffd700', glowColor: 'rgba(255, 215, 0, 0.9)', description: 'Chủ nhân Âm Dương Ngũ Hành, đỉnh cao nhẫn thuật thế giới!' },
    ],
  },
  {
    id: 'one-piece',
    name: 'One Piece (Hệ Hải Tặc)',
    category: 'anime',
    icon: '',
    tagline: 'Ta là Monkey D. Luffy, người sẽ trở thành Vua Hải Tặc!',
    color: '#ef4444',
    tiers: [
      { name: 'Tân Binh Biển Đông', minExp: 0, maxExp: 200, badgeColor: '#94a3b8', glowColor: 'rgba(148, 163, 184, 0.4)', description: 'Tiền thưởng dưới 10.000.000 Berries.' },
      { name: 'Siêu Tân Tinh (Supernova)', minExp: 200, maxExp: 800, badgeColor: '#38bdf8', glowColor: 'rgba(56, 189, 248, 0.4)', description: 'Tiền thưởng vượt 100 Triệu Berries tại Sabaody.' },
      { name: 'Thợ Săn Hải Tặc Tân Thế Giới', minExp: 800, maxExp: 2000, badgeColor: '#10b981', glowColor: 'rgba(16, 185, 129, 0.4)', description: 'Vượt qua Grand Line, tiến vào Tân Thế Giới.' },
      { name: 'Thất Vũ Hải Hoàng Gia', minExp: 2000, maxExp: 6000, badgeColor: '#8b5cf6', glowColor: 'rgba(139, 92, 246, 0.5)', description: 'Hải tặc được Chính Phủ Thế Giới công nhận.' },
      { name: 'Chỉ Huy Tứ Hoàng (Tam Tai / Ngọt)', minExp: 6000, maxExp: 15000, badgeColor: '#f59e0b', glowColor: 'rgba(245, 158, 11, 0.6)', description: 'Tiền thưởng trên 1 Tỷ Berries, thông thạo Haki cao cấp.' },
      { name: 'Tứ Hoàng Biển Cả (Yonko)', minExp: 15000, maxExp: 35000, badgeColor: '#ef4444', glowColor: 'rgba(239, 68, 68, 0.7)', description: 'Chúa tể một phương xưng bá Tân Thế Giới.' },
      { name: 'Thần Mặt Trời Nika (Gear 5)', minExp: 35000, maxExp: 65000, badgeColor: '#d946ef', glowColor: 'rgba(217, 70, 239, 0.8)', description: 'Thức tỉnh Trái Ác Quỷ Thần Thoại Nika cười vang.' },
      { name: 'Vua Hải Tặc (Pirate King)', minExp: 65000, maxExp: Infinity, badgeColor: '#ffd700', glowColor: 'rgba(255, 215, 0, 0.9)', description: 'Tìm ra kho báu One Piece tại Laugh Tale, tự do tuyệt đối!' },
    ],
  },
  {
    id: 'jujutsu-kaisen',
    name: 'Jujutsu Kaisen (Chú Thuật Sư)',
    category: 'anime',
    icon: '',
    tagline: 'Vực Lại Vô Lượng - Ngươi mạnh đấy, nhưng ta là kẻ mạnh nhất!',
    color: '#3b82f6',
    tiers: [
      { name: 'Chú Thuật Sư Cấp 4', minExp: 0, maxExp: 200, badgeColor: '#94a3b8', glowColor: 'rgba(148, 163, 184, 0.4)', description: 'Học sinh mới làm quen điều khiển Chú Lực.' },
      { name: 'Chú Thuật Sư Cấp 3', minExp: 200, maxExp: 700, badgeColor: '#38bdf8', glowColor: 'rgba(56, 189, 248, 0.4)', description: 'Thanh tẩy chú linh cấp thấp trong thành phố.' },
      { name: 'Chú Thuật Sư Bán Cấp 2', minExp: 700, maxExp: 1800, badgeColor: '#10b981', glowColor: 'rgba(16, 185, 129, 0.4)', description: 'Thao túng thuật thức cá nhân vững vàng.' },
      { name: 'Chú Thuật Sư Cấp 2', minExp: 1800, maxExp: 4500, badgeColor: '#8b5cf6', glowColor: 'rgba(139, 92, 246, 0.5)', description: 'Có thể đánh đơn độc tiêu diệt chú linh nguy hiểm.' },
      { name: 'Chú Thuật Sư Cấp 1', minExp: 4500, maxExp: 12000, badgeColor: '#f59e0b', glowColor: 'rgba(245, 158, 11, 0.6)', description: 'Trụ cột trường Chú Thuật Tokyo và Kyoto.' },
      { name: 'Bành Trướng Lãnh Địa', minExp: 12000, maxExp: 28000, badgeColor: '#ef4444', glowColor: 'rgba(239, 68, 68, 0.7)', description: 'Triển khai Lãnh Địa Tuyệt Đối tất trúng.' },
      { name: 'Chú Thuật Sư Đặc Cấp', minExp: 28000, maxExp: 60000, badgeColor: '#d946ef', glowColor: 'rgba(217, 70, 239, 0.8)', description: 'Sức mạnh hủy diệt cả một quốc gia (như Gojo, Sukuna).' },
      { name: 'Thiên Thượng Thiên Hạ Duy Ngã Độc Tôn', minExp: 60000, maxExp: Infinity, badgeColor: '#ffd700', glowColor: 'rgba(255, 215, 0, 0.9)', description: 'Kẻ mạnh nhất của nhân loại và chú thuật giới!' },
    ],
  },
  {
    id: 'kimetsu',
    name: 'Kimetsu no Yaiba (Sát Quỷ Đội)',
    category: 'anime',
    icon: '',
    tagline: 'Hơi Thở Mặt Trời - Chặt đứt mọi bóng tối của bầy quỷ dữ!',
    color: '#06b6d4',
    tiers: [
      { name: 'Tân Binh Quý / Nhâm', minExp: 0, maxExp: 200, badgeColor: '#94a3b8', glowColor: 'rgba(148, 163, 184, 0.4)', description: 'Vượt qua kỳ sát hạch trên núi hoa tử đằng.' },
      { name: 'Kiếm Sĩ Tân / Canh', minExp: 200, maxExp: 700, badgeColor: '#38bdf8', glowColor: 'rgba(56, 189, 248, 0.4)', description: 'Sở hữu Nhật Luân Đao biến đổi màu sắc.' },
      { name: 'Kiếm Sĩ Kỷ / Mậu', minExp: 700, maxExp: 1800, badgeColor: '#10b981', glowColor: 'rgba(16, 185, 129, 0.4)', description: 'Luyện thành thạo Hơi Thở Tập Trung Toàn Phần.' },
      { name: 'Kiếm Sĩ Đinh / Bính / Ất', minExp: 1800, maxExp: 5000, badgeColor: '#8b5cf6', glowColor: 'rgba(139, 92, 246, 0.5)', description: 'Chiến đấu kiên cường bảo vệ sinh mạng người dân.' },
      { name: 'Kiếm Sĩ Giáp (Kinoe)', minExp: 5000, maxExp: 12000, badgeColor: '#f59e0b', glowColor: 'rgba(245, 158, 11, 0.6)', description: 'Cấp bậc cao nhất trước ngưỡng cửa Trụ Cột.' },
      { name: 'Thức Tỉnh Dấu Ấn Sát Quỷ', minExp: 12000, maxExp: 26000, badgeColor: '#ef4444', glowColor: 'rgba(239, 68, 68, 0.7)', description: 'Vượt qua cực hạn, dấu ấn ngọn lửa hiện trên trán.' },
      { name: 'Trụ Cột (Hashira)', minExp: 26000, maxExp: 55000, badgeColor: '#d946ef', glowColor: 'rgba(217, 70, 239, 0.8)', description: '9 kiếm sĩ mạnh nhất chấn giữ Sát Quỷ Đội.' },
      { name: 'Kiếm Sĩ Khởi Nguyên (Yoriichi)', minExp: 55000, maxExp: Infinity, badgeColor: '#ffd700', glowColor: 'rgba(255, 215, 0, 0.9)', description: 'Người sáng tạo Hơi Thở Của Mặt Trời khiến Muzan run sợ!' },
    ],
  },
];

export function getCultivationSystem(systemId: string): CultivationSystem {
  return CULTIVATION_SYSTEMS.find((s) => s.id === systemId) || CULTIVATION_SYSTEMS[0];
}

export function getAvatarFrame(frameId: string): AvatarFrame {
  return AVATAR_FRAMES.find((f) => f.id === frameId) || AVATAR_FRAMES[0];
}

export type PresetAvatar = {
  id: string;
  name: string;
  source: string;
  category: 'hh3d' | 'anime';
  url: string;
};

export const PRESET_AVATARS: PresetAvatar[] = [
  {
    id: 'tieu-viem',
    name: 'Tiêu Viêm',
    source: 'Đấu Phá Thương Khung',
    category: 'hh3d',
    url: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=300&auto=format&fit=crop&q=80',
  },
  {
    id: 'vuong-lam',
    name: 'Vương Lâm',
    source: 'Tiên Nghịch',
    category: 'hh3d',
    url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=300&auto=format&fit=crop&q=80',
  },
  {
    id: 'bach-tieu-thuan',
    name: 'Bạch Tiểu Thuần',
    source: 'Nhất Niệm Vĩnh Hằng',
    category: 'hh3d',
    url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=300&auto=format&fit=crop&q=80',
  },
  {
    id: 'thach-hao',
    name: 'Thạch Hạo (Hoang)',
    source: 'Thế Giới Hoàn Mỹ',
    category: 'hh3d',
    url: 'https://images.unsplash.com/photo-1514539079130-25950c84af65?w=300&auto=format&fit=crop&q=80',
  },
  {
    id: 'la-phong',
    name: 'La Phong',
    source: 'Thôn Phệ Tinh Không',
    category: 'hh3d',
    url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80',
  },
  {
    id: 'duoc-lao',
    name: 'Dược Trần',
    source: 'Đấu Phá Thương Khung',
    category: 'hh3d',
    url: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=300&auto=format&fit=crop&q=80',
  },
  {
    id: 'sung-jin-woo',
    name: 'Sung Jin-Woo',
    source: 'Solo Leveling',
    category: 'anime',
    url: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?w=300&auto=format&fit=crop&q=80',
  },
  {
    id: 'gojo-satoru',
    name: 'Gojo Satoru',
    source: 'Jujutsu Kaisen',
    category: 'anime',
    url: 'https://images.unsplash.com/photo-1563089145-599997674d42?w=300&auto=format&fit=crop&q=80',
  },
  {
    id: 'frieren',
    name: 'Frieren Pháp Sư',
    source: 'Frieren',
    category: 'anime',
    url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop&q=80',
  },
  {
    id: 'tanjiro',
    name: 'Tanjiro Kamado',
    source: 'Kimetsu no Yaiba',
    category: 'anime',
    url: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=300&auto=format&fit=crop&q=80',
  },
  {
    id: 'saitama',
    name: 'Saitama',
    source: 'One Punch Man',
    category: 'anime',
    url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=300&auto=format&fit=crop&q=80',
  },
  {
    id: 'denji',
    name: 'Denji (Chainsaw)',
    source: 'Chainsaw Man',
    category: 'anime',
    url: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=300&auto=format&fit=crop&q=80',
  },
];

export function getUserRankInfo(exp: number, systemId: string) {
  const system = getCultivationSystem(systemId);
  const tiers = system.tiers;

  let currentTier = tiers[0];
  let nextTier = tiers[1] || null;
  let tierIndex = 0;

  for (let i = 0; i < tiers.length; i++) {
    if (exp >= tiers[i].minExp) {
      currentTier = tiers[i];
      tierIndex = i;
      nextTier = tiers[i + 1] || null;
    }
  }

  let progressPercent = 100;
  let expToNext = 0;

  if (nextTier && currentTier.maxExp !== Infinity) {
    const range = currentTier.maxExp - currentTier.minExp;
    const currentInRange = exp - currentTier.minExp;
    progressPercent = Math.min(100, Math.max(0, Math.round((currentInRange / range) * 100)));
    expToNext = currentTier.maxExp - exp;
  }

  return {
    system,
    currentTier,
    nextTier,
    tierIndex,
    progressPercent,
    expToNext,
    isMaxTier: !nextTier,
  };
}

export function isUserEligibleForFrame(userProfile: any, frame: AvatarFrame): boolean {
  if (!frame || frame.id === 'none') return true;

  // Khung #15: Thái Sơ Sáng Thế (Độc quyền nick bactrv.52@gmail - không cần EXP)
  if (frame.id === 'frame-16' || frame.name?.includes('Thái Sơ Sáng Thế')) {
    const email = (userProfile?.email || '').toLowerCase().trim();
    const username = (userProfile?.username || '').toLowerCase().trim();
    const nickname = (userProfile?.nickname || '').toLowerCase().trim();

    return (
      email === 'bactrv.52@gmail.com' ||
      email === 'bactrv.52@gmail' ||
      username === 'bactrv.52' ||
      username === 'bactrv.52@gmail.com' ||
      username === 'bactrv.52@gmail' ||
      nickname.toLowerCase() === 'bactrv.52' ||
      nickname.toLowerCase() === 'bactrv' ||
      nickname.toLowerCase().includes('bactrv')
    );
  }

  return (userProfile?.cultivationExp || 0) >= (frame.requiredExp || 0);
}

