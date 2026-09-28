'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useUser } from '@/context/UserContext';
import { UserActivityLog, UserProfile } from '@/types/cultivation';
import { 
  getActivityLogs,
  getActivityLogsFromSupabase,
  clearActivityLogs, 
  getAllRegisteredUsers, 
  updateUserExpInDirectory, 
  ADMIN_EMAIL, 
  ADMIN_USERNAME 
} from '@/services/activityTracker';
import { getUserRankInfo } from '@/data/cultivation';
import { UserAvatar } from '@/components/UserAvatar';
import { 
  Shield, 
  Users, 
  Film, 
  Play, 
  LogIn, 
  UserPlus, 
  Calendar, 
  Globe, 
  Smartphone, 
  Monitor, 
  RefreshCw, 
  Trash2, 
  Search, 
  ArrowLeft, 
  Activity, 
  Award, 
  Clock, 
  SlidersHorizontal,
  ChevronRight,
  Sparkles,
  Lock,
  Edit3,
  Check,
  X
} from 'lucide-react';

export default function AdminPage() {
  const router = useRouter();
  const { isAdmin, isLoggedIn, userProfile, setIsAuthModalOpen } = useUser();

  const [logs, setLogs] = useState<UserActivityLog[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<'activity' | 'users'>('activity');
  const [filterType, setFilterType] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [userSearchQuery, setUserSearchQuery] = useState<string>('');

  // EXP Editor Modal State
  const [editingUser, setEditingUser] = useState<UserProfile | null>(null);
  const [newExpValue, setNewExpValue] = useState<number>(0);
  const [isSavingExp, setIsSavingExp] = useState<boolean>(false);

  // Tải dữ liệu Logs và Users
  const refreshData = async () => {
    setIsLoading(true);
    try {
      // Đọc từ Supabase trước (cross-device), fallback về localStorage
      const currentLogs = await getActivityLogsFromSupabase();
      setLogs(currentLogs);

      const userList = await getAllRegisteredUsers();
      setUsers(userList);
    } catch (err) {
      console.error('Lỗi khi tải dữ liệu Admin:', err);
      // Fallback hoàn toàn về local
      setLogs(getActivityLogs());
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshData();

    // Lắng nghe sự kiện realtime khi có activity mới (lọc duplicate)
    const handleNewActivity = (e: any) => {
      if (e.detail) {
        const item = e.detail;
        setLogs((prev) => {
          if (
            prev.length > 0 &&
            prev[0].type === item.type &&
            prev[0].username === item.username &&
            prev[0].email === item.email &&
            prev[0].movieSlug === item.movieSlug &&
            Math.abs(prev[0].timestamp - item.timestamp) < 60 * 1000
          ) {
            return prev;
          }
          return [item, ...prev.filter((x) => x.id !== item.id)].slice(0, 300);
        });
      } else {
        setLogs([]);
      }
    };

    window.addEventListener('filmove_new_activity', handleNewActivity);

    // Tự động làm mới mỗi 12 giây
    const interval = setInterval(() => {
      refreshData();
    }, 12000);

    return () => {
      window.removeEventListener('filmove_new_activity', handleNewActivity);
      clearInterval(interval);
    };
  }, []);

  // Xóa toàn bộ logs
  const handleClearLogs = () => {
    if (confirm('Bạn có chắc chắn muốn xóa toàn bộ lịch sử hoạt động?')) {
      clearActivityLogs();
      setLogs([]);
    }
  };

  // Lưu chỉnh sửa EXP cho user
  const handleSaveExp = () => {
    if (!editingUser) return;
    setIsSavingExp(true);
    const success = updateUserExpInDirectory(editingUser.username, Number(newExpValue));
    if (success) {
      setUsers((prev) =>
        prev.map((u) => (u.username === editingUser.username ? { ...u, cultivationExp: Number(newExpValue) } : u))
      );
      setEditingUser(null);
      refreshData();
    }
    setIsSavingExp(false);
  };

  // Lọc logs theo Search & Type
  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      if (filterType !== 'ALL' && log.type !== filterType) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase().trim();
      return (
        log.username.toLowerCase().includes(q) ||
        (log.movieTitle && log.movieTitle.toLowerCase().includes(q)) ||
        (log.details && log.details.toLowerCase().includes(q)) ||
        (log.email && log.email.toLowerCase().includes(q))
      );
    });
  }, [logs, filterType, searchQuery]);

  // Lọc users theo Search
  const filteredUsers = useMemo(() => {
    if (!userSearchQuery.trim()) return users;
    const q = userSearchQuery.toLowerCase().trim();
    return users.filter(
      (u) =>
        u.username.toLowerCase().includes(q) ||
        (u.nickname && u.nickname.toLowerCase().includes(q)) ||
        (u.email && u.email.toLowerCase().includes(q))
    );
  }, [users, userSearchQuery]);

  // Thống kê nhanh
  const stats = useMemo(() => {
    const watchCount = logs.filter((l) => l.type === 'WATCH_MOVIE').length;
    const loginCount = logs.filter((l) => l.type === 'LOGIN').length;
    
    // Đếm user hoạt động hôm nay
    const todayStr = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date());
    const activeTodayUsers = new Set<string>();
    logs.forEach((l) => {
      const logDate = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date(l.timestamp));
      if (logDate === todayStr) {
        activeTodayUsers.add(l.username);
      }
    });

    return {
      totalUsers: Math.max(users.length, 1),
      totalWatches: watchCount,
      totalLogins: loginCount,
      activeToday: activeTodayUsers.size,
    };
  }, [logs, users]);

  // Định dạng thời gian
  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffSec = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffSec < 60) return 'Vừa xong';
    if (diffSec < 3600) return `${Math.floor(diffSec / 60)} phút trước`;
    if (diffSec < 86400 && date.getDate() === now.getDate()) {
      return `Hôm nay ${date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}`;
    }
    return date.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Render Action Badge
  const renderActionBadge = (type: UserActivityLog['type']) => {
    switch (type) {
      case 'WATCH_MOVIE':
        return (
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            padding: '3px 8px',
            borderRadius: '4px',
            background: 'rgba(239, 68, 68, 0.15)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            color: '#f87171',
            fontSize: '11px',
            fontWeight: 800,
          }}>
            <Play size={11} fill="currentColor" /> Xem Phim
          </span>
        );
      case 'LOGIN':
        return (
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            padding: '3px 8px',
            borderRadius: '4px',
            background: 'rgba(16, 185, 129, 0.15)',
            border: '1px solid rgba(16, 185, 129, 0.3)',
            color: '#34d399',
            fontSize: '11px',
            fontWeight: 800,
          }}>
            <LogIn size={11} /> Đăng Nhập
          </span>
        );
      case 'REGISTER':
        return (
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            padding: '3px 8px',
            borderRadius: '4px',
            background: 'rgba(56, 189, 248, 0.15)',
            border: '1px solid rgba(56, 189, 248, 0.3)',
            color: '#38bdf8',
            fontSize: '11px',
            fontWeight: 800,
          }}>
            <UserPlus size={11} /> Đăng Ký
          </span>
        );
      case 'CHECK_IN':
        return (
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            padding: '3px 8px',
            borderRadius: '4px',
            background: 'rgba(245, 158, 11, 0.15)',
            border: '1px solid rgba(245, 158, 11, 0.3)',
            color: '#fbbf24',
            fontSize: '11px',
            fontWeight: 800,
          }}>
            <Calendar size={11} /> Điểm Danh
          </span>
        );
      case 'PAGE_VIEW':
        return (
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            padding: '3px 8px',
            borderRadius: '4px',
            background: 'rgba(168, 85, 247, 0.15)',
            border: '1px solid rgba(168, 85, 247, 0.3)',
            color: '#c084fc',
            fontSize: '11px',
            fontWeight: 800,
          }}>
            <Globe size={11} /> Vào Web
          </span>
        );
      default:
        return (
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            padding: '3px 8px',
            borderRadius: '4px',
            background: 'rgba(148, 163, 184, 0.15)',
            color: '#94a3b8',
            fontSize: '11px',
            fontWeight: 700,
          }}>
            <Activity size={11} /> Hoạt Động
          </span>
        );
    }
  };

  // Màn hình nếu KHÔNG PHẢI ADMIN
  if (!isAdmin) {
    return (
      <div style={{
        minHeight: '80vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
      }}>
        <div style={{
          maxWidth: '480px',
          width: '100%',
          background: 'rgba(21, 23, 30, 0.95)',
          border: '1px solid rgba(239, 68, 68, 0.3)',
          borderRadius: '16px',
          padding: '32px 24px',
          textAlign: 'center',
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.8), 0 0 30px rgba(239, 68, 68, 0.1)',
        }}>
          <div style={{
            width: '64px',
            height: '64px',
            borderRadius: '50%',
            background: 'rgba(239, 68, 68, 0.15)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 16px auto',
          }}>
            <Lock size={30} color="#ef4444" />
          </div>

          <h2 style={{ fontSize: '20px', fontWeight: 900, color: '#ffffff', marginBottom: '8px' }}>
            Khu Vực Quản Trị Filmove
          </h2>
          <p style={{ fontSize: '13.5px', color: '#94a3b8', lineHeight: 1.6, marginBottom: '20px' }}>
            Trang này dành riêng cho tài khoản Quản trị viên:<br />
            <strong style={{ color: '#ef4444' }}>{ADMIN_EMAIL}</strong>
          </p>

          <div style={{
            background: 'rgba(255, 255, 255, 0.04)',
            borderRadius: '8px',
            padding: '12px',
            fontSize: '12.5px',
            color: '#cbd5e1',
            marginBottom: '24px',
            textAlign: 'left',
            lineHeight: 1.5,
          }}>
            <strong>Hướng dẫn truy cập:</strong> Hãy đăng nhập với email <code style={{ color: 'var(--primary, #0680FF)' }}>{ADMIN_EMAIL}</code> để quản lý người dùng và xem nhật ký hoạt động.
          </div>

          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
            <button
              onClick={() => setIsAuthModalOpen(true)}
              style={{
                flex: 1,
                padding: '12px 18px',
                borderRadius: '8px',
                background: 'var(--primary, #0680FF)',
                border: 'none',
                color: '#ffffff',
                fontSize: '13.5px',
                fontWeight: 800,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
              }}
            >
              <LogIn size={16} /> Đăng Nhập Admin
            </button>
            <Link
              href="/"
              style={{
                padding: '12px 18px',
                borderRadius: '8px',
                background: 'rgba(255, 255, 255, 0.08)',
                color: '#cbd5e1',
                fontSize: '13.5px',
                fontWeight: 700,
                textDecoration: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <ArrowLeft size={16} /> Về Trang Chủ
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Màn hình ADMIN DASHBOARD
  return (
    <div style={{
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '20px 16px 60px 16px',
      minHeight: '85vh',
    }}>
      {/* Top Banner Header */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '16px',
        marginBottom: '24px',
        background: 'linear-gradient(135deg, rgba(21, 23, 30, 0.9), rgba(15, 16, 20, 0.95))',
        border: '1px solid rgba(255, 255, 255, 0.07)',
        borderRadius: '16px',
        padding: '20px 24px',
        boxShadow: '0 10px 30px rgba(0, 0, 0, 0.5)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{
            width: '46px',
            height: '46px',
            borderRadius: '12px',
            background: 'rgba(239, 68, 68, 0.15)',
            border: '1px solid rgba(239, 68, 68, 0.35)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}>
            <Shield size={24} color="#ef4444" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <h1 style={{ fontSize: '20px', fontWeight: 900, color: '#ffffff', margin: 0, lineHeight: 1.2 }}>
                BẢNG QUẢN TRỊ WEBSITE
              </h1>
              <span style={{
                fontSize: '10.5px',
                fontWeight: 900,
                color: '#fff',
                background: '#ef4444',
                padding: '2px 7px',
                borderRadius: '4px',
                letterSpacing: '0.6px',
              }}>
                ADMIN
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px', fontSize: '12.5px', color: '#94a3b8' }}>
              <span>Quản trị: <strong style={{ color: '#f59e0b' }}>{userProfile.email || ADMIN_EMAIL}</strong></span>
              <span>•</span>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', color: '#10b981', fontWeight: 700, fontSize: '11.5px' }}>
                <span style={{
                  width: '7px',
                  height: '7px',
                  borderRadius: '50%',
                  background: '#10b981',
                  boxShadow: '0 0 8px #10b981',
                  animation: 'pulse 1.5s infinite',
                }} />
                Live Realtime
              </div>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            onClick={refreshData}
            disabled={isLoading}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '9px 14px',
              borderRadius: '8px',
              background: 'rgba(255, 255, 255, 0.08)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              color: '#ffffff',
              fontSize: '12.5px',
              fontWeight: 700,
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
            title="Tải lại dữ liệu mới nhất"
          >
            <RefreshCw size={14} style={{ animation: isLoading ? 'spin 1s linear infinite' : 'none' }} />
            <span>Làm Mới</span>
          </button>

          <button
            onClick={handleClearLogs}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '9px 14px',
              borderRadius: '8px',
              background: 'rgba(239, 68, 68, 0.12)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              color: '#f87171',
              fontSize: '12.5px',
              fontWeight: 700,
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
            title="Xóa nhật ký lưu trữ"
          >
            <Trash2 size={14} />
            <span>Xóa Nhật Ký</span>
          </button>
        </div>
      </div>

      {/* Quick Statistics Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '14px',
        marginBottom: '24px',
      }}>
        <div style={{
          background: 'rgba(21, 23, 30, 0.8)',
          border: '1px solid rgba(255, 255, 255, 0.07)',
          borderRadius: '12px',
          padding: '16px 18px',
          display: 'flex',
          alignItems: 'center',
          gap: '14px',
        }}>
          <div style={{
            width: '42px',
            height: '42px',
            borderRadius: '10px',
            background: 'rgba(56, 189, 248, 0.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <Users size={20} color="#38bdf8" />
          </div>
          <div>
            <div style={{ fontSize: '11.5px', color: '#94a3b8', fontWeight: 600 }}>TỔNG THÀNH VIÊN</div>
            <div style={{ fontSize: '20px', fontWeight: 900, color: '#ffffff', marginTop: '2px' }}>
              {stats.totalUsers.toLocaleString()}
            </div>
          </div>
        </div>

        <div style={{
          background: 'rgba(21, 23, 30, 0.8)',
          border: '1px solid rgba(255, 255, 255, 0.07)',
          borderRadius: '12px',
          padding: '16px 18px',
          display: 'flex',
          alignItems: 'center',
          gap: '14px',
        }}>
          <div style={{
            width: '42px',
            height: '42px',
            borderRadius: '10px',
            background: 'rgba(239, 68, 68, 0.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <Film size={20} color="#ef4444" />
          </div>
          <div>
            <div style={{ fontSize: '11.5px', color: '#94a3b8', fontWeight: 600 }}>LƯỢT XEM PHIM</div>
            <div style={{ fontSize: '20px', fontWeight: 900, color: '#ffffff', marginTop: '2px' }}>
              {stats.totalWatches.toLocaleString()}
            </div>
          </div>
        </div>

        <div style={{
          background: 'rgba(21, 23, 30, 0.8)',
          border: '1px solid rgba(255, 255, 255, 0.07)',
          borderRadius: '12px',
          padding: '16px 18px',
          display: 'flex',
          alignItems: 'center',
          gap: '14px',
        }}>
          <div style={{
            width: '42px',
            height: '42px',
            borderRadius: '10px',
            background: 'rgba(16, 185, 129, 0.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <LogIn size={20} color="#10b981" />
          </div>
          <div>
            <div style={{ fontSize: '11.5px', color: '#94a3b8', fontWeight: 600 }}>LƯỢT ĐĂNG NHẬP</div>
            <div style={{ fontSize: '20px', fontWeight: 900, color: '#ffffff', marginTop: '2px' }}>
              {stats.totalLogins.toLocaleString()}
            </div>
          </div>
        </div>

        <div style={{
          background: 'rgba(21, 23, 30, 0.8)',
          border: '1px solid rgba(255, 255, 255, 0.07)',
          borderRadius: '12px',
          padding: '16px 18px',
          display: 'flex',
          alignItems: 'center',
          gap: '14px',
        }}>
          <div style={{
            width: '42px',
            height: '42px',
            borderRadius: '10px',
            background: 'rgba(245, 158, 11, 0.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <Activity size={20} color="#f59e0b" />
          </div>
          <div>
            <div style={{ fontSize: '11.5px', color: '#94a3b8', fontWeight: 600 }}>HOẠT ĐỘNG HÔM NAY</div>
            <div style={{ fontSize: '20px', fontWeight: 900, color: '#f59e0b', marginTop: '2px' }}>
              {stats.activeToday.toLocaleString()}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        paddingBottom: '12px',
        marginBottom: '20px',
      }}>
        <button
          onClick={() => setActiveTab('activity')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 18px',
            borderRadius: '8px',
            background: activeTab === 'activity' ? 'rgba(239, 68, 68, 0.15)' : 'transparent',
            border: activeTab === 'activity' ? '1px solid rgba(239, 68, 68, 0.4)' : '1px solid transparent',
            color: activeTab === 'activity' ? '#f87171' : '#94a3b8',
            fontSize: '13.5px',
            fontWeight: 800,
            cursor: 'pointer',
            transition: 'all 0.15s ease',
          }}
        >
          <Activity size={16} />
          <span>Nhật Ký Hoạt Động</span>
          <span style={{
            fontSize: '11px',
            padding: '2px 6px',
            borderRadius: '10px',
            background: 'rgba(255, 255, 255, 0.1)',
            color: '#fff',
          }}>
            {filteredLogs.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('users')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 18px',
            borderRadius: '8px',
            background: activeTab === 'users' ? 'rgba(245, 158, 11, 0.15)' : 'transparent',
            border: activeTab === 'users' ? '1px solid rgba(245, 158, 11, 0.4)' : '1px solid transparent',
            color: activeTab === 'users' ? '#f59e0b' : '#94a3b8',
            fontSize: '13.5px',
            fontWeight: 800,
            cursor: 'pointer',
            transition: 'all 0.15s ease',
          }}
        >
          <Users size={16} />
          <span>Quản Lý Người Dùng & Tu Vi</span>
          <span style={{
            fontSize: '11px',
            padding: '2px 6px',
            borderRadius: '10px',
            background: 'rgba(255, 255, 255, 0.1)',
            color: '#fff',
          }}>
            {filteredUsers.length}
          </span>
        </button>
      </div>

      {/* TAB 1: NHẬT KÝ HOẠT ĐỘNG */}
      {activeTab === 'activity' && (
        <div>
          {/* Filter Bar & Search */}
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            marginBottom: '16px',
            background: 'rgba(21, 23, 30, 0.6)',
            borderRadius: '10px',
            padding: '10px 14px',
            border: '1px solid rgba(255, 255, 255, 0.06)',
          }}>
            {/* Filter Pills */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {[
                { id: 'ALL', label: 'Tất Cả' },
                { id: 'WATCH_MOVIE', label: 'Xem Phim' },
                { id: 'LOGIN', label: 'Đăng Nhập' },
                { id: 'REGISTER', label: 'Đăng Ký' },
                { id: 'CHECK_IN', label: 'Điểm Danh' },
                { id: 'PAGE_VIEW', label: 'Truy Cập' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setFilterType(tab.id)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '6px',
                    border: 'none',
                    background: filterType === tab.id ? '#f59e0b' : 'rgba(255, 255, 255, 0.06)',
                    color: filterType === tab.id ? '#000' : '#cbd5e1',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Search Box */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              background: 'rgba(0, 0, 0, 0.3)',
              borderRadius: '6px',
              padding: '6px 12px',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              minWidth: '220px',
            }}>
              <Search size={14} color="#94a3b8" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm user, tên phim..."
                style={{
                  background: 'transparent',
                  border: 'none',
                  outline: 'none',
                  color: '#fff',
                  fontSize: '12.5px',
                  width: '100%',
                }}
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: 0 }}
                >
                  <X size={13} />
                </button>
              )}
            </div>
          </div>

          {/* Activity Logs Stream */}
          {filteredLogs.length === 0 ? (
            <div style={{
              padding: '48px 20px',
              textAlign: 'center',
              background: 'rgba(21, 23, 30, 0.5)',
              borderRadius: '12px',
              border: '1px dashed rgba(255, 255, 255, 0.1)',
              color: '#94a3b8',
            }}>
              <Activity size={32} color="#64748b" style={{ margin: '0 auto 10px auto' }} />
              <div style={{ fontSize: '14px', fontWeight: 700 }}>Chưa có nhật ký hoạt động nào phù hợp</div>
              <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>
                Các sự kiện người dùng xem phim, đăng nhập hoặc điểm danh sẽ tự động xuất hiện tại đây.
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {filteredLogs.map((log) => (
                <div
                  key={log.id}
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                    padding: '12px 16px',
                    background: 'rgba(21, 23, 30, 0.75)',
                    border: '1px solid rgba(255, 255, 255, 0.05)',
                    borderRadius: '10px',
                    transition: 'all 0.15s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'rgba(25, 28, 38, 0.9)';
                    e.currentTarget.style.borderColor = 'rgba(245, 158, 11, 0.3)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'rgba(21, 23, 30, 0.75)';
                    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.05)';
                  }}
                >
                  {/* Left: User Avatar + Action Badge + Description */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: '260px', flex: 1 }}>
                    <UserAvatar
                      avatarUrl={log.userAvatar}
                      username={log.username}
                      size={36}
                    />

                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '13.5px', fontWeight: 800, color: '#ffffff' }}>
                          {log.username}
                        </span>
                        {renderActionBadge(log.type)}
                      </div>

                      <div style={{ fontSize: '12.5px', color: '#cbd5e1', marginTop: '3px' }}>
                        {log.details || 'Hoạt động trên Filmove'}
                        {log.movieSlug && (
                          <Link
                            href={log.episodeNumber ? `/watch/${log.movieSlug}?ep=${log.episodeNumber}` : `/movie/${log.movieSlug}`}
                            style={{
                              marginLeft: '8px',
                              color: '#f59e0b',
                              fontWeight: 700,
                              textDecoration: 'none',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '2px',
                            }}
                          >
                            <span>Xem phim</span>
                            <ChevronRight size={12} />
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right: Device & Timestamp */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>
                    <span style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      padding: '3px 8px',
                      borderRadius: '4px',
                      background: 'rgba(255, 255, 255, 0.05)',
                      color: '#94a3b8',
                      fontSize: '11px',
                    }}>
                      {log.device === 'Mobile' ? <Smartphone size={12} /> : <Monitor size={12} />}
                      {log.device || 'Desktop'}
                    </span>

                    <span style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      color: '#64748b',
                      fontSize: '11.5px',
                      fontWeight: 600,
                    }}>
                      <Clock size={12} />
                      {formatTime(log.timestamp)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: QUẢN LÝ NGƯỜI DÙNG & TU VI */}
      {activeTab === 'users' && (
        <div>
          {/* Search bar */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            marginBottom: '16px',
            background: 'rgba(21, 23, 30, 0.6)',
            borderRadius: '10px',
            padding: '10px 14px',
            border: '1px solid rgba(255, 255, 255, 0.06)',
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              background: 'rgba(0, 0, 0, 0.3)',
              borderRadius: '6px',
              padding: '6px 12px',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              width: '100%',
              maxWidth: '320px',
            }}>
              <Search size={14} color="#94a3b8" />
              <input
                type="text"
                value={userSearchQuery}
                onChange={(e) => setUserSearchQuery(e.target.value)}
                placeholder="Tìm theo tên, email..."
                style={{
                  background: 'transparent',
                  border: 'none',
                  outline: 'none',
                  color: '#fff',
                  fontSize: '12.5px',
                  width: '100%',
                }}
              />
              {userSearchQuery && (
                <button
                  onClick={() => setUserSearchQuery('')}
                  style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: 0 }}
                >
                  <X size={13} />
                </button>
              )}
            </div>

            <div style={{ fontSize: '12.5px', color: '#94a3b8' }}>
              Hiển thị <strong style={{ color: '#fff' }}>{filteredUsers.length}</strong> người dùng
            </div>
          </div>

          {/* User List Table */}
          <div style={{
            background: 'rgba(21, 23, 30, 0.75)',
            borderRadius: '12px',
            border: '1px solid rgba(255, 255, 255, 0.06)',
            overflowX: 'auto',
          }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '650px' }}>
              <thead>
                <tr style={{
                  borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
                  background: 'rgba(0, 0, 0, 0.2)',
                  color: '#94a3b8',
                  fontSize: '11.5px',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                }}>
                  <th style={{ padding: '12px 16px' }}>Thành Viên</th>
                  <th style={{ padding: '12px 16px' }}>Vai Trò</th>
                  <th style={{ padding: '12px 16px' }}>Cảnh Giới Tu Vi</th>
                  <th style={{ padding: '12px 16px' }}>Điểm Danh</th>
                  <th style={{ padding: '12px 16px', textAlign: 'right' }}>Hành Động</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => {
                  const rankInfo = getUserRankInfo(user.cultivationExp || 0, user.selectedSystemId || 'dau-pha');
                  const isAccountAdmin = user.role === 'admin' || user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase() || user.username?.toLowerCase() === ADMIN_USERNAME.toLowerCase();

                  return (
                    <tr
                      key={user.username}
                      style={{
                        borderBottom: '1px solid rgba(255, 255, 255, 0.04)',
                        transition: 'background 0.15s ease',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = 'rgba(255, 255, 255, 0.03)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'transparent';
                      }}
                    >
                      {/* Thành viên */}
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <UserAvatar
                            avatarUrl={user.avatar}
                            username={user.username}
                            frameId={user.avatarFrameId}
                            size={36}
                          />
                          <div>
                            <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#ffffff' }}>
                              {user.nickname || user.username}
                            </div>
                            <div style={{ fontSize: '11.5px', color: '#64748b' }}>
                              {user.email || `@${user.username}`}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Vai trò */}
                      <td style={{ padding: '12px 16px' }}>
                        {isAccountAdmin ? (
                          <span style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            padding: '3px 8px',
                            borderRadius: '4px',
                            background: 'rgba(239, 68, 68, 0.15)',
                            border: '1px solid rgba(239, 68, 68, 0.4)',
                            color: '#f87171',
                            fontSize: '11px',
                            fontWeight: 900,
                          }}>
                            <Shield size={11} color="#ef4444" /> ADMIN
                          </span>
                        ) : (
                          <span style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            padding: '3px 8px',
                            borderRadius: '4px',
                            background: 'rgba(255, 255, 255, 0.06)',
                            color: '#94a3b8',
                            fontSize: '11px',
                            fontWeight: 700,
                          }}>
                            Thành Viên
                          </span>
                        )}
                      </td>

                      {/* Cảnh giới Tu Vi */}
                      <td style={{ padding: '12px 16px' }}>
                        <div>
                          <div style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            fontSize: '12px',
                            fontWeight: 800,
                            color: '#f59e0b',
                          }}>
                            <Award size={12} />
                            <span>{rankInfo.currentTier.name}</span>
                          </div>
                          <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '2px' }}>
                            {(user.cultivationExp || 0).toLocaleString()} EXP
                          </div>
                        </div>
                      </td>

                      {/* Điểm danh */}
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ fontSize: '12.5px', color: '#e2e8f0', fontWeight: 600 }}>
                          {user.consecutiveCheckinDays ? `Chuỗi ${user.consecutiveCheckinDays} ngày` : 'Chưa điểm danh'}
                        </div>
                        {user.dailyCheckinDate && (
                          <div style={{ fontSize: '11px', color: '#64748b' }}>
                            Gần nhất: {user.dailyCheckinDate}
                          </div>
                        )}
                      </td>

                      {/* Hành động */}
                      <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                        <button
                          onClick={() => {
                            setEditingUser(user);
                            setNewExpValue(user.cultivationExp || 0);
                          }}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            padding: '6px 12px',
                            borderRadius: '6px',
                            background: 'rgba(245, 158, 11, 0.12)',
                            border: '1px solid rgba(245, 158, 11, 0.3)',
                            color: '#f59e0b',
                            fontSize: '12px',
                            fontWeight: 700,
                            cursor: 'pointer',
                            transition: 'all 0.15s ease',
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = 'rgba(245, 158, 11, 0.25)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = 'rgba(245, 158, 11, 0.12)';
                          }}
                        >
                          <Edit3 size={13} />
                          <span>Chỉnh EXP</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Chỉnh Sửa EXP */}
      {editingUser && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0, 0, 0, 0.8)',
          backdropFilter: 'blur(8px)',
          zIndex: 999999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '16px',
        }}>
          <div style={{
            background: '#15171e',
            border: '1px solid rgba(245, 158, 11, 0.4)',
            borderRadius: '16px',
            padding: '24px',
            width: '100%',
            maxWidth: '420px',
            boxShadow: '0 20px 60px rgba(0,0,0,0.9)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Sparkles size={18} color="#f59e0b" />
                <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#fff', margin: 0 }}>
                  Chỉnh Sửa Tu Vi EXP
                </h3>
              </div>
              <button
                onClick={() => setEditingUser(null)}
                style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px', padding: '10px', background: 'rgba(255,255,255,0.04)', borderRadius: '8px' }}>
              <UserAvatar
                avatarUrl={editingUser.avatar}
                username={editingUser.username}
                size={36}
              />
              <div>
                <div style={{ fontSize: '13.5px', fontWeight: 800, color: '#ffffff' }}>
                  {editingUser.nickname || editingUser.username}
                </div>
                <div style={{ fontSize: '11.5px', color: '#f59e0b' }}>
                  EXP hiện tại: {(editingUser.cultivationExp || 0).toLocaleString()}
                </div>
              </div>
            </div>

            <div style={{ marginBottom: '18px' }}>
              <label style={{ display: 'block', fontSize: '12.5px', color: '#cbd5e1', fontWeight: 700, marginBottom: '6px' }}>
                Nhập số EXP mới:
              </label>
              <input
                type="number"
                min="0"
                max="10000000"
                value={newExpValue}
                onChange={(e) => setNewExpValue(Number(e.target.value))}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: '8px',
                  background: '#0e0f13',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  color: '#ffffff',
                  fontSize: '14px',
                  fontWeight: 700,
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />
              <div style={{ display: 'flex', gap: '6px', marginTop: '8px' }}>
                {[100, 1000, 5000, 50000, 999999].map((quickExp) => (
                  <button
                    key={quickExp}
                    onClick={() => setNewExpValue(quickExp)}
                    style={{
                      padding: '4px 8px',
                      borderRadius: '4px',
                      background: 'rgba(255,255,255,0.06)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      color: '#cbd5e1',
                      fontSize: '11px',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    +{quickExp >= 1000 ? `${quickExp / 1000}k` : quickExp}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={() => setEditingUser(null)}
                style={{
                  flex: 1,
                  padding: '10px',
                  borderRadius: '8px',
                  background: 'rgba(255,255,255,0.08)',
                  border: 'none',
                  color: '#cbd5e1',
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Hủy
              </button>
              <button
                onClick={handleSaveExp}
                disabled={isSavingExp}
                style={{
                  flex: 1,
                  padding: '10px',
                  borderRadius: '8px',
                  background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                  border: 'none',
                  color: '#000',
                  fontSize: '13px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                }}
              >
                <Check size={16} /> Lưu Thay Đổi
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
