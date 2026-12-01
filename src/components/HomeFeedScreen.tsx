import React, { useEffect, useState } from 'react';
import {
  Bell,
  BookOpen,
  ChevronDown,
  ChevronRight,
  Clock,
  Flame,
  GraduationCap,
  Heart,
  MapPin,
  Megaphone,
  MessageSquare,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import { DEPARTMENTS, LIVE_TICKER_ITEMS } from '../data/seedData';
import type { DepartmentFilter, ItemCategory, MarketListing, StudentProfile } from '../types/market';
import { formatKRW, formatTimeAgo } from '../utils/format';
import { InhaEmblem } from './InhaEmblem';

interface HomeFeedScreenProps {
  profile: StudentProfile;
  listings: MarketListing[];
  likedIds: string[];
  showCategoryBar?: boolean;
  selectedCategory: ItemCategory | '전체';
  onSelectCategory: (cat: ItemCategory | '전체') => void;
  onToggleLike: (listingId: string) => void;
  onOpenDetail: (listing: MarketListing) => void;
  onOpenOnboarding: () => void;
  onOpenProfile: () => void;
  onOpenNotifications: () => void;
}

const DEPT_TABS: DepartmentFilter[] = [
  '전체',
  '항공운항과',
  '항공기계과',
  '컴퓨터정보과',
  '실내건축과',
];

const CATEGORIES: (ItemCategory | '전체')[] = [
  '전체',
  '전공 서적',
  '실습 기자재',
  '자취방 꿀템',
  '학과 잠바·굿즈',
  '기타',
];

export const HomeFeedScreen: React.FC<HomeFeedScreenProps> = ({
  profile,
  listings,
  likedIds,
  showCategoryBar = false,
  selectedCategory,
  onSelectCategory,
  onToggleLike,
  onOpenDetail,
  onOpenOnboarding,
  onOpenProfile,
  onOpenNotifications,
}) => {
  const [selectedDept, setSelectedDept] = useState<DepartmentFilter>('전체');
  const [sortBy, setSortBy] = useState<'latest' | 'price_asc'>('latest');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [tickerIdx, setTickerIdx] = useState(0);
  const [showCampusSheet, setShowCampusSheet] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => {
      setTickerIdx((prev) => (prev + 1) % LIVE_TICKER_ITEMS.length);
    }, 4500);
    return () => window.clearInterval(id);
  }, []);

  const filtered = listings
    .filter((item) => {
      if (selectedDept !== '전체' && item.department !== selectedDept) return false;
      if (selectedCategory !== '전체' && item.category !== selectedCategory) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        return (
          item.title.toLowerCase().includes(q) ||
          item.department.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q)
        );
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'price_asc') return a.price - b.price;
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

  return (
    <div className="pb-24 lg:pb-10">
      {/* Top Brand Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-4 h-13 flex items-center justify-between">
          <div className="flex items-center gap-2 min-w-0">
            <InhaEmblem size={26} />
            <span className="text-[16px] font-extrabold tracking-tight text-[#4F46E5] whitespace-nowrap">
              인하공전 마켓
            </span>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <span className="hidden sm:inline text-xs font-bold text-slate-800">Home Feed</span>
            <button
              type="button"
              onClick={onOpenProfile}
              className="w-8 h-8 rounded-full overflow-hidden ring-2 ring-[#4F46E5]/15 cursor-pointer"
              aria-label="내 프로필로 이동"
            >
              <img
                src={profile.avatar_url}
                alt={profile.nickname}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 pt-3 space-y-3.5">
        {/* Campus Selector + Search & Bell */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setShowCampusSheet(true)}
            className="inline-flex items-center gap-1.5 min-h-[40px] text-[16px] font-extrabold text-slate-900 cursor-pointer"
          >
            <GraduationCap className="w-5 h-5 text-[#4F46E5]" />
            <span>인하공업전문대학</span>
            <ChevronDown className="w-4 h-4 text-slate-500" />
          </button>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="검색"
              className="w-10 h-10 rounded-full hover:bg-white flex items-center justify-center text-slate-700 transition-colors cursor-pointer"
            >
              <Search className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={onOpenNotifications}
              aria-label="알림"
              className="relative w-10 h-10 rounded-full hover:bg-white flex items-center justify-center text-slate-700 transition-colors cursor-pointer"
            >
              <Bell className="w-5 h-5" />
              <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-[#FF5A2C]" />
            </button>
          </div>
        </div>

        {/* Expandable Search Input */}
        {searchOpen && (
          <div className="flex items-center gap-2 bg-white rounded-2xl px-3.5 h-11 border border-slate-200 shadow-xs">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="전공 교재, 학과명, 실습도구 검색..."
              autoFocus
              className="w-full text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        )}

        {/* Live Ticker Pill */}
        <div className="bg-white rounded-2xl px-3.5 py-2.5 border border-slate-100 shadow-[0_2px_10px_rgba(15,23,42,0.03)] flex items-center gap-2.5 overflow-hidden">
          <div className="w-6 h-6 rounded-full bg-[#4F46E5] text-white flex items-center justify-center shrink-0">
            <Megaphone className="w-3.5 h-3.5" />
          </div>
          <span className="text-xs font-extrabold text-[#4F46E5] shrink-0">방금 완료</span>
          <p className="text-xs font-medium text-slate-700 truncate">
            {LIVE_TICKER_ITEMS[tickerIdx]}
          </p>
        </div>

        {/* Department Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
          {DEPT_TABS.map((dept) => {
            const active = selectedDept === dept;
            return (
              <button
                key={dept}
                type="button"
                onClick={() => setSelectedDept(dept)}
                className={`shrink-0 h-9 px-4 rounded-full text-[13px] font-bold transition-all cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#4F46E5] text-white shadow-[0_4px_12px_rgba(79,70,229,0.28)]'
                    : 'bg-white text-slate-600 border border-slate-200/80 hover:border-slate-300'
                }`}
              >
                {dept}
              </button>
            );
          })}
        </div>

        {/* Category Filter Strip (Highlighted when Category tab is active) */}
        {(showCategoryBar || selectedCategory !== '전체') && (
          <div className="bg-white rounded-2xl p-3 border border-slate-100 shadow-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800">카테고리별 모아보기</span>
              {selectedCategory !== '전체' && (
                <button
                  type="button"
                  onClick={() => onSelectCategory('전체')}
                  className="text-[11px] font-semibold text-[#4F46E5] cursor-pointer"
                >
                  초기화
                </button>
              )}
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {CATEGORIES.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => onSelectCategory(cat)}
                    className={`shrink-0 h-8 px-3 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#FF5A2C] text-white'
                        : 'bg-[#F5F6FA] text-slate-600 hover:bg-slate-200/70'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Promo Banner */}
        <button
          type="button"
          onClick={() => onSelectCategory('전공 서적')}
          className="w-full text-left rounded-3xl p-4 sm:p-5 bg-gradient-to-r from-[#FFF0EB] via-[#FFE6DE] to-[#FFDAD0] border border-[#FF5A2C]/15 flex items-center justify-between gap-3 cursor-pointer hover:brightness-[0.99] transition-all"
        >
          <div className="space-y-1 min-w-0">
            <div className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#FF5A2C]">
              <Flame className="w-3.5 h-3.5 fill-[#FF5A2C]" />
              <span>개강 특수 · 전공 교재 마감임박</span>
            </div>
            <h2 className="text-[16px] sm:text-lg font-extrabold text-slate-900 leading-snug">
              지금 24학번이 가장 많이 찾는 서적 &amp; 실습도구
            </h2>
            <p className="text-xs text-slate-600">
              선배들이 전수하는 시험 꿀팁 A+ 필기본 무료
            </p>
          </div>
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-white/55 flex items-center justify-center shrink-0">
            <BookOpen className="w-7 h-7 text-[#FF5A2C]" />
          </div>
        </button>

        {/* Section Header + Sort */}
        <div className="flex items-center justify-between pt-1">
          <div className="flex items-center gap-2">
            <h3 className="text-[16px] font-extrabold text-slate-900">캠퍼스 추천 매물</h3>
            <span className="px-2 py-0.5 rounded-full bg-[#EEF0FF] text-[#4F46E5] text-xs font-extrabold tabular-nums">
              {filtered.length === listings.length && listings.length === 5
                ? '142개'
                : `${filtered.length}개`}
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-xs">
            <button
              type="button"
              onClick={() => setSortBy('latest')}
              className={`font-bold cursor-pointer ${
                sortBy === 'latest' ? 'text-[#4F46E5]' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              최신순
            </button>
            <span className="text-slate-300">·</span>
            <button
              type="button"
              onClick={() => setSortBy('price_asc')}
              className={`font-bold cursor-pointer ${
                sortBy === 'price_asc' ? 'text-[#4F46E5]' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              가격낮은순
            </button>
          </div>
        </div>

        {/* Listing Grid */}
        {filtered.length === 0 ? (
          <div className="bg-white rounded-3xl p-10 text-center border border-slate-100">
            <p className="text-sm font-bold text-slate-700">조건에 맞는 매물이 아직 없어요</p>
            <p className="text-xs text-slate-500 mt-1">
              다른 학과 필터를 선택하거나 검색어를 지워보세요.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {filtered.map((item) => {
              const isLiked = likedIds.includes(item.id);
              return (
                <article
                  key={item.id}
                  onClick={() => onOpenDetail(item)}
                  className="bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-[0_2px_12px_rgba(15,23,42,0.04)] hover:shadow-[0_6px_20px_rgba(15,23,42,0.08)] transition-all cursor-pointer flex flex-col"
                >
                  {/* Card Thumbnail */}
                  <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
                    <img
                      src={item.image_urls[0]}
                      alt={item.title}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                    {item.urgent_label && (
                      <div
                        className={`absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-extrabold text-white flex items-center gap-1 shadow-xs ${
                          item.status === 'reserved'
                            ? 'bg-amber-500'
                            : item.is_free
                              ? 'bg-emerald-500'
                              : 'bg-[#FF5A2C]'
                        }`}
                      >
                        {item.status !== 'reserved' && <Clock className="w-2.5 h-2.5" />}
                        <span>{item.urgent_label}</span>
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleLike(item.id);
                      }}
                      aria-label="찜하기"
                      className="absolute top-1.5 right-1.5 w-8 h-8 rounded-full bg-white/90 backdrop-blur-xs shadow-xs flex items-center justify-center cursor-pointer hover:scale-105 transition-transform"
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          isLiked ? 'fill-[#FF5A2C] text-[#FF5A2C]' : 'text-slate-600'
                        }`}
                      />
                    </button>
                  </div>

                  {/* Card Body */}
                  <div className="p-3 flex-1 flex flex-col justify-between gap-2">
                    <div className="space-y-1.5">
                      <span className="inline-block px-2 py-0.5 rounded-md bg-[#EEF0FF] text-[#4F46E5] text-[10.5px] font-bold">
                        {item.seller_department.replace('과', '')} {item.seller_year}
                        {item.seller_manner_gpa >= 4.3 ? ' · A+' : ''}
                      </span>

                      <h4 className="text-[13.5px] font-bold text-slate-900 leading-snug line-clamp-2">
                        {item.title}
                      </h4>

                      <div className="flex items-baseline gap-1.5 flex-wrap">
                        <span className="text-[15px] font-extrabold text-slate-900 tabular-nums">
                          {item.is_free ? '무료나눔' : `${formatKRW(item.price)}원`}
                        </span>
                        {item.original_price && item.original_price > item.price && (
                          <span className="text-[11px] text-slate-400 line-through tabular-nums">
                            {formatKRW(item.original_price)}원
                          </span>
                        )}
                      </div>

                      <div className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#F5F6FA] text-[#4F46E5] text-[10.5px] font-semibold max-w-full">
                        <MapPin className="w-3 h-3 shrink-0" />
                        <span className="truncate">{item.quick_location_label}</span>
                      </div>
                    </div>

                    <div className="pt-1 border-t border-slate-50 flex items-center justify-between text-[11px] text-slate-400 tabular-nums">
                      <span>{formatTimeAgo(item.created_at)}</span>
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-0.5">
                          <Heart className="w-3 h-3" />
                          {item.likes_count}
                        </span>
                        <span className="inline-flex items-center gap-0.5">
                          <MessageSquare className="w-3 h-3" />
                          {item.chats_count}
                        </span>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Bottom Campus Verification Trust Card */}
        <button
          type="button"
          onClick={onOpenOnboarding}
          className="w-full text-left bg-[#EEF2FF]/75 hover:bg-[#EEF2FF] transition-colors rounded-2xl p-3.5 border border-[#4F46E5]/10 flex items-center justify-between gap-3 cursor-pointer"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[13px] font-extrabold text-slate-900">
                100% 인하공전 재학생 전용 인증
              </p>
              <p className="text-[11.5px] text-slate-500 truncate">
                학번·포털 인증 완료자만 거래할 수 있어요
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
        </button>
      </div>

      {/* Campus Info Sheet */}
      {showCampusSheet && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-md p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">
                인하공업전문대학 캠퍼스 안전거래 존
              </h3>
              <button
                type="button"
                onClick={() => setShowCampusSheet(false)}
                className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2 text-xs text-slate-600">
              {DEPARTMENTS.map((d) => (
                <div
                  key={d}
                  className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-[#F5F6FA]"
                >
                  <span className="font-bold text-slate-800">{d}</span>
                  <span className="text-[#4F46E5] font-semibold">재학생 인증 활성화</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
