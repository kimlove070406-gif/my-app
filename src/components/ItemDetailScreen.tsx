import React, { useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Flame,
  GraduationCap,
  Heart,
  Image as ImageIcon,
  Lock,
  MapPin,
  MessageCircle,
  Pencil,
  Shield,
  Timer,
  Zap,
} from 'lucide-react';
import { CAMPUS_SAFE_ZONES } from '../data/seedData';
import type { MarketListing, StudentProfile } from '../types/market';
import { calcDiscountRate, formatKRW, formatTimeAgo } from '../utils/format';
import { InhaEmblem } from './InhaEmblem';

interface ItemDetailScreenProps {
  listing: MarketListing;
  profile: StudentProfile;
  isLiked: boolean;
  onBack: () => void;
  onToggleLike: (listingId: string) => void;
  onStartChat: (listing: MarketListing, selectedZone: string) => Promise<void>;
  onReserveEscrow: (listing: MarketListing, selectedZone: string) => Promise<void>;
  onOpenProfile: () => void;
}

export const ItemDetailScreen: React.FC<ItemDetailScreenProps> = ({
  listing,
  profile,
  isLiked,
  onBack,
  onToggleLike,
  onStartChat,
  onReserveEscrow,
  onOpenProfile,
}) => {
  const [selectedZone, setSelectedZone] = useState(CAMPUS_SAFE_ZONES[0].name);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [reserving, setReserving] = useState(false);

  const discount = calcDiscountRate(listing.price, listing.original_price);
  const images = listing.image_urls.length > 0 ? listing.image_urls : ['/src/assets/images/aviation_textbook_notes_1796097511209.jpg'];

  const handleReserve = async () => {
    setReserving(true);
    try {
      await onReserveEscrow(listing, selectedZone);
    } finally {
      setReserving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F6FA] pb-28">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-5xl mx-auto px-4 h-13 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onBack}
              aria-label="뒤로 가기"
              className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-800 cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <InhaEmblem size={24} />
            <span className="text-[15px] font-extrabold text-slate-900">Item Detail</span>
          </div>

          <button
            type="button"
            onClick={onOpenProfile}
            className="w-8 h-8 rounded-full overflow-hidden ring-2 ring-[#4F46E5]/15 cursor-pointer"
          >
            <img
              src={profile.avatar_url}
              alt={profile.nickname}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto lg:px-4 lg:pt-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
          {/* Left Column: Image + Seller + Safe Zones */}
          <div className="lg:col-span-7 space-y-3.5">
            {/* Hero Product Photo */}
            <div className="relative aspect-[4/3] bg-slate-200 lg:rounded-3xl overflow-hidden">
              <img
                src={images[activeImageIdx]}
                alt={listing.title}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              {listing.is_verified_textbook && (
                <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/95 backdrop-blur-xs shadow-sm inline-flex items-center gap-1.5 text-xs font-bold text-slate-800">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  <span>인하공전 인증 전공교재</span>
                </div>
              )}
              <button
                type="button"
                onClick={() => setActiveImageIdx((prev) => (prev + 1) % images.length)}
                className="absolute bottom-3 right-3 px-2.5 py-1 rounded-lg bg-black/60 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer tabular-nums"
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>
                  {activeImageIdx + 1} / {images.length}
                </span>
              </button>
            </div>

            {/* Seller Card */}
            <div className="mx-3 lg:mx-0 bg-white rounded-2xl p-4 border border-slate-100 shadow-xs flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative w-12 h-12 shrink-0">
                  <img
                    src={listing.seller_avatar_url}
                    alt={listing.seller_name}
                    className="w-full h-full rounded-full object-cover border border-slate-100"
                    referrerPolicy="no-referrer"
                  />
                  <span className="absolute -bottom-0.5 -right-0.5 w-4.5 h-4.5 rounded-full bg-emerald-500 text-white flex items-center justify-center ring-2 ring-white">
                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                  </span>
                </div>
                <div className="min-w-0">
                  <p className="text-[14.5px] font-extrabold text-slate-900 truncate">
                    {listing.seller_department.replace('과', '')} {listing.seller_year}{' '}
                    {listing.seller_name}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    거래 {listing.seller_trade_count}회 · 평균 응답 5분 이내
                  </p>
                </div>
              </div>

              <div className="shrink-0 text-right">
                <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EEF0FF] text-[#4F46E5] text-xs font-extrabold tabular-nums">
                  <GraduationCap className="w-3.5 h-3.5" />
                  <span>학점 {listing.seller_manner_gpa.toFixed(1)} / 4.5</span>
                </div>
                <p className="text-[11px] font-bold text-[#4F46E5] mt-1">A+ 우수학우</p>
              </div>
            </div>

            {/* Mobile Item Info sits here naturally; on Desktop sits in Right Column */}
            <div className="lg:hidden mx-3">
              <ItemDetailInfoBlock listing={listing} discount={discount} />
            </div>

            {/* Campus Safe Trade Zone Selector */}
            <div className="mx-3 lg:mx-0 bg-white rounded-3xl p-4 sm:p-5 border border-slate-100 shadow-xs space-y-3">
              <div className="flex items-center gap-1.5 text-[15px] font-extrabold text-slate-900">
                <MapPin className="w-4 h-4 text-[#4F46E5]" />
                <span>캠퍼스 지정 안전거래 구역 선택</span>
              </div>

              <div className="rounded-xl bg-[#EEF0FF]/70 px-3.5 py-2.5 flex items-center gap-2 text-xs text-[#4338CA] font-medium">
                <Shield className="w-4 h-4 shrink-0" />
                <span>
                  인하공전 학생지원팀 인증 구역 · CCTV 24시간 완비 및 외부인 통제 구역
                </span>
              </div>

              <div className="space-y-2">
                {CAMPUS_SAFE_ZONES.map((zone) => {
                  const selected = selectedZone === zone.name;
                  return (
                    <button
                      key={zone.id}
                      type="button"
                      onClick={() => setSelectedZone(zone.name)}
                      className={`w-full min-h-[48px] px-3.5 py-2.5 rounded-2xl border flex items-center justify-between gap-2 transition-all cursor-pointer ${
                        selected
                          ? 'bg-[#F5F6FF] border-[#4F46E5] shadow-xs'
                          : 'bg-white border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border ${
                            selected
                              ? 'bg-[#4F46E5] border-[#4F46E5] text-white'
                              : 'border-slate-300 bg-white'
                          }`}
                        >
                          {selected && <Check className="w-3 h-3 stroke-[3]" />}
                        </span>
                        <span
                          className={`text-[13px] truncate ${
                            selected ? 'font-bold text-slate-900' : 'font-medium text-slate-700'
                          }`}
                        >
                          {zone.name}
                        </span>
                      </div>

                      <span
                        className={`shrink-0 px-2 py-0.5 rounded-md text-[10.5px] font-bold ${
                          selected
                            ? 'bg-white text-[#4F46E5] border border-[#4F46E5]/20'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {zone.tag}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column on Desktop: Info + Escrow */}
          <div className="lg:col-span-5 space-y-3.5 mx-3 lg:mx-0">
            <div className="hidden lg:block">
              <ItemDetailInfoBlock listing={listing} discount={discount} />
            </div>

            {/* Inha Escrow Notice */}
            <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-100 shadow-xs flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-[#EEF0FF] text-[#4F46E5] flex items-center justify-center shrink-0">
                <Lock className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-[14px] font-extrabold text-slate-900">
                    인하 에스크로 안심 보호
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-[10.5px] font-extrabold">
                    0원 수수료
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-slate-500">
                  현장에서 물건 실물을 확인한 후 &apos;인수완료&apos;를 누를 때까지 대금이 안전하게
                  보관됩니다. 결제 즉시 판매자에게 거래 예약이 전달됩니다.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Sticky Bottom CTA Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/80">
        <div className="max-w-5xl mx-auto px-4 h-18 flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onToggleLike(listing.id)}
            className="w-14 h-12 rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 flex flex-col items-center justify-center cursor-pointer shrink-0"
          >
            <Heart
              className={`w-4.5 h-4.5 ${
                isLiked ? 'fill-[#FF5A2C] text-[#FF5A2C]' : 'text-slate-600'
              }`}
            />
            <span className="text-[10px] font-bold text-slate-600 tabular-nums">
              {listing.likes_count}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onStartChat(listing, selectedZone)}
            className="w-20 h-12 rounded-2xl border border-slate-200 bg-[#F5F6FA] hover:bg-slate-100 flex flex-col items-center justify-center text-slate-800 cursor-pointer shrink-0"
          >
            <MessageCircle className="w-4.5 h-4.5" />
            <span className="text-[11px] font-bold mt-0.5">채팅</span>
          </button>

          <button
            type="button"
            disabled={reserving || listing.status === 'sold'}
            onClick={handleReserve}
            className="flex-1 h-12 rounded-2xl bg-[#FF5A2C] hover:bg-[#F04C1F] active:scale-[0.99] text-white font-extrabold text-[14.5px] shadow-[0_6px_20px_rgba(255,90,44,0.28)] flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-60"
          >
            <Zap className="w-4 h-4 fill-white" />
            <span>
              {listing.status === 'sold'
                ? '거래가 완료된 매물입니다'
                : reserving
                  ? '예약 처리 중...'
                  : listing.is_free
                    ? '공강 무료나눔 예약'
                    : `공강 직거래 예약 (₩${formatKRW(listing.price)})`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};

const ItemDetailInfoBlock: React.FC<{
  listing: MarketListing;
  discount: number | null;
}> = ({ listing, discount }) => (
  <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-100 shadow-xs space-y-3.5">
    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF0EB] text-[#FF5A2C] text-xs font-extrabold">
      <Flame className="w-3.5 h-3.5 fill-[#FF5A2C]" />
      <span>현재 같은 과 학우 {listing.cart_count}명이 장바구니에 담아둠</span>
    </div>

    <div className="space-y-1.5">
      <h1 className="text-[19px] sm:text-xl font-extrabold text-slate-900 leading-snug">
        {listing.title}
      </h1>
      <div className="flex items-center gap-1.5 text-xs text-slate-500 flex-wrap">
        <span>{listing.department} 전공</span>
        <span>·</span>
        <span>{formatTimeAgo(listing.created_at)} 등록</span>
        <span>·</span>
        <span className="inline-flex items-center gap-1 font-bold text-emerald-600">
          <Pencil className="w-3 h-3" />
          {listing.condition_label}
        </span>
      </div>
    </div>

    <div className="flex items-baseline justify-between gap-2">
      <div className="flex items-baseline gap-2">
        <span className="text-2xl font-extrabold text-slate-900 tabular-nums">
          {listing.is_free ? '무료나눔' : `₩${formatKRW(listing.price)}`}
        </span>
        {listing.original_price && listing.original_price > listing.price && (
          <span className="text-xs text-slate-400 line-through tabular-nums">
            정가 {formatKRW(listing.original_price)}원
          </span>
        )}
      </div>
      {discount !== null && (
        <span className="text-sm font-extrabold text-[#FF5A2C] tabular-nums">-{discount}%</span>
      )}
    </div>

    <div className="rounded-2xl bg-[#F5F6FA] p-3.5 text-[13px] leading-relaxed text-slate-700">
      {listing.description}
    </div>

    <div className="grid grid-cols-3 gap-2">
      <div className="rounded-2xl border border-slate-100 bg-[#FAFBFD] py-2.5 px-2 text-center space-y-1">
        <ClipboardCheck className="w-4 h-4 mx-auto text-[#4F46E5]" />
        <p className="text-[11px] font-bold text-slate-700">
          {listing.has_notes ? '필기노트 동봉' : '실물 검수 완료'}
        </p>
      </div>
      <div className="rounded-2xl border border-slate-100 bg-[#FAFBFD] py-2.5 px-2 text-center space-y-1">
        <BadgeCheck className="w-4 h-4 mx-auto text-emerald-500" />
        <p className="text-[11px] font-bold text-slate-700">학생증 인증</p>
      </div>
      <div className="rounded-2xl border border-slate-100 bg-[#FAFBFD] py-2.5 px-2 text-center space-y-1">
        <Timer className="w-4 h-4 mx-auto text-[#FF5A2C]" />
        <p className="text-[11px] font-bold text-slate-700">오늘 즉시 거래</p>
      </div>
    </div>
  </div>
);
