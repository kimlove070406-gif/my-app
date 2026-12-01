import React, { useEffect, useState } from 'react';
import { Bell, CheckCircle2, X } from 'lucide-react';
import { BottomNavBar } from './components/BottomNavBar';
import { ChatScreen } from './components/ChatScreen';
import { EnrollScreen } from './components/EnrollScreen';
import { HomeFeedScreen } from './components/HomeFeedScreen';
import { ItemDetailScreen } from './components/ItemDetailScreen';
import { MyInhaScreen } from './components/MyInhaScreen';
import { OnboardingScreen } from './components/OnboardingScreen';
import {
  INITIAL_CHAT_MESSAGES,
  INITIAL_CHAT_ROOMS,
  INITIAL_LISTINGS,
  INITIAL_PROFILE,
  INITIAL_RESERVATIONS,
  INITIAL_REVIEWS,
} from './data/seedData';
import { supabase } from './lib/supabase';
import {
  confirmChatSchedule,
  createMarketListing,
  hydrateMarketData,
  openOrCreateChatRoom,
  reserveWithEscrow,
  sendChatMessage,
  setOnboardingDoneLocally,
  toggleListingLike,
  updateRoomTradeStatus,
  verifyStudentAccount,
} from './services/marketService';
import type {
  ChatMessage,
  ChatRoom,
  EscrowReservation,
  ItemCategory,
  MarketListing,
  ScreenTab,
  StudentProfile,
  TradeReview,
} from './types/market';

