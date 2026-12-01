import React, { useState } from 'react';
import {
  Award,
  Bell,
  BookOpen,
  Check,
  ChevronRight,
  Copy,
  Database,
  GraduationCap,
  HelpCircle,
  MapPin,
  Settings,
  ShieldCheck,
  Star,
  X,
} from 'lucide-react';
import { INITIAL_TRUST_TAGS } from '../data/seedData';
import type { EscrowReservation, MarketListing, StudentProfile, TradeReview } from '../types/market';
import { formatKRW, formatTimeAgo } from '../utils/format';
import { InhaEmblem } from './InhaEmblem';
import schemaSql from '../../supabase/schema.sql?raw';

interface MyInhaScreenProps {
  profile: StudentProfile;
  listings: MarketListing[];
  reservations: EscrowReservation[];
  reviews: TradeReview[];
  schemaReady: boolean;
  onOpenDetail: (listing: MarketListing) => void;
  onOpenOnboarding: () => void;
  onOpenNotifications: () => void;
  onToast: (msg: string) => void;
}

export const MyInhaScreen: React.FC<MyInhaScreenProps> = ({
  profile,
  listings,
  reservations,
  reviews,
  schemaReady,
  onOpenDetail,
  onOpenOnboarding,
  onOpenNotifications,
  onToast,
}) => {
  const [activeTab, setActiveTab] = useState<'selling' | 'buying' | 'reviews'>('reviews');
  const [showAllReviews, setShowAllReviews] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showGpaInfo, setShowGpaInfo] = useState(false);

  const sellingItems = listings.filter(
    (l) => l.seller_id === profile.id || l.seller_name === profile.nickname
  );
  const buyingItems = listings.filter((l) =>
    reservations.some((r) => r.listing_id === l.id)
  );

  const gpaPercentage = Math.min(100, Math.max(0, (profile.manner_gpa / 4.5) * 100));
  const displayedReviews = showAllReviews ? reviews : reviews.slice(0, 2);

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(schemaSql);
      onToast('Supabase schema.sql이 클립보드에 복사되었습니다.');
    } catch {
      onToast('프로젝트 내 /supabase/schema.sql 파일을 확인해 주세요.');
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F6FA] pb-24 lg:pb-12">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-5xl mx-auto px-4 h-13 flex items-center justify-between">
          <div className="flex items-center gap-2 min-w-0">
            <InhaEmblem size={26} />
            <h1 className="text-[15px] font-extrabold text-[#4F46E5] truncate">
              내 프로필 및 매너학점 신뢰도
            </h1>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={onOpenNotifications}
              aria-label="알림"
              className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-700 cursor-pointer"
            >
              <Bell className="w-4.5 h-4.5" />
            </button>
            <button
              type="button"
              onClick={() => setShowSettings(true)}
              aria-label="설정"
              className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-700 cursor-pointer"
            >
              <Settings className="w-4.5 h-4.5" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 pt-4 space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Left Column on Desktop: Profile + Manner GPA */}
          <div className="lg:col-span-5 space-y-4">
            {/* Profile Card */}
            <section className="bg-white rounded-3xl p-5 border border-slate-100 shadow-xs space-y-4">
              <div className="flex items-center gap-3.5">
                <div className="relative w-16 h-16 shrink-0">
                  <img
                    src={profile.avatar_url}
                    alt={profile.nickname}
                    className="w-full h-full rounded-full object-cover ring-2 ring-[#4F46E5]/20"
                    referrerPolicy="no-referrer"
                  />
                  <span className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center ring-2 ring-white">
                    <Check className="w-3 h-3 stroke-[3]" />
                  </span>
                </div>

                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex items-baseline gap-1.5 flex-wrap">
                    <span className="text-[18px] font-extrabold text-slate-900">
                      {profile.nickname}
                    </span>
                    <span className="text-xs font-semibold text-slate-500">
                      ({profile.department} {profile.admission_year})
                    </span>
                  </div>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#EEF0FF] text-[#4F46E5] text-[11px] font-bold">
                    <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                    <span>인하공전 공식 학생증 인증 완료 (itc.ac.kr)</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 pt-3 border-t border-slate-100 text-center divide-x divide-slate-100">
                <div>
                  <p className="text-[11px] text-slate-500 font-medium">판매상품</p>
                  <p className="text-base font-extrabold text-slate-900 mt-0.5 tabular-nums">
                    {Math.max(profile.selling_count, sellingItems.length)}
                    <span className="text-xs font-semibold ml-0.5">개</span>
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-500 font-medium">거래완료</p>
                  <p className="text-base font-extrabold text-slate-900 mt-0.5 tabular-nums">
                    {profile.completed_count}
                    <span className="text-xs font-semibold ml-0.5">회</span>
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-500 font-medium">응답률</p>
                  <p className="text-base font-extrabold text-[#4F46E5] mt-0.5 tabular-nums">
                    {profile.response_rate}
                    <span className="text-xs font-semibold ml-0.5">%</span>
                  </p>
                </div>
              </div>
            </section>

            {/* Manner GPA Card */}
            <section className="bg-white rounded-3xl p-5 border border-slate-100 shadow-xs space-y-3.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-[15px] font-extrabold text-slate-900">
                  <GraduationCap className="w-4.5 h-4.5 text-[#4F46E5]" />
                  <span>나의 캠퍼스 매너학점</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowGpaInfo((v) => !v)}
                  aria-label="매너학점 안내"
                  className="text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <HelpCircle className="w-4.5 h-4.5" />
                </button>
              </div>

              {showGpaInfo && (
                <p className="text-xs text-slate-600 bg-[#F5F6FA] rounded-xl p-2.5">
                  공강 직거래 시간 준수, 빠른 채팅 응답, 동기 후기 평점을 종합해 4.50 만점으로
                  산정됩니다.
                </p>
              )}

              <div className="flex items-center justify-between gap-2">
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-extrabold text-slate-900 tabular-nums">
                    {profile.manner_gpa.toFixed(2)}
                  </span>
                  <span className="text-sm font-semibold text-slate-400 tabular-nums">/ 4.50</span>
                </div>

                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#4F46E5] text-white text-xs font-extrabold">
                  <Award className="w-3.5 h-3.5" />
                  <span>{profile.manner_grade}</span>
                </span>
              </div>

              <div className="space-y-1.5">
                <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#4F46E5] via-[#7C3AED] to-[#FF5A2C]"
                    style={{ width: `${gpaPercentage}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] font-semibold text-slate-400 tabular-nums">
                  <span>B (3.0)</span>
                  <span>A (4.0)</span>
                  <span className="text-[#FF5A2C] font-extrabold">A+ (4.5 만점)</span>
                </div>
              </div>

              <div className="rounded-2xl bg-gradient-to-r from-[#F5F6FF] to-[#FFF2EE] p-3 text-xs leading-relaxed text-slate-700">
                🎉 <strong className="text-[#4F46E5] font-extrabold">A+ 학점 유지 중!</strong> 다음
                물품 등록 시{' '}
                <strong className="text-[#FF5A2C] font-extrabold">
                  &apos;실시간 학과 추천&apos;
                </strong>{' '}
                최우선 노출 혜택이 적용됩니다.
              </div>
            </section>
          </div>

          {/* Right Column on Desktop: Trust Tags + Tabs & Reviews */}
          <div className="lg:col-span-7 space-y-4">
            {/* Trust Tags Card */}
            <section className="bg-white rounded-3xl p-5 border border-slate-100 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-[15px] font-extrabold text-slate-900">
                  학과 동기들이 남긴 신뢰 평가
                </h2>
                <span className="text-xs font-bold text-slate-400 tabular-nums">총 69개</span>
              </div>

              <div className="flex flex-wrap gap-2">
                {INITIAL_TRUST_TAGS.map((tag) => (
                  <div
                    key={tag.label}
                    className={`px-3 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5 ${
                      tag.highlighted
                        ? 'bg-[#EEF0FF] text-slate-800'
                        : 'bg-[#F5F6FA] text-slate-700'
                    }`}
                  >
                    <span>{tag.icon}</span>
                    <span>{tag.label}</span>
                    <span
                      className={`font-extrabold tabular-nums ${
                        tag.highlighted ? 'text-[#4F46E5]' : 'text-slate-500'
                      }`}
                    >
                      {tag.count}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            {/* Sales / Purchases / Reviews Tabs */}
            <section className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-100 shadow-xs space-y-4">
              <div className="grid grid-cols-3 border-b border-slate-100 text-center">
                <button
                  type="button"
                  onClick={() => setActiveTab('selling')}
                  className={`pb-3 text-xs sm:text-[13px] font-extrabold border-b-2 transition-colors cursor-pointer ${
                    activeTab === 'selling'
                      ? 'border-[#4F46E5] text-[#4F46E5]'
                      : 'border-transparent text-slate-400 hover:text-slate-600'
                  }`}
                >
                  판매 내역 {Math.max(profile.selling_count, sellingItems.length)}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('buying')}
                  className={`pb-3 text-xs sm:text-[13px] font-extrabold border-b-2 transition-colors cursor-pointer ${
                    activeTab === 'buying'
                      ? 'border-[#4F46E5] text-[#4F46E5]'
                      : 'border-transparent text-slate-400 hover:text-slate-600'
                  }`}
                >
                  구매 내역 {Math.max(8, buyingItems.length)}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('reviews')}
                  className={`pb-3 text-xs sm:text-[13px] font-extrabold border-b-2 transition-colors cursor-pointer ${
                    activeTab === 'reviews'
                      ? 'border-[#4F46E5] text-[#4F46E5]'
                      : 'border-transparent text-slate-400 hover:text-slate-600'
                  }`}
                >
                  거래 후기 {Math.max(14, reviews.length)}
                </button>
              </div>

              {activeTab === 'reviews' && (
                <div className="space-y-3">
                  {displayedReviews.map((rev) => (
                    <article
                      key={rev.id}
                      className="rounded-2xl bg-[#F8F9FC] p-4 border border-slate-100 space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <div className="w-9 h-9 rounded-full bg-[#E8ECFF] text-[#4F46E5] font-extrabold text-xs flex items-center justify-center shrink-0">
                            {rev.reviewer_dept_badge}
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-[13px] font-extrabold text-slate-900">
                                {rev.reviewer_label}
                              </span>
                              <span className="text-[11px] font-bold text-emerald-600">
                                · 재학생
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-400">{rev.time_ago_label}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-0.5 text-amber-400 shrink-0">
                          {Array.from({ length: rev.rating }).map((_, idx) => (
                            <Star key={idx} className="w-3.5 h-3.5 fill-amber-400" />
                          ))}
                        </div>
                      </div>

                      <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EEF0FF] text-[#4F46E5] text-[11px] font-bold">
                        <MapPin className="w-3 h-3" />
                        <span>{rev.trade_location}</span>
                      </div>

                      <p className="text-[12.5px] leading-relaxed text-slate-700">
                        {rev.comment}
                      </p>

                      {rev.item_summary && (
                        <div className="pt-2 border-t border-slate-200/60 flex items-center gap-1.5 text-[11.5px] text-slate-500">
                          <BookOpen className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>{rev.item_summary}</span>
                        </div>
                      )}
                    </article>
                  ))}

                  <button
                    type="button"
                    onClick={() => setShowAllReviews((v) => !v)}
                    className="w-full h-11 rounded-2xl bg-[#F5F6FA] hover:bg-slate-200/70 text-xs font-bold text-slate-700 flex items-center justify-center gap-1 transition-colors cursor-pointer"
                  >
                    <span>{showAllReviews ? '후기 접기' : '후기 14개 전체 보기'}</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {activeTab === 'selling' && (
                <div className="space-y-2.5">
                  {sellingItems.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onOpenDetail(item)}
                      className="w-full text-left p-3 rounded-2xl bg-[#F8F9FC] hover:bg-[#EEF0FF]/60 border border-slate-100 flex items-center gap-3 transition-colors cursor-pointer"
                    >
                      <img
                        src={item.image_urls[0]}
                        alt={item.title}
                        className="w-14 h-14 rounded-xl object-cover shrink-0"
                        referrerPolicy="no-referrer"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-[13px] font-extrabold text-slate-900 truncate">
                          {item.title}
                        </p>
                        <p className="text-xs font-extrabold text-[#4F46E5] mt-0.5 tabular-nums">
                          {item.is_free ? '무료나눔' : `${formatKRW(item.price)}원`}
                        </p>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          {item.quick_location_label} · {formatTimeAgo(item.created_at)}
                        </p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                    </button>
                  ))}
                </div>
              )}

              {activeTab === 'buying' && (
                <div className="space-y-2.5">
                  {buyingItems.length === 0 ? (
                    <p className="text-center text-xs text-slate-500 py-8">
                      예약하거나 구매한 매물이 아직 없어요.
                    </p>
                  ) : (
                    buyingItems.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onOpenDetail(item)}
                        className="w-full text-left p-3 rounded-2xl bg-[#F8F9FC] hover:bg-[#EEF0FF]/60 border border-slate-100 flex items-center gap-3 transition-colors cursor-pointer"
                      >
                        <img
                          src={item.image_urls[0]}
                          alt={item.title}
                          className="w-14 h-14 rounded-xl object-cover shrink-0"
                          referrerPolicy="no-referrer"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold">
                              에스크로 예약
                            </span>
                            <p className="text-[13px] font-extrabold text-slate-900 truncate">
                              {item.title}
                            </p>
                          </div>
                          <p className="text-xs font-extrabold text-[#FF5A2C] mt-0.5 tabular-nums">
                            {formatKRW(item.price)}원
                          </p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                      </button>
                    ))
                  )}
                </div>
              )}
            </section>
          </div>
        </div>
      </main>

      {/* Settings & Supabase Schema Modal */}
      {showSettings && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white rounded-t-3xl sm:rounded-3xl max-w-md w-full p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">계정 및 연동 설정</h3>
              <button
                type="button"
                onClick={() => setShowSettings(false)}
                className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-2xl bg-[#F5F6FA] p-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-700 inline-flex items-center gap-1.5">
                  <Database className="w-4 h-4 text-[#4F46E5]" />
                  <span>Supabase 테이블 연동 상태</span>
                </span>
                <span
                  className={`font-extrabold ${
                    schemaReady ? 'text-emerald-600' : 'text-amber-600'
                  }`}
                >
                  {schemaReady ? 'DB 스키마 연결됨' : 'SQL 실행 대기 중 (동기화 모드)'}
                </span>
              </div>
              <p className="text-[11px] leading-relaxed text-slate-500">
                Supabase 프로젝트(`kykzyvephrxsqozdgkco`)에 테이블 권한 및 전체 스키마를 즉시
                생성하려면 아래 SQL을 복사해 Supabase SQL Editor에서 실행하세요.
              </p>
              <button
                type="button"
                onClick={handleCopySql}
                className="w-full h-10 rounded-xl bg-[#EEF0FF] hover:bg-[#E0E4FF] text-[#4F46E5] text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>supabase/schema.sql 복사하기</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setShowSettings(false);
                onOpenOnboarding();
              }}
              className="w-full h-11 rounded-xl border border-slate-200 text-xs font-extrabold text-slate-800 hover:bg-slate-50 cursor-pointer"
            >
              인하공전 학생증 / 웹메일 다시 인증하기
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
