import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  CalendarCheck,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  MapPin,
  MoreVertical,
  Navigation,
  Send,
  Sparkles,
  Zap,
} from 'lucide-react';
import { CAMPUS_SAFE_ZONES } from '../data/seedData';
import type { ChatMessage, ChatRoom, MarketListing, StudentProfile } from '../types/market';
import { formatKRW, formatKoreanTime } from '../utils/format';
import { CampusMapPreview } from './InhaEmblem';

interface ChatScreenProps {
  profile: StudentProfile;
  rooms: ChatRoom[];
  activeRoomId: string;
  messages: ChatMessage[];
  listings: MarketListing[];
  onSelectRoom: (roomId: string) => void;
  onBack: () => void;
  onSendMessage: (
    roomId: string,
    content: string,
    messageType?: 'text' | 'location' | 'schedule_confirm',
    locationName?: string
  ) => Promise<void>;
  onConfirmSchedule: (roomId: string) => Promise<void>;
  onChangeTradeStatus: (
    roomId: string,
    listingId: string,
    status: '판매중' | '예약중' | '거래완료'
  ) => Promise<void>;
}

export const ChatScreen: React.FC<ChatScreenProps> = ({
  profile,
  rooms,
  activeRoomId,
  messages,
  listings,
  onSelectRoom,
  onBack,
  onSendMessage,
  onConfirmSchedule,
  onChangeTradeStatus,
}) => {
  const [inputText, setInputText] = useState('');
  const [showStatusMenu, setShowStatusMenu] = useState(false);
  const [showLocationPicker, setShowLocationPicker] = useState(false);
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const activeRoom = rooms.find((r) => r.id === activeRoomId) || rooms[0];
  const roomMessages = activeRoom
    ? messages.filter((m) => m.room_id === activeRoom.id)
    : [];
  const linkedListing = activeRoom
    ? listings.find((l) => l.id === activeRoom.listing_id) || listings[0]
    : listings[0];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [roomMessages.length, activeRoom?.id]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRoom || !inputText.trim() || sending) return;
    const text = inputText.trim();
    setInputText('');
    setSending(true);
    try {
      await onSendMessage(activeRoom.id, text, 'text');
    } finally {
      setSending(false);
    }
  };

  const handleShareLocation = async (zoneName: string) => {
    if (!activeRoom) return;
    setShowLocationPicker(false);
    await onSendMessage(activeRoom.id, '약속 장소 공유됨', 'location', zoneName);
  };

  if (!activeRoom || !linkedListing) {
    return (
      <div className="min-h-screen bg-[#F5F6FA] flex flex-col items-center justify-center p-6 text-center">
        <p className="text-base font-bold text-slate-800">진행 중인 공강 채팅이 없어요</p>
        <button
          type="button"
          onClick={onBack}
          className="mt-4 px-5 py-2.5 rounded-xl bg-[#4F46E5] text-white text-sm font-bold cursor-pointer"
        >
          홈으로 돌아가기
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F6FA] flex flex-col pb-20 lg:pb-0">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-100">
        <div className="max-w-5xl mx-auto px-3 sm:px-4 h-13 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <button
              type="button"
              onClick={onBack}
              aria-label="뒤로 가기"
              className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-800 shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-[15px] font-extrabold text-slate-900 truncate">
              1:1 채팅 및 공강 직거래 스케줄링
            </h1>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-extrabold tabular-nums">
              A+ ({activeRoom.partner_gpa.toFixed(1)})
            </span>
            <button
              type="button"
              onClick={() => setShowStatusMenu((prev) => !prev)}
              aria-label="채팅 메뉴"
              className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-600 cursor-pointer"
            >
              <MoreVertical className="w-4.5 h-4.5" />
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 max-w-5xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12">
        {/* Desktop Room Switcher Sidebar */}
        <aside className="hidden lg:block lg:col-span-4 border-r border-slate-200/70 bg-white p-3 space-y-2">
          <p className="px-2 py-1 text-xs font-extrabold text-slate-500">
            진행 중인 공강 채팅 ({rooms.length})
          </p>
          {rooms.map((r) => {
            const roomItem = listings.find((l) => l.id === r.listing_id);
            const active = r.id === activeRoom.id;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => onSelectRoom(r.id)}
                className={`w-full text-left p-3 rounded-2xl border transition-all cursor-pointer flex items-center gap-3 ${
                  active
                    ? 'bg-[#EEF0FF]/70 border-[#4F46E5]/30'
                    : 'bg-white border-transparent hover:bg-slate-50'
                }`}
              >
                <img
                  src={r.partner_avatar_url}
                  alt={r.partner_name}
                  className="w-11 h-11 rounded-full object-cover shrink-0"
                  referrerPolicy="no-referrer"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-extrabold text-slate-900 truncate">
                      {r.partner_department.replace('과', '')} {r.partner_year} · {r.partner_name}
                    </span>
                    <span className="text-[10px] font-bold text-[#FF5A2C]">{r.trade_status}</span>
                  </div>
                  <p className="text-xs text-slate-500 truncate mt-0.5">
                    {roomItem?.title || '전공 교재 직거래'}
                  </p>
                </div>
              </button>
            );
          })}
        </aside>

        {/* Active Chat Column */}
        <div className="lg:col-span-8 flex flex-col bg-[#F5F6FA] min-h-[calc(100vh-52px)] lg:min-h-[calc(100vh-56px)]">
          {/* Pinned Item Summary Header */}
          <div className="bg-white border-b border-slate-100 px-4 py-2.5 flex items-center justify-between gap-3 relative">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={linkedListing.image_urls[0]}
                alt={linkedListing.title}
                className="w-11 h-11 rounded-xl object-cover shrink-0 border border-slate-100"
                referrerPolicy="no-referrer"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-[13.5px] font-extrabold text-slate-900 truncate">
                    {linkedListing.title}
                  </span>
                  <span className="shrink-0 px-1.5 py-0.5 rounded-md bg-amber-100 text-amber-800 text-[10px] font-extrabold">
                    {activeRoom.trade_status}
                  </span>
                </div>
                <div className="flex items-baseline gap-1.5 mt-0.5">
                  <span className="text-[14px] font-extrabold text-[#FF5A2C] tabular-nums">
                    {linkedListing.is_free ? '무료나눔' : `₩${formatKRW(linkedListing.price)}`}
                  </span>
                  {linkedListing.original_price && (
                    <span className="text-[11px] text-slate-400 line-through tabular-nums">
                      ₩{formatKRW(linkedListing.original_price)}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => setShowStatusMenu((prev) => !prev)}
                className="h-9 px-3 rounded-xl bg-[#F5F6FA] hover:bg-slate-200/70 text-xs font-bold text-slate-700 inline-flex items-center gap-1 cursor-pointer"
              >
                <span>거래 변경</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>

              {showStatusMenu && (
                <div className="absolute right-0 mt-1.5 w-32 bg-white rounded-2xl shadow-lg border border-slate-100 py-1 z-30">
                  {(['판매중', '예약중', '거래완료'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => {
                        setShowStatusMenu(false);
                        onChangeTradeStatus(activeRoom.id, linkedListing.id, st);
                      }}
                      className="w-full px-3.5 py-2 text-left text-xs font-bold text-slate-700 hover:bg-[#EEF0FF] hover:text-[#4F46E5] cursor-pointer"
                    >
                      {st}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Tip Bar */}
          <div className="bg-[#EEF0FF] px-4 py-2 flex items-center justify-center gap-1.5 text-[11.5px] font-bold text-[#4338CA]">
            <Zap className="w-3.5 h-3.5 fill-[#4F46E5] text-[#4F46E5] shrink-0" />
            <span>학우의 91%가 수업 사이 10분 공강에 1분 컷으로 직거래해요!</span>
          </div>

          {/* Scrollable Thread */}
          <div className="flex-1 px-4 py-4 space-y-4 overflow-y-auto">
            {/* Date Badge */}
            <div className="flex justify-center">
              <span className="px-3 py-1 rounded-full bg-[#E6E8F2] text-[11px] font-semibold text-slate-600">
                오늘 캠퍼스 공강 스케줄
              </span>
            </div>

            {/* Verified Student Banner Card */}
            <div className="bg-white rounded-2xl p-3.5 border border-slate-100 shadow-xs flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-4.5 h-4.5" />
              </div>
              <div className="text-xs leading-relaxed">
                <p className="font-extrabold text-slate-900">
                  인하공전 학생증 본인인증 완료
                </p>
                <p className="text-slate-500 mt-0.5">
                  상대방은 <strong className="text-slate-700">{activeRoom.partner_department} {activeRoom.partner_year}</strong> 재학생입니다. 안심하고 캠퍼스 직거래를 진행하세요.
                </p>
              </div>
            </div>

            {/* Free-Period Auto Matching Card */}
            <div className="bg-white rounded-3xl p-4 border border-slate-100 shadow-xs space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-[13.5px] font-extrabold text-slate-900">
                  <Clock className="w-4 h-4 text-[#4F46E5]" />
                  <span>공강 시간 자동 매칭 결과</span>
                </div>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10.5px] font-extrabold">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <span>실시간 학적 연동</span>
                </span>
              </div>

              <div className="rounded-2xl bg-[#ECFDF5] border border-emerald-100 p-3.5 space-y-2.5">
                <div className="flex items-start gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div className="text-xs leading-relaxed">
                    <p className="font-extrabold text-emerald-900">
                      {activeRoom.matched_slot} 둘 다 공강!
                    </p>
                    <p className="text-emerald-800/85 mt-0.5">
                      서로 이동 동선 3분 이내로 최적의 거래 타이밍입니다.
                    </p>
                  </div>
                </div>

                <div className="rounded-xl bg-white px-3 py-2 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                  <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>{activeRoom.matched_location}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onConfirmSchedule(activeRoom.id)}
                className={`w-full h-12 rounded-2xl font-extrabold text-[13.5px] flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  activeRoom.is_confirmed
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-[#FF5A2C] hover:bg-[#F04C1F] text-white shadow-[0_6px_18px_rgba(255,90,44,0.25)]'
                }`}
              >
                <Check className="w-4 h-4 stroke-[2.5]" />
                <span>
                  {activeRoom.is_confirmed
                    ? '공강 직거래 일정 확정 완료'
                    : '이 일정으로 직거래 확정하기'}
                </span>
              </button>

              <p className="flex items-center justify-center gap-1 text-[11px] text-slate-400">
                <Bell className="w-3 h-3" />
                <span>약속 15분 전 리마인드 푸시 발송 · 노쇼 시 매너학점 감점</span>
              </p>
            </div>

            {/* Messages */}
            <div className="space-y-3">
              {roomMessages.map((msg) => {
                const isMe = msg.sender_role === 'me' || msg.sender_id === profile.id;

                if (msg.message_type === 'location') {
                  return (
                    <div key={msg.id} className="flex justify-end items-end gap-1.5">
                      <div className="text-[10.5px] text-slate-400 text-right tabular-nums">
                        {!msg.is_read && (
                          <span className="block font-extrabold text-[#4F46E5]">1</span>
                        )}
                        <span>{formatKoreanTime(msg.created_at)}</span>
                      </div>
                      <div className="w-60 sm:w-64 bg-white rounded-2xl p-2.5 border border-slate-100 shadow-xs space-y-2">
                        <CampusMapPreview locationLabel={msg.location_name || '7호관 1층 로비'} />
                        <div className="flex items-center justify-between px-1">
                          <span className="text-xs font-bold text-slate-800">{msg.content}</span>
                          <Navigation className="w-3.5 h-3.5 text-[#4F46E5]" />
                        </div>
                      </div>
                    </div>
                  );
                }

                if (msg.message_type === 'schedule_confirm') {
                  return (
                    <div key={msg.id} className="flex justify-center">
                      <div className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-[#EEF0FF] text-[#4338CA] text-xs font-bold">
                        <CalendarCheck className="w-3.5 h-3.5 shrink-0" />
                        <span>{msg.content}</span>
                      </div>
                    </div>
                  );
                }

                if (!isMe) {
                  return (
                    <div key={msg.id} className="flex items-start gap-2.5">
                      <img
                        src={activeRoom.partner_avatar_url}
                        alt={activeRoom.partner_name}
                        className="w-9 h-9 rounded-full object-cover shrink-0 mt-0.5"
                        referrerPolicy="no-referrer"
                      />
                      <div className="space-y-1 max-w-[75%]">
                        <span className="text-[11px] font-bold text-slate-600 block">
                          {activeRoom.partner_department.replace('과', '')} {activeRoom.partner_year}
                        </span>
                        <div className="flex items-end gap-1.5">
                          <div className="bg-white rounded-2xl rounded-tl-sm px-3.5 py-2.5 text-[13px] leading-relaxed text-slate-800 shadow-xs border border-slate-100">
                            {msg.content}
                          </div>
                          <span className="text-[10.5px] text-slate-400 shrink-0 tabular-nums">
                            {formatKoreanTime(msg.created_at)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                }

                return (
                  <div key={msg.id} className="flex justify-end items-end gap-1.5">
                    <div className="text-[10.5px] text-slate-400 text-right shrink-0 tabular-nums">
                      {!msg.is_read && (
                        <span className="block font-extrabold text-[#4F46E5]">1</span>
                      )}
                      <span>{formatKoreanTime(msg.created_at)}</span>
                    </div>
                    <div className="max-w-[75%] bg-[#5244E8] text-white rounded-2xl rounded-tr-sm px-3.5 py-2.5 text-[13px] leading-relaxed shadow-xs">
                      {msg.content}
                    </div>
                  </div>
                );
              })}
            </div>

            <div ref={bottomRef} />
          </div>

          {/* Quick Location Share Drawer */}
          {showLocationPicker && (
            <div className="bg-white border-t border-slate-200 px-4 py-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-slate-800">
                  캠퍼스 약속 장소 지도 카드 보내기
                </span>
                <button
                  type="button"
                  onClick={() => setShowLocationPicker(false)}
                  className="text-xs text-slate-400 cursor-pointer"
                >
                  닫기
                </button>
              </div>
              <div className="flex gap-2 overflow-x-auto no-scrollbar">
                {CAMPUS_SAFE_ZONES.map((z) => (
                  <button
                    key={z.id}
                    type="button"
                    onClick={() => handleShareLocation(z.name)}
                    className="shrink-0 px-3 py-2 rounded-xl bg-[#EEF0FF] text-[#4F46E5] text-xs font-bold hover:bg-[#E0E4FF] cursor-pointer"
                  >
                    📍 {z.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Bottom Message Composer */}
          <form
            onSubmit={handleSend}
            className="sticky bottom-16 lg:bottom-0 bg-white border-t border-slate-200/80 px-3 py-2.5 flex items-center gap-2"
          >
            <button
              type="button"
              onClick={() => setShowLocationPicker((prev) => !prev)}
              aria-label="약속 장소 및 일정 공유"
              className="w-10 h-10 rounded-xl bg-[#EEF0FF] text-[#4F46E5] flex items-center justify-center shrink-0 hover:bg-[#E0E4FF] cursor-pointer"
            >
              <CalendarCheck className="w-5 h-5" />
            </button>
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="공강 시간 직거래 약속을 잡아보세요.."
              className="flex-1 h-10 px-4 rounded-full bg-[#F5F6FA] border border-slate-200/70 text-[13px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#4F46E5] focus:bg-white"
            />
            <button
              type="submit"
              disabled={!inputText.trim() || sending}
              aria-label="전송"
              className="w-10 h-10 rounded-full bg-[#FF5A2C] hover:bg-[#F04C1F] text-white flex items-center justify-center shrink-0 shadow-sm cursor-pointer disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
