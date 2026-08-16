import { CultivationSystem, AvatarFrame } from '@/types/cultivation';

export const AVATAR_FRAMES: AvatarFrame[] = [
  {
    id: 'none',
    name: 'Không dùng khung',
    requiredExp: 0,
    borderColor: '#475569',
    glowColor: 'transparent',
    description: 'Ảnh đại diện nguyên bản, không sử dụng khung viền trang trí.',
    category: 'default',
    iconNumber: 0,
    svgArt: '',
  },
  {
    id: 'frame-1',
    name: 'Tinh Thần Vương Miện',
    requiredExp: 200,
    borderColor: '#c084fc',
    glowColor: 'rgba(192, 132, 252, 0.65)',
    description: 'Vương miện tím ngân hà kết hợp đôi cánh thiên sứ và ngôi sao lấp lánh.',
    category: 'rare',
    iconNumber: 1,
    svgArt: `
      <svg viewBox="0 0 120 120" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="g1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#ec4899"/>
            <stop offset="50%" stop-color="#a855f7"/>
            <stop offset="100%" stop-color="#6366f1"/>
          </linearGradient>
          <filter id="f1" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2" result="blur"/>
            <feComposite in="SourceGraphic" in2="blur" operator="over"/>
          </filter>
        </defs>
        <!-- Main Circular Ring with gradient -->
        <circle cx="60" cy="60" r="46" stroke="url(#g1)" stroke-width="4.5" filter="url(#f1)"/>
        <circle cx="60" cy="60" r="49" stroke="#f472b6" stroke-width="1.5" stroke-dasharray="4 8" opacity="0.8"/>
        <!-- Top Crown & Stars -->
        <path d="M60 8 L65 20 L76 14 L70 24 L82 28 L60 22 L38 28 L50 24 L44 14 L55 20 Z" fill="#e879f9" stroke="#fff" stroke-width="1.2"/>
        <circle cx="60" cy="9" r="3.5" fill="#ffd700" stroke="#fff" stroke-width="1"/>
        <polygon points="60,2 62,6 66,6 63,9 64,13 60,10 56,13 57,9 54,6 58,6" fill="#fff"/>
        <!-- Side Wing Accents -->
        <path d="M12 52 C18 45 24 55 20 66 C14 62 10 58 12 52 Z" fill="#c084fc" opacity="0.9"/>
        <path d="M108 52 C102 45 96 55 100 66 C106 62 110 58 108 52 Z" fill="#c084fc" opacity="0.9"/>
        <!-- Bottom Nameplate / Ribbon -->
        <rect x="42" y="98" width="36" height="15" rx="7.5" fill="url(#g1)" stroke="#ffffff" stroke-width="1.5"/>
        <circle cx="60" cy="105.5" r="3" fill="#ffffff"/>
        <!-- Floating Sparkles -->
        <circle cx="28" cy="28" r="2.5" fill="#f472b6"/>
        <circle cx="92" cy="28" r="2.5" fill="#38bdf8"/>
        <circle cx="24" cy="85" r="2" fill="#c084fc"/>
        <circle cx="96" cy="85" r="2" fill="#e879f9"/>
      </svg>
    `,
  },
  {
    id: 'frame-2',
    name: 'Lục Giác Ma Pháp Sách',
    requiredExp: 500,
    borderColor: '#38bdf8',
    glowColor: 'rgba(56, 189, 248, 0.7)',
    description: 'Vòng ma pháp 6 cánh kết hợp sách cổ ngữ huyền bí phát sáng.',
    category: 'rare',
    iconNumber: 2,
    svgArt: `
      <svg viewBox="0 0 120 120" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="g2" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#38bdf8"/>
            <stop offset="50%" stop-color="#ec4899"/>
            <stop offset="100%" stop-color="#eab308"/>
          </linearGradient>
        </defs>
        <!-- Hexagon Star Rune -->
        <polygon points="60,12 101,36 101,84 60,108 19,84 19,36" stroke="url(#g2)" stroke-width="2.5" stroke-dasharray="6 4" opacity="0.85"/>
        <polygon points="60,108 101,84 101,36 60,12 19,36 19,84" stroke="#f472b6" stroke-width="1.5" opacity="0.6"/>
        <!-- Circular Rings -->
        <circle cx="60" cy="60" r="46" stroke="url(#g2)" stroke-width="3.5"/>
        <circle cx="60" cy="60" r="42" stroke="#38bdf8" stroke-width="1" opacity="0.7"/>
        <!-- Top Magic Gem -->
        <polygon points="60,6 65,14 60,22 55,14" fill="#38bdf8" stroke="#fff" stroke-width="1"/>
        <circle cx="60" cy="14" r="2.5" fill="#fff"/>
        <!-- Corner Magic Runes -->
        <circle cx="95" cy="40" r="4" fill="#ec4899" stroke="#fff" stroke-width="1"/>
        <circle cx="25" cy="40" r="4" fill="#ec4899" stroke="#fff" stroke-width="1"/>
        <circle cx="95" cy="80" r="3.5" fill="#38bdf8" stroke="#fff" stroke-width="1"/>
        <circle cx="25" cy="80" r="3.5" fill="#38bdf8" stroke="#fff" stroke-width="1"/>
        <!-- Bottom Magic Book -->
        <path d="M42 96 C48 94 56 94 60 98 C64 94 72 94 78 96 L78 112 C72 109 64 109 60 112 C56 109 48 109 42 112 Z" fill="#c084fc" stroke="#fff" stroke-width="1.5"/>
        <line x1="60" y1="98" x2="60" y2="112" stroke="#ffd700" stroke-width="1.5"/>
      </svg>
    `,
  },
  {
    id: 'frame-3',
    name: 'Phong Linh Thần Thú',
    requiredExp: 1000,
    borderColor: '#34d399',
    glowColor: 'rgba(52, 211, 153, 0.7)',
    description: 'Cú thần phong lôi và xoáy ngọc bích thiên nhiên tươi mát.',
    category: 'epic',
    iconNumber: 3,
    svgArt: `
      <svg viewBox="0 0 120 120" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="g3" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#38bdf8"/>
            <stop offset="50%" stop-color="#34d399"/>
            <stop offset="100%" stop-color="#fbbf24"/>
          </linearGradient>
        </defs>
        <!-- Nature Swirls -->
        <circle cx="60" cy="60" r="46" stroke="url(#g3)" stroke-width="4.5"/>
        <path d="M30 20 C45 10 75 12 90 24" stroke="#38bdf8" stroke-width="4" stroke-linecap="round"/>
        <!-- Top Right Spirit Bird/Owl -->
        <circle cx="92" cy="24" r="10" fill="#1e293b" stroke="#38bdf8" stroke-width="1.5"/>
        <circle cx="89" cy="22" r="2.5" fill="#38bdf8"/>
        <circle cx="95" cy="22" r="2.5" fill="#38bdf8"/>
        <polygon points="92,25 90,28 94,28" fill="#fbbf24"/>
        <!-- Bottom Left Leaves & Fruit -->
        <path d="M14 85 C10 65 30 75 35 95 C20 100 15 95 14 85 Z" fill="#22c55e" opacity="0.9"/>
        <circle cx="34" cy="98" r="7" fill="#f97316" stroke="#fbbf24" stroke-width="1.5"/>
        <circle cx="46" cy="103" r="6" fill="#f59e0b" stroke="#fbbf24" stroke-width="1.5"/>
        <circle cx="22" cy="92" r="5" fill="#10b981"/>
      </svg>
    `,
  },
  {
    id: 'frame-4',
    name: 'Bát Hoang Hỏa Long',
    requiredExp: 2000,
    borderColor: '#f97316',
    glowColor: 'rgba(249, 115, 22, 0.85)',
    description: 'Thần long xích hỏa cuộn trào bùng cháy uy áp vô song.',
    category: 'legendary',
    iconNumber: 4,
    svgArt: `
      <svg viewBox="0 0 120 120" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="g4" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#ef4444"/>
            <stop offset="40%" stop-color="#f97316"/>
            <stop offset="80%" stop-color="#eab308"/>
            <stop offset="100%" stop-color="#ffffff"/>
          </linearGradient>
          <filter id="f4" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2.5" result="blur"/>
            <feComposite in="SourceGraphic" in2="blur" operator="over"/>
          </filter>
        </defs>
        <!-- Outer Fire Circle -->
        <circle cx="60" cy="60" r="47" stroke="url(#g4)" stroke-width="5.5" filter="url(#f4)"/>
        <!-- Dragon Body Coils & Flames -->
        <path d="M18 50 C12 35 25 18 45 14 C65 10 95 15 105 35 C115 55 105 85 90 98 C75 110 40 112 25 98 C12 85 24 65 18 50 Z" stroke="#ef4444" stroke-width="3" stroke-dasharray="8 6"/>
        <!-- Dragon Head at Top Right -->
        <path d="M86 16 C92 8 106 12 110 24 C104 32 94 28 86 16 Z" fill="#ef4444" stroke="#ffd700" stroke-width="1.5"/>
        <polygon points="98,14 108,12 104,18" fill="#ffd700"/>
        <polygon points="106,20 114,22 108,26" fill="#ffd700"/>
        <circle cx="98" cy="20" r="2.5" fill="#ffffff"/>
        <!-- Flame Wisps around Perimeter -->
        <path d="M12 60 C4 55 6 45 15 48 C8 40 16 32 24 38" stroke="#f97316" stroke-width="3" stroke-linecap="round"/>
        <path d="M108 60 C116 65 114 75 105 72 C112 80 104 88 96 82" stroke="#eab308" stroke-width="3" stroke-linecap="round"/>
        <path d="M60 110 C50 118 40 114 45 105 C35 108 30 100 38 95" stroke="#ef4444" stroke-width="3" stroke-linecap="round"/>
      </svg>
    `,
  },
  {
    id: 'frame-5',
    name: 'Thánh Quang Hoa Cỏ',
    requiredExp: 3500,
    borderColor: '#a3e635',
    glowColor: 'rgba(163, 230, 53, 0.75)',
    description: 'Vòng sáng xanh ngọc bích điểm hoa cỏ thần tiên và hộp quà hồng.',
    category: 'epic',
    iconNumber: 5,
    svgArt: `
      <svg viewBox="0 0 120 120" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="g5" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#4ade80"/>
            <stop offset="50%" stop-color="#a3e635"/>
            <stop offset="100%" stop-color="#fef08a"/>
          </linearGradient>
        </defs>
        <!-- Luminous Green Glow Aura -->
        <circle cx="60" cy="60" r="46" stroke="url(#g5)" stroke-width="4.5"/>
        <circle cx="60" cy="60" r="49" stroke="#bbf7d0" stroke-width="1.5" stroke-dasharray="3 5"/>
        <!-- Bottom Flower Cluster & Pink Gift Box -->
        <rect x="22" y="86" width="16" height="16" rx="3" fill="#f43f5e" stroke="#fff" stroke-width="1.5"/>
        <line x1="30" y1="86" x2="30" y2="102" stroke="#ffd700" stroke-width="2"/>
        <line x1="22" y1="94" x2="38" y2="94" stroke="#ffd700" stroke-width="2"/>
        <!-- Flowers -->
        <circle cx="46" cy="98" r="5" fill="#f472b6" stroke="#fff" stroke-width="1"/>
        <circle cx="58" cy="102" r="6" fill="#fbbf24" stroke="#fff" stroke-width="1"/>
        <circle cx="70" cy="98" r="5" fill="#38bdf8" stroke="#fff" stroke-width="1"/>
        <circle cx="82" cy="94" r="5.5" fill="#ec4899" stroke="#fff" stroke-width="1"/>
        <!-- Little Sparkles -->
        <circle cx="20" cy="35" r="3" fill="#fef08a"/>
        <circle cx="100" cy="40" r="3" fill="#4ade80"/>
      </svg>
    `,
  },
  {
    id: 'frame-6',
    name: 'Hoa Anh Đào Mộng Ảo',
    requiredExp: 5000,
    borderColor: '#f472b6',
    glowColor: 'rgba(244, 114, 182, 0.8)',
    description: 'Dải lụa hồng phấn, cánh hoa anh đào và tiểu tiên nữ mộng mị.',
    category: 'legendary',
    iconNumber: 6,
    svgArt: `
      <svg viewBox="0 0 120 120" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="g6" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#fda4af"/>
            <stop offset="50%" stop-color="#f472b6"/>
            <stop offset="100%" stop-color="#c084fc"/>
          </linearGradient>
        </defs>
        <!-- Soft Pink Sakura Ring -->
        <circle cx="60" cy="60" r="46" stroke="url(#g6)" stroke-width="4"/>
        <!-- Petals and Feathers flowing -->
        <path d="M16 85 C8 70 20 60 30 75 C35 85 24 95 16 85 Z" fill="#fda4af" opacity="0.9"/>
        <path d="M30 100 C20 105 35 118 45 108 Z" fill="#f472b6"/>
        <!-- Right Fairy Silhouette & Clouds -->
        <ellipse cx="100" cy="75" rx="12" ry="16" fill="#fbcfe8" opacity="0.85"/>
        <circle cx="98" cy="64" r="6" fill="#f472b6"/>
        <!-- Top Floating Star Charms -->
        <circle cx="45" cy="14" r="3" fill="#fff"/>
        <circle cx="60" cy="10" r="4" fill="#fb7185"/>
        <circle cx="75" cy="14" r="3" fill="#fff"/>
        <!-- Little Petals -->
        <circle cx="25" cy="30" r="2.5" fill="#fda4af"/>
        <circle cx="85" cy="25" r="3" fill="#fda4af"/>
      </svg>
    `,
  },
  {
    id: 'frame-7',
    name: 'Hải Thần Ba Đào',
    requiredExp: 7500,
    borderColor: '#06b6d4',
    glowColor: 'rgba(6, 182, 212, 0.8)',
    description: 'Sóng biển đại dương xanh biếc, tiên cá và dải ngân hà huyền ảo.',
    category: 'legendary',
    iconNumber: 7,
    svgArt: `
      <svg viewBox="0 0 120 120" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="g7" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#0284c7"/>
            <stop offset="50%" stop-color="#06b6d4"/>
            <stop offset="100%" stop-color="#67e8f9"/>
          </linearGradient>
        </defs>
        <!-- Ocean Waves Ring -->
        <circle cx="60" cy="60" r="46" stroke="url(#g7)" stroke-width="4.5"/>
        <circle cx="60" cy="60" r="50" stroke="#bae6fd" stroke-width="1.5" stroke-dasharray="5 7"/>
        <!-- Top Right Stars & Moon -->
        <polygon points="100,16 103,24 111,24 105,29 107,37 100,32 93,37 95,29 89,24 97,24" fill="#38bdf8" stroke="#fff" stroke-width="1"/>
        <!-- Bottom Water Swirls & Mermaid Tail -->
        <path d="M35 100 C50 115 80 110 95 95 C85 92 70 102 55 98 Z" fill="#0284c7" opacity="0.9"/>
        <path d="M85 85 C95 75 108 80 112 90 C100 95 90 92 85 85 Z" fill="#38bdf8"/>
        <!-- Bubbles -->
        <circle cx="20" cy="70" r="4" stroke="#67e8f9" stroke-width="1.5" fill="rgba(103,232,249,0.3)"/>
        <circle cx="26" cy="55" r="2.5" stroke="#67e8f9" stroke-width="1" fill="rgba(103,232,249,0.3)"/>
      </svg>
    `,
  },
  {
    id: 'frame-8',
    name: 'Sakura Dạ Điệp',
    requiredExp: 10000,
    borderColor: '#fb7185',
    glowColor: 'rgba(251, 113, 133, 0.8)',
    description: 'Vòng cành hoa anh đào rực nở cùng bướm đêm dạ quang huyền bí.',
    category: 'epic',
    iconNumber: 8,
    svgArt: `
      <svg viewBox="0 0 120 120" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="g8" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#475569"/>
            <stop offset="50%" stop-color="#fb7185"/>
            <stop offset="100%" stop-color="#fda4af"/>
          </linearGradient>
        </defs>
        <!-- Branch Ring -->
        <circle cx="60" cy="60" r="46" stroke="#573a2e" stroke-width="4"/>
        <!-- Sakura Flowers Around Perimeter -->
        <circle cx="28" cy="30" r="5.5" fill="#fda4af" stroke="#fff" stroke-width="1"/>
        <circle cx="48" cy="16" r="6" fill="#fb7185" stroke="#fff" stroke-width="1"/>
        <circle cx="72" cy="16" r="5" fill="#fda4af" stroke="#fff" stroke-width="1"/>
        <circle cx="92" cy="30" r="6.5" fill="#fb7185" stroke="#fff" stroke-width="1"/>
        <circle cx="106" cy="55" r="5.5" fill="#fda4af" stroke="#fff" stroke-width="1"/>
        <circle cx="100" cy="80" r="6" fill="#fb7185" stroke="#fff" stroke-width="1"/>
        <circle cx="78" cy="100" r="5.5" fill="#fda4af" stroke="#fff" stroke-width="1"/>
        <circle cx="45" cy="104" r="6" fill="#fb7185" stroke="#fff" stroke-width="1"/>
        <circle cx="22" cy="85" r="5" fill="#fda4af" stroke="#fff" stroke-width="1"/>
        <!-- Golden Butterfly at Top Left -->
        <path d="M18 28 C10 18 25 12 28 22 C32 12 45 18 36 28 Z" fill="#fbbf24" stroke="#fff" stroke-width="1"/>
      </svg>
    `,
  },
  {
    id: 'frame-9',
    name: 'Băng Tinh Tuyết Sương',
    requiredExp: 15000,
    borderColor: '#67e8f9',
    glowColor: 'rgba(103, 232, 249, 0.85)',
    description: 'Pha lê băng tuyết kim cương bắc cực sắc lạnh và lấp lánh.',
    category: 'legendary',
    iconNumber: 9,
    svgArt: `
      <svg viewBox="0 0 120 120" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="g9" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#e0f2fe"/>
            <stop offset="50%" stop-color="#38bdf8"/>
            <stop offset="100%" stop-color="#0284c7"/>
          </linearGradient>
        </defs>
        <!-- Ice Spikes Crown at Top -->
        <polygon points="60,2 66,20 60,16 54,20" fill="#bae6fd" stroke="#fff" stroke-width="1"/>
        <polygon points="46,6 52,22 46,18 40,22" fill="#7dd3fc" stroke="#fff" stroke-width="1"/>
        <polygon points="74,6 80,22 74,18 68,22" fill="#7dd3fc" stroke="#fff" stroke-width="1"/>
        <polygon points="34,14 40,26 34,23 28,26" fill="#38bdf8" stroke="#fff" stroke-width="1"/>
        <polygon points="86,14 92,26 86,23 80,26" fill="#38bdf8" stroke="#fff" stroke-width="1"/>
        <!-- Main Diamond Ring -->
        <circle cx="60" cy="60" r="46" stroke="url(#g9)" stroke-width="4.5"/>
        <!-- Bottom Ice Spikes & Crystals -->
        <polygon points="60,118 66,100 60,104 54,100" fill="#bae6fd" stroke="#fff" stroke-width="1"/>
        <polygon points="44,112 50,98 44,101 38,98" fill="#7dd3fc" stroke="#fff" stroke-width="1"/>
        <polygon points="76,112 82,98 76,101 70,98" fill="#7dd3fc" stroke="#fff" stroke-width="1"/>
        <!-- Frost Diamonds -->
        <polygon points="12,60 18,54 24,60 18,66" fill="#bae6fd" stroke="#fff" stroke-width="1"/>
        <polygon points="108,60 102,54 96,60 102,66" fill="#bae6fd" stroke="#fff" stroke-width="1"/>
      </svg>
    `,
  },
  {
    id: 'frame-10',
    name: 'Chí Tôn Thần Thánh',
    requiredExp: 20000,
    borderColor: '#e2e8f0',
    glowColor: 'rgba(226, 232, 240, 0.9)',
    description: 'Đôi cánh thiên sứ ngọc trai bạc hoàng gia cao quý thuần khiết.',
    category: 'legendary',
    iconNumber: 10,
    svgArt: `
      <svg viewBox="0 0 120 120" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="g10" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#ffffff"/>
            <stop offset="50%" stop-color="#cbd5e1"/>
            <stop offset="100%" stop-color="#94a3b8"/>
          </linearGradient>
        </defs>
        <!-- Angel Wing Ring -->
        <circle cx="60" cy="60" r="46" stroke="url(#g10)" stroke-width="4"/>
        <!-- Left Angel Wings -->
        <path d="M16 35 C6 48 8 72 20 85 C14 70 12 50 22 40 Z" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>
        <path d="M10 50 C2 60 5 75 14 82 Z" fill="#f1f5f9"/>
        <!-- Right Angel Wings -->
        <path d="M104 35 C114 48 112 72 100 85 C106 70 108 50 98 40 Z" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>
        <path d="M110 50 C118 60 115 75 106 82 Z" fill="#f1f5f9"/>
        <!-- Top Holy Tiara -->
        <path d="M45 18 C55 8 65 8 75 18 L60 10 Z" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>
        <circle cx="60" cy="18" r="3.5" fill="#f8fafc" stroke="#38bdf8" stroke-width="1"/>
        <!-- Bottom Wing Feathers -->
        <path d="M40 102 C50 112 70 112 80 102 C70 106 50 106 40 102 Z" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>
      </svg>
    `,
  },
  {
    id: 'frame-11',
    name: 'Phong Diệp Thu Phong',
    requiredExp: 25000,
    borderColor: '#ea580c',
    glowColor: 'rgba(234, 88, 12, 0.8)',
    description: 'Lá phong mùa thu đỏ vàng rực rỡ và lồng đèn truyền thống.',
    category: 'special',
    iconNumber: 11,
    svgArt: `
      <svg viewBox="0 0 120 120" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="60" cy="60" r="46" stroke="#c2410c" stroke-width="4"/>
        <circle cx="60" cy="60" r="49" stroke="#f59e0b" stroke-width="1.5" stroke-dasharray="4 6"/>
        <!-- Maple Leaves -->
        <path d="M18 78 C12 70 20 62 25 70 C28 62 38 68 32 76 C40 80 34 90 26 84 C22 92 14 86 18 78 Z" fill="#ea580c" stroke="#fed7aa" stroke-width="1"/>
        <circle cx="34" cy="88" r="4" fill="#f97316"/>
        <circle cx="42" cy="94" r="3.5" fill="#eab308"/>
      </svg>
    `,
  },
  {
    id: 'frame-12',
    name: 'Vòng Nguyệt Quế Noel',
    requiredExp: 30000,
    borderColor: '#22c55e',
    glowColor: 'rgba(34, 197, 94, 0.8)',
    description: 'Vòng lá thông giáng sinh, nơ đỏ chuông vàng rực rỡ lễ hội.',
    category: 'special',
    iconNumber: 12,
    svgArt: `
      <svg viewBox="0 0 120 120" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="60" cy="60" r="46" stroke="#15803d" stroke-width="5" stroke-dasharray="8 4"/>
        <!-- Top Pine & Bell -->
        <polygon points="60,8 65,16 55,16" fill="#ffd700"/>
        <circle cx="56" cy="18" r="4" fill="#ef4444"/>
        <circle cx="64" cy="18" r="4" fill="#ef4444"/>
        <!-- Bottom Bow & Santa Bell -->
        <path d="M50 96 C42 88 42 108 50 102 L60 98 L70 102 C78 108 78 88 70 96 Z" fill="#ef4444" stroke="#ffd700" stroke-width="1"/>
        <circle cx="60" cy="100" r="4.5" fill="#ffd700"/>
      </svg>
    `,
  },
  {
    id: 'frame-13',
    name: 'Người Tuyết Mùa Đông',
    requiredExp: 35000,
    borderColor: '#38bdf8',
    glowColor: 'rgba(56, 189, 248, 0.85)',
    description: 'Khung băng giá phủ tuyết trắng và người tuyết nhỏ đáng yêu.',
    category: 'special',
    iconNumber: 13,
    svgArt: `
      <svg viewBox="0 0 120 120" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="60" cy="60" r="46" stroke="#0284c7" stroke-width="4.5"/>
        <path d="M20 50 C24 35 45 16 60 16 C75 16 96 35 100 50" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/>
        <!-- Snowman at bottom left -->
        <circle cx="25" cy="85" r="8" fill="#ffffff" stroke="#38bdf8" stroke-width="1.5"/>
        <circle cx="25" cy="73" r="6" fill="#ffffff" stroke="#38bdf8" stroke-width="1.5"/>
        <rect x="21" y="65" width="8" height="3" fill="#ef4444"/>
        <rect x="23" y="60" width="4" height="5" fill="#ef4444"/>
        <!-- Snowflakes -->
        <circle cx="95" cy="80" r="5" fill="#ffffff"/>
      </svg>
    `,
  },
  {
    id: 'frame-14',
    name: 'Giáng Sinh Thánh Ca',
    requiredExp: 45000,
    borderColor: '#ef4444',
    glowColor: 'rgba(239, 68, 68, 0.9)',
    description: 'Vòng nguyệt quế noel sum vầy cùng ông già Noel phát quà.',
    category: 'special',
    iconNumber: 14,
    svgArt: `
      <svg viewBox="0 0 120 120" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="60" cy="60" r="46" stroke="#166534" stroke-width="6"/>
        <!-- Top Golden Bells -->
        <path d="M52 14 C48 10 56 6 60 10 L62 18 L48 18 Z" fill="#ffd700" stroke="#fff" stroke-width="1"/>
        <path d="M68 14 C72 10 64 6 60 10 L58 18 L72 18 Z" fill="#ffd700" stroke="#fff" stroke-width="1"/>
        <!-- Bottom Santa Claus Mini -->
        <circle cx="85" cy="90" r="9" fill="#ef4444"/>
        <circle cx="85" cy="87" r="5" fill="#fed7aa"/>
        <ellipse cx="85" cy="92" rx="6" ry="4" fill="#ffffff"/>
        <!-- Red Bow Bottom Left -->
        <rect x="25" y="85" width="10" height="10" fill="#ef4444" stroke="#ffd700" stroke-width="1"/>
      </svg>
    `,
  },
  {
    id: 'frame-15',
    name: 'Tuần Lộc Giáng Sinh',
    requiredExp: 60000,
    borderColor: '#f59e0b',
    glowColor: 'rgba(245, 158, 11, 0.95)',
    description: 'Cặp sừng tuần lộc noel đáng yêu, kẹo que kẹo gậy và tất quà rực rỡ.',
    category: 'legendary',
    iconNumber: 15,
    svgArt: `
      <svg viewBox="0 0 120 120" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">
        <!-- Candy Cane Ring Striped -->
        <circle cx="60" cy="60" r="46" stroke="#ef4444" stroke-width="5"/>
        <circle cx="60" cy="60" r="46" stroke="#ffffff" stroke-width="5" stroke-dasharray="8 8"/>
        <!-- Top Reindeer Antlers -->
        <path d="M35 24 C28 12 18 16 16 10 M22 14 C16 12 18 6 12 6" stroke="#b45309" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M85 24 C92 12 102 16 104 10 M98 14 C104 12 102 6 108 6" stroke="#b45309" stroke-width="2.5" stroke-linecap="round"/>
        <!-- Candy and Stocking at Bottom Left -->
        <rect x="18" y="78" width="8" height="14" rx="3" fill="#ef4444" stroke="#fff" stroke-width="1"/>
        <rect x="16" y="76" width="12" height="4" rx="2" fill="#ffffff"/>
        <!-- Little Snowman at Bottom Right -->
        <circle cx="95" cy="85" r="6.5" fill="#ffffff" stroke="#ef4444" stroke-width="1"/>
        <circle cx="95" cy="76" r="4.5" fill="#ffffff"/>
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