export default function App() {
  const [screen, setScreen] = useState<ScreenTab>('onboarding');
  const [profile, setProfile] = useState<StudentProfile>(INITIAL_PROFILE);
  const [listings, setListings] = useState<MarketListing[]>(INITIAL_LISTINGS);
  const [likedIds, setLikedIds] = useState<string[]>([
    'aaaa5555-5555-4555-8555-555555555555',
  ]);
  const [chatRooms, setChatRooms] = useState<ChatRoom[]>(INITIAL_CHAT_ROOMS);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(INITIAL_CHAT_MESSAGES);
  const [reviews, setReviews] = useState<TradeReview[]>(INITIAL_REVIEWS);
  const [reservations, setReservations] = useState<EscrowReservation[]>(INITIAL_RESERVATIONS);
  const [selectedListingId, setSelectedListingId] = useState<string>(INITIAL_LISTINGS[4].id);
  const [activeRoomId, setActiveRoomId] = useState<string>(INITIAL_CHAT_ROOMS[0].id);
  const [selectedCategory, setSelectedCategory] = useState<ItemCategory | '전체'>('전체');
  const [schemaReady, setSchemaReady] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [showNotifications, setShowNotifications] = useState(false);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((curr) => (curr === msg ? null : curr));
    }, 3000);
  };

  useEffect(() => {
    let active = true;
    hydrateMarketData().then((data) => {
      if (!active) return;
      setProfile(data.profile);
      setListings(data.listings);
      setLikedIds(data.likedIds);
      setChatRooms(data.chatRooms);
      setChatMessages(data.chatMessages);
      setReviews(data.reviews);
      setReservations(data.reservations);
      setSchemaReady(data.schemaReady);
      if (data.chatRooms[0]) {
        setActiveRoomId(data.chatRooms[0].id);
      }
      if (data.hasCompletedOnboarding) {
        setScreen('home');
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Optional Supabase Realtime subscription when schema tables are live
  useEffect(() => {
    if (!schemaReady) return;
    const channel = supabase
      .channel('inhatc-chat-messages')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'chat_messages' },
        (payload) => {
          const newMsg = payload.new as ChatMessage;
          setChatMessages((prev) =>
            prev.some((m) => m.id === newMsg.id) ? prev : [...prev, newMsg]
          );
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [schemaReady]);

  const handleCompleteOnboarding = async (params: {
    portalId: string;
    department: string;
    admissionYear: string;
    nickname: string;
    method: 'webmail' | 'ocr';
  }) => {
    const updated = await verifyStudentAccount(params);
    setProfile(updated);
    setScreen('home');
    showToast(`${updated.department} ${updated.admission_year} 학생 인증이 완료되었습니다!`);
  };

  const handleSkipOnboarding = () => {
    setOnboardingDoneLocally();
    setScreen('home');
  };

  const handleToggleLike = async (listingId: string) => {
    const res = await toggleListingLike(listingId, profile.id);
    setLikedIds(res.likedIds);
    setListings(res.listings);
  };

  const handleOpenDetail = (listing: MarketListing) => {
    setSelectedListingId(listing.id);
    setScreen('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartChat = async (listing: MarketListing, selectedZone: string) => {
    const res = await openOrCreateChatRoom({ listing, buyer: profile, selectedZone });
    setChatRooms(res.rooms);
    setChatMessages(res.messages);
    setActiveRoomId(res.room.id);
    setScreen('chat');
  };

  const handleReserveEscrow = async (listing: MarketListing, safeZone: string) => {
    const res = await reserveWithEscrow({ listing, buyer: profile, safeZone });
    setListings(res.listings);
    setChatRooms(res.rooms);
    setChatMessages(res.messages);
    setReservations((prev) => [res.reservation, ...prev]);
    setActiveRoomId(res.room.id);
    setScreen('chat');
    showToast('인하 에스크로 안심 예약이 완료되었습니다!');
  };

  const handleSubmitListing = async (input: {
    title: string;
    description: string;
    category: ItemCategory;
    department: string;
    price: number;
    originalPrice?: number;
    isFree: boolean;
    imageUrls: string[];
    preferredLocations: string[];
    preferredTimes: string[];
  }) => {
    const created = await createMarketListing({
      ...input,
      seller: profile,
    });
    setListings((prev) => [created, ...prev]);
    setProfile((prev) => ({ ...prev, selling_count: prev.selling_count + 1 }));
    setScreen('home');
    showToast('인하공전 마켓에 새 매물이 등록되었습니다!');
  };

  const handleSendMessage = async (
    roomId: string,
    content: string,
    messageType: 'text' | 'location' | 'schedule_confirm' = 'text',
    locationName?: string
  ) => {
    const nextMsgs = await sendChatMessage({
      roomId,
      senderId: profile.id,
      content,
      messageType,
      locationName,
    });
    setChatMessages(nextMsgs);
  };

  const handleConfirmSchedule = async (roomId: string) => {
    const res = await confirmChatSchedule(roomId, profile.id);
    setChatRooms(res.rooms);
    setChatMessages(res.messages);
    showToast('공강 직거래 일정이 확정되었습니다! 15분 전 알림이 발송됩니다.');
  };

  const handleChangeTradeStatus = async (
    roomId: string,
    listingId: string,
    status: '판매중' | '예약중' | '거래완료'
  ) => {
    const res = await updateRoomTradeStatus(roomId, listingId, status);
    setChatRooms(res.rooms);
    setListings(res.listings);
    showToast(`거래 상태가 '${status}'(으)로 변경되었습니다.`);
  };

  const selectedListing =
    listings.find((l) => l.id === selectedListingId) || listings[0] || INITIAL_LISTINGS[0];

  const showNavShell = screen !== 'onboarding' && screen !== 'detail' && screen !== 'enroll';

  return (
    <div className="min-h-screen bg-[#F5F6FA] text-slate-900">
      <div className={showNavShell ? 'lg:pl-60' : ''}>
        {screen === 'onboarding' && (
          <OnboardingScreen
            initialPortalId={profile.student_id}
            initialDepartment={profile.department}
            initialYear={profile.admission_year}
            initialNickname={profile.nickname}
            onComplete={handleCompleteOnboarding}
            onSkipToMarket={handleSkipOnboarding}
          />
        )}

        {(screen === 'home' || screen === 'category') && (
          <HomeFeedScreen
            profile={profile}
            listings={listings}
            likedIds={likedIds}
            showCategoryBar={screen === 'category'}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            onToggleLike={handleToggleLike}
            onOpenDetail={handleOpenDetail}
            onOpenOnboarding={() => setScreen('onboarding')}
            onOpenProfile={() => setScreen('my')}
            onOpenNotifications={() => setShowNotifications(true)}
          />
        )}

        {screen === 'detail' && (
          <ItemDetailScreen
            listing={selectedListing}
            profile={profile}
            isLiked={likedIds.includes(selectedListing.id)}
            onBack={() => setScreen('home')}
            onToggleLike={handleToggleLike}
            onStartChat={handleStartChat}
            onReserveEscrow={handleReserveEscrow}
            onOpenProfile={() => setScreen('my')}
          />
        )}

        {screen === 'enroll' && (
          <EnrollScreen
            profile={profile}
            onClose={() => setScreen('home')}
            onSubmitListing={handleSubmitListing}
            onSaveDraftToast={showToast}
          />
        )}

        {screen === 'chat' && (
          <ChatScreen
            profile={profile}
            rooms={chatRooms}
            activeRoomId={activeRoomId}
            messages={chatMessages}
            listings={listings}
            onSelectRoom={setActiveRoomId}
            onBack={() => setScreen('home')}
            onSendMessage={handleSendMessage}
            onConfirmSchedule={handleConfirmSchedule}
            onChangeTradeStatus={handleChangeTradeStatus}
          />
        )}

        {screen === 'my' && (
          <MyInhaScreen
            profile={profile}
            listings={listings}
            reservations={reservations}
            reviews={reviews}
            schemaReady={schemaReady}
            onOpenDetail={handleOpenDetail}
            onOpenOnboarding={() => setScreen('onboarding')}
            onOpenNotifications={() => setShowNotifications(true)}
            onToast={showToast}
          />
        )}
      </div>

      {showNavShell && (
        <BottomNavBar
          activeScreen={screen}
          unreadChatCount={chatRooms.filter((r) => !r.is_confirmed).length}
          onNavigate={(tab) => {
            if (tab === 'category') {
              setScreen('category');
            } else {
              setScreen(tab);
            }
          }}
          onOpenOnboarding={() => setScreen('onboarding')}
        />
      )}

      {/* Notifications Drawer */}
      {showNotifications && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white rounded-t-3xl sm:rounded-3xl max-w-md w-full p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-extrabold text-slate-900">
                <Bell className="w-4.5 h-4.5 text-[#4F46E5]" />
                <span>캠퍼스 실시간 알림</span>
              </div>
              <button
                type="button"
                onClick={() => setShowNotifications(false)}
                className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2 text-xs">
              <div className="p-3 rounded-2xl bg-[#EEF0FF]/70 text-slate-700">
                <p className="font-extrabold text-[#4F46E5]">공강 시간 매칭 완료</p>
                <p className="mt-0.5">
                  항공운항과 23학번 학우님과 화요일 3교시 쉬는시간(11:50) 매칭이 제안되었습니다.
                </p>
              </div>
              <div className="p-3 rounded-2xl bg-[#F5F6FA] text-slate-700">
                <p className="font-extrabold text-slate-900">A+ 매너학점 혜택 적용</p>
                <p className="mt-0.5">
                  매너학점 4.35/4.50 유지로 새 매물 등록 시 실시간 학과 추천에 우선 노출됩니다.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Toast Feedback */}
      {toastMsg && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-2xl bg-slate-900/95 text-white text-xs font-bold shadow-lg flex items-center gap-2 whitespace-nowrap">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}
    </div>
  );
}
