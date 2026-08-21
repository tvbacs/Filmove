'use client';

import React from 'react';
import Link from 'next/link';
import { Play, Users, ChevronRight } from 'lucide-react';

export const QuickPromoCards: React.FC = () => {
  return (
    <section style={{ marginBottom: '36px' }}>
      <div className="quick-promo-grid">
        {/* Card 1: Anime Mùa Hè 2026 (wide) */}
        <Link
          href="/filter?category=anime"
          className="promo-card-item promo-card-wide"
        >
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            flex: 1,
            zIndex: 2,
            maxWidth: '62%',
            position: 'relative',
          }}>
            <h3 style={{
              fontSize: '15px',
              fontWeight: 900,
              color: '#fff',
              letterSpacing: '0.6px',
              textTransform: 'uppercase',
              margin: 0,
            }}>
              Anime Mùa Hè 2026
            </h3>
            <p style={{
              fontSize: '12px',
              color: 'rgba(255,255,255,0.6)',
              margin: 0,
              lineHeight: 1.5,
            }}>
              Những bộ anime hot nhất mùa hè này — cập nhật Vietsub mỗi tuần!
            </p>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              marginTop: '6px',
              padding: '7px 14px',
              borderRadius: 'var(--radius-sm)',
              color: 'white',
              fontSize: '12px',
              fontWeight: 800,
              width: 'fit-content',
              border: '1.5px solid rgba(255,255,255,0.15)',
            }}>
              <Play size={12} fill="#000" />
              Khám phá ngay
            </div>
          </div>

          {/* Decorative character-side visual */}
          <div
            className="promo-card-visual"
            style={{
              position: 'absolute',
              right: 0,
              top: 0,
              bottom: 0,
              width: '48%',
              background: `
                linear-gradient(90deg, var(--bg-secondary, #18191d) 0%, transparent 35%),
                linear-gradient(135deg, rgba(56, 189, 248, 0.25), rgba(245, 158, 11, 0.15)),
                radial-gradient(circle at 70% 40%, rgba(56, 189, 248, 0.35), transparent 60%)
              `,
              zIndex: 1,
              pointerEvents: 'none',
            }}
          />
          <div className="promo-card-bg-shape" style={{
            background: 'radial-gradient(circle at 100% 50%, rgba(56, 189, 248, 0.2), transparent 70%)',
          }} />
        </Link>

        {/* Card 2: Cộng Đồng Filmove */}
        <Link
          href="/community"
          className="promo-card-item promo-card-community"
        >
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            flex: 1,
            zIndex: 2,
            position: 'relative',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div className="promo-card-icon" style={{
                color: 'var(--accent-primary)',
              }}>
                <Users size={16} />
              </div>
              <h3 style={{
                fontSize: '13px',
                fontWeight: 800,
                color: '#fff',
                letterSpacing: '0.5px',
                textTransform: 'uppercase',
                margin: 0,
              }}>
                Cộng Đồng Filmove
              </h3>
            </div>
            <p style={{
              fontSize: '12px',
              color: 'var(--text-muted)',
              margin: 0,
              lineHeight: 1.45,
            }}>
              Thảo luận, tu luyện cảnh giới cùng cộng đồng.
            </p>

            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '10px',
              marginTop: '4px',
              flexWrap: 'wrap',
            }}>
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                padding: '7px 12px',
                borderRadius: 'var(--radius-sm)',
                color: 'white',
                fontSize: '12px',
                fontWeight: 800,
              }}>
                Tham gia ngay <ChevronRight size={13} />
              </div>

              {/* Avatar stack */}
              <div style={{ display: 'flex', alignItems: 'center' }}>
                {['#f59e0b', '#0284c7', '#10b981', '#a855f7'].map((bg, i) => (
                  <div
                    key={bg}
                    style={{
                      width: '24px',
                      height: '24px',
                      borderRadius: '50%',
                      background: bg,
                      border: '2px solid #18191d',
                      marginLeft: i === 0 ? 0 : '-8px',
                    }}
                  />
                ))}
                <span style={{
                  marginLeft: '6px',
                  fontSize: '11px',
                  fontWeight: 800,
                  color: 'var(--text-muted)',
                }}>
                  +2.4K
                </span>
              </div>
            </div>
          </div>
          <div className="promo-card-bg-shape"/>
        </Link>
      </div>
    </section>
  );
};
