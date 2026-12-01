import {
  INITIAL_CHAT_MESSAGES,
  INITIAL_CHAT_ROOMS,
  INITIAL_LISTINGS,
  INITIAL_PROFILE,
  INITIAL_RESERVATIONS,
  INITIAL_REVIEWS,
  DEFAULT_AVATAR,
} from '../data/seedData';
import { supabase } from '../lib/supabase';
import type {
  ChatMessage,
  ChatRoom,
  EscrowReservation,
  ItemCategory,
  ListingStatus,
  MarketListing,
  StudentProfile,
  TradeReview,
} from '../types/market';

const STORAGE_KEY = 'inhatc_market_state_v1';

interface LocalState {
  profile: StudentProfile;
  listings: MarketListing[];
  likedIds: string[];
  chatRooms: ChatRoom[];
  chatMessages: ChatMessage[];
  reviews: TradeReview[];
  reservations: EscrowReservation[];
  hasCompletedOnboarding: boolean;
}

function readLocalState(): LocalState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as LocalState;
    }
  } catch {
    // ignore corrupted storage
  }
  return {
    profile: INITIAL_PROFILE,
    listings: INITIAL_LISTINGS,
    likedIds: ['aaaa5555-5555-4555-8555-555555555555'],
    chatRooms: INITIAL_CHAT_ROOMS,
    chatMessages: INITIAL_CHAT_MESSAGES,
    reviews: INITIAL_REVIEWS,
    reservations: INITIAL_RESERVATIONS,
    hasCompletedOnboarding: false,
  };
}

function writeLocalState(next: LocalState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore quota errors
  }
}

export interface HydratedMarketData extends LocalState {
  supabaseConnected: boolean;
  schemaReady: boolean;
}

export async function hydrateMarketData(): Promise<HydratedMarketData> {
  const local = readLocalState();
  let schemaReady = false;
  let supabaseConnected = false;

  try {
    // Check live Supabase Auth session
    const { data: sessionData } = await supabase.auth.getSession();
    supabaseConnected = true;
    const authUser = sessionData.session?.user;

    if (authUser) {
      const meta = (authUser.user_metadata || {}) as Record<string, string>;
      local.profile = {
        ...local.profile,
        id: authUser.id,
        email: authUser.email || local.profile.email,
        nickname: meta.nickname || local.profile.nickname,
        department: meta.department || local.profile.department,
        admission_year: meta.admission_year || local.profile.admission_year,
        student_id: meta.student_id || local.profile.student_id,
      };
      local.hasCompletedOnboarding = true;
    }

    // Attempt to read live listings table
    const { data: dbListings, error: listingsErr } = await supabase
      .from('listings')
      .select('*')
      .order('created_at', { ascending: false });

    if (!listingsErr && Array.isArray(dbListings)) {
      schemaReady = true;
      if (dbListings.length === 0) {
        // Seed initial listings cleanly into live Supabase DB
        await supabase.from('profiles').upsert(local.profile, { onConflict: 'id' });
        await supabase.from('listings').upsert(INITIAL_LISTINGS, { onConflict: 'id' });
        await supabase.from('chat_rooms').upsert(INITIAL_CHAT_ROOMS, { onConflict: 'id' });
        await supabase.from('chat_messages').upsert(INITIAL_CHAT_MESSAGES, { onConflict: 'id' });
        await supabase.from('reviews').upsert(INITIAL_REVIEWS, { onConflict: 'id' });
      } else {
        local.listings = dbListings as MarketListing[];
      }

      const [roomsRes, msgsRes, reviewsRes, likesRes, reservationsRes] = await Promise.all([
        supabase.from('chat_rooms').select('*').order('updated_at', { ascending: false }),
        supabase.from('chat_messages').select('*').order('created_at', { ascending: true }),
        supabase.from('reviews').select('*').order('created_at', { ascending: false }),
        supabase.from('listing_likes').select('listing_id').eq('user_id', local.profile.id),
        supabase.from('escrow_reservations').select('*').order('created_at', { ascending: false }),
      ]);

      if (!roomsRes.error && Array.isArray(roomsRes.data) && roomsRes.data.length > 0) {
        local.chatRooms = roomsRes.data as ChatRoom[];
      }
      if (!msgsRes.error && Array.isArray(msgsRes.data) && msgsRes.data.length > 0) {
        local.chatMessages = msgsRes.data as ChatMessage[];
      }
      if (!reviewsRes.error && Array.isArray(reviewsRes.data) && reviewsRes.data.length > 0) {
        local.reviews = reviewsRes.data as TradeReview[];
      }
      if (!likesRes.error && Array.isArray(likesRes.data)) {
        local.likedIds = likesRes.data.map((r: { listing_id: string }) => r.listing_id);
      }
      if (!reservationsRes.error && Array.isArray(reservationsRes.data)) {
        local.reservations = reservationsRes.data as EscrowReservation[];
      }
    }
  } catch {
    // Keep local state resilient if network or RLS blocks
  }

  writeLocalState(local);
  return {
    ...local,
    supabaseConnected,
    schemaReady,
  };
}

export async function verifyStudentAccount(params: {
  portalId: string;
  department: string;
  admissionYear: string;
  nickname: string;
  method: 'webmail' | 'ocr';
}): Promise<StudentProfile> {
  const cleanId = params.portalId.trim().replace(/@itc\.ac\.kr$/i, '') || '202344012';
  const email = `${cleanId.toLowerCase()}@itc.ac.kr`;
  const password = `InhaTC_${cleanId}_Verified!`;

  const state = readLocalState();
  let userId = state.profile.id;

  try {
    // Try real Supabase Auth signIn first, then signUp if new
    const { data: signInData, error: signInErr } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (signInErr) {
      const { data: signUpData } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            nickname: params.nickname,
            department: params.department,
            admission_year: params.admissionYear,
            student_id: cleanId,
            verification_method: params.method,
          },
        },
      });
      if (signUpData.user?.id) {
        userId = signUpData.user.id;
      }
    } else if (signInData.user?.id) {
      userId = signInData.user.id;
      await supabase.auth.updateUser({
        data: {
          nickname: params.nickname,
          department: params.department,
          admission_year: params.admissionYear,
          student_id: cleanId,
          verification_method: params.method,
        },
      });
    }
  } catch {
    // Fallback to local profile if auth rate-limited
  }

  const updatedProfile: StudentProfile = {
    ...state.profile,
    id: userId,
    email,
    nickname: params.nickname || '인하컴퓨터',
    department: params.department,
    admission_year: params.admissionYear,
    student_id: cleanId,
    verified: true,
    verification_method: params.method,
    avatar_url: state.profile.avatar_url || DEFAULT_AVATAR,
  };

  try {
    await supabase.from('profiles').upsert(updatedProfile, { onConflict: 'id' });
  } catch {
    // ignore if table not granted yet
  }

  writeLocalState({
    ...state,
    profile: updatedProfile,
    hasCompletedOnboarding: true,
  });

  return updatedProfile;
}

export function setOnboardingDoneLocally(): void {
  const state = readLocalState();
  writeLocalState({ ...state, hasCompletedOnboarding: true });
}

export async function createMarketListing(input: {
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
  seller: StudentProfile;
}): Promise<MarketListing> {
  const state = readLocalState();
  const newListing: MarketListing = {
    id: crypto.randomUUID(),
    seller_id: input.seller.id,
    seller_name: input.seller.nickname,
    seller_department: input.seller.department,
    seller_year: input.seller.admission_year,
    seller_manner_gpa: input.seller.manner_gpa,
    seller_trade_count: input.seller.completed_count,
    seller_avatar_url: input.seller.avatar_url,
    title: input.title,
    description: input.description,
    category: input.category,
    department: input.department,
    price: input.isFree ? 0 : input.price,
    original_price: input.originalPrice || null,
    is_free: input.isFree,
    condition_label: '상태 최상',
    status: 'selling',
    urgent_label: input.isFree ? '무료나눔' : null,
    image_urls:
      input.imageUrls.length > 0
        ? input.imageUrls
        : ['/src/assets/images/cs_programming_laptop_1796097513687.jpg'],
    preferred_locations: input.preferredLocations,
    preferred_times: input.preferredTimes,
    quick_location_label: `${input.preferredLocations[0] || '7호관 앞'} 직거래`,
    has_notes: input.title.includes('필기') || input.description.includes('필기'),
    is_verified_textbook: input.category === '전공 서적',
    instant_trade_today: true,
    cart_count: 1,
    likes_count: 0,
    chats_count: 0,
    created_at: new Date().toISOString(),
  };

  try {
    await supabase.from('listings').insert(newListing);
    await supabase
      .from('profiles')
      .update({ selling_count: input.seller.selling_count + 1 })
      .eq('id', input.seller.id);
  } catch {
    // persisted locally below
  }

  const nextProfile = {
    ...state.profile,
    selling_count: state.profile.selling_count + 1,
  };

  writeLocalState({
    ...state,
    profile: nextProfile,
    listings: [newListing, ...state.listings],
  });

  return newListing;
}

export async function toggleListingLike(
  listingId: string,
  userId: string
): Promise<{ likedIds: string[]; listings: MarketListing[] }> {
  const state = readLocalState();
  const currentlyLiked = state.likedIds.includes(listingId);
  const nextLikedIds = currentlyLiked
    ? state.likedIds.filter((id) => id !== listingId)
    : [...state.likedIds, listingId];

  const nextListings = state.listings.map((item) => {
    if (item.id !== listingId) return item;
    return {
      ...item,
      likes_count: Math.max(0, item.likes_count + (currentlyLiked ? -1 : 1)),
    };
  });

  try {
    if (currentlyLiked) {
      await supabase
        .from('listing_likes')
        .delete()
        .eq('listing_id', listingId)
        .eq('user_id', userId);
    } else {
      await supabase.from('listing_likes').insert({ listing_id: listingId, user_id: userId });
    }
    const updated = nextListings.find((i) => i.id === listingId);
    if (updated) {
      await supabase
        .from('listings')
        .update({ likes_count: updated.likes_count })
        .eq('id', listingId);
    }
  } catch {
    // synced locally
  }

  writeLocalState({ ...state, likedIds: nextLikedIds, listings: nextListings });
  return { likedIds: nextLikedIds, listings: nextListings };
}

export async function openOrCreateChatRoom(params: {
  listing: MarketListing;
  buyer: StudentProfile;
  selectedZone: string;
}): Promise<{ room: ChatRoom; rooms: ChatRoom[]; messages: ChatMessage[] }> {
  const state = readLocalState();
  const existing = state.chatRooms.find((r) => r.listing_id === params.listing.id);
  if (existing) {
    const updatedRoom = { ...existing, matched_location: params.selectedZone };
    const nextRooms = state.chatRooms.map((r) => (r.id === existing.id ? updatedRoom : r));
    writeLocalState({ ...state, chatRooms: nextRooms });
    return { room: updatedRoom, rooms: nextRooms, messages: state.chatMessages };
  }

  const newRoom: ChatRoom = {
    id: crypto.randomUUID(),
    listing_id: params.listing.id,
    buyer_id: params.buyer.id,
    seller_id: params.listing.seller_id,
    partner_name: params.listing.seller_name,
    partner_department: params.listing.seller_department,
    partner_year: params.listing.seller_year,
    partner_gpa: params.listing.seller_manner_gpa,
    partner_avatar_url: params.listing.seller_avatar_url,
    matched_slot:
      params.listing.preferred_times[0] || '화요일 3교시 쉬는시간 (11:50 ~ 12:15)',
    matched_location: params.selectedZone || '인하공전 7호관 종합실습관 1층 로비 자판기 앞',
    is_confirmed: false,
    trade_status: params.listing.status === 'reserved' ? '예약중' : '판매중',
    updated_at: new Date().toISOString(),
  };

  const welcomeMessage: ChatMessage = {
    id: crypto.randomUUID(),
    room_id: newRoom.id,
    sender_id: params.listing.seller_id,
    sender_role: 'partner',
    content: `안녕하세요! '${params.listing.title}' 관심 가져주셔서 감사해요. 공강 시간에 ${params.selectedZone}에서 직거래 가능해요 :)`,
    message_type: 'text',
    location_name: null,
    is_read: true,
    created_at: new Date().toISOString(),
  };

  try {
    await supabase.from('chat_rooms').insert(newRoom);
    await supabase.from('chat_messages').insert(welcomeMessage);
  } catch {
    // local sync
  }

  const nextRooms = [newRoom, ...state.chatRooms];
  const nextMessages = [...state.chatMessages, welcomeMessage];
  writeLocalState({ ...state, chatRooms: nextRooms, chatMessages: nextMessages });
  return { room: newRoom, rooms: nextRooms, messages: nextMessages };
}

export async function reserveWithEscrow(params: {
  listing: MarketListing;
  buyer: StudentProfile;
  safeZone: string;
}): Promise<{
  reservation: EscrowReservation;
  room: ChatRoom;
  listings: MarketListing[];
  rooms: ChatRoom[];
  messages: ChatMessage[];
}> {
  const { room, rooms, messages } = await openOrCreateChatRoom({
    listing: params.listing,
    buyer: params.buyer,
    selectedZone: params.safeZone,
  });

  const state = readLocalState();
  const reservation: EscrowReservation = {
    id: crypto.randomUUID(),
    listing_id: params.listing.id,
    buyer_id: params.buyer.id,
    seller_id: params.listing.seller_id,
    amount: params.listing.price,
    safe_zone: params.safeZone,
    status: 'reserved',
    created_at: new Date().toISOString(),
  };

  const reserveMsg: ChatMessage = {
    id: crypto.randomUUID(),
    room_id: room.id,
    sender_id: params.buyer.id,
    sender_role: 'me',
    content: `인하 에스크로 안심 예약을 완료했습니다! (${params.safeZone} · ₩${params.listing.price.toLocaleString('ko-KR')})`,
    message_type: 'schedule_confirm',
    location_name: params.safeZone,
    is_read: false,
    created_at: new Date().toISOString(),
  };

  const nextListings = state.listings.map((item) =>
    item.id === params.listing.id
      ? { ...item, status: 'reserved' as ListingStatus, urgent_label: '예약중' }
      : item
  );
  const nextRooms = rooms.map((r) =>
    r.id === room.id ? { ...r, trade_status: '예약중' as const } : r
  );
  const nextMessages = [...messages, reserveMsg];
  const nextReservations = [reservation, ...state.reservations];

  try {
    await supabase.from('escrow_reservations').insert(reservation);
    await supabase
      .from('listings')
      .update({ status: 'reserved', urgent_label: '예약중' })
      .eq('id', params.listing.id);
    await supabase.from('chat_rooms').update({ trade_status: '예약중' }).eq('id', room.id);
    await supabase.from('chat_messages').insert(reserveMsg);
  } catch {
    // local sync
  }

  writeLocalState({
    ...state,
    listings: nextListings,
    chatRooms: nextRooms,
    chatMessages: nextMessages,
    reservations: nextReservations,
  });

  return {
    reservation,
    room: { ...room, trade_status: '예약중' },
    listings: nextListings,
    rooms: nextRooms,
    messages: nextMessages,
  };
}

export async function sendChatMessage(params: {
  roomId: string;
  senderId: string;
  content: string;
  messageType?: 'text' | 'location' | 'schedule_confirm';
  locationName?: string;
}): Promise<ChatMessage[]> {
  const state = readLocalState();
  const msg: ChatMessage = {
    id: crypto.randomUUID(),
    room_id: params.roomId,
    sender_id: params.senderId,
    sender_role: 'me',
    content: params.content,
    message_type: params.messageType || 'text',
    location_name: params.locationName || null,
    is_read: false,
    created_at: new Date().toISOString(),
  };

  try {
    await supabase.from('chat_messages').insert(msg);
    await supabase
      .from('chat_rooms')
      .update({ updated_at: new Date().toISOString() })
      .eq('id', params.roomId);
  } catch {
    // local sync
  }

  const nextMessages = [...state.chatMessages, msg];
  writeLocalState({ ...state, chatMessages: nextMessages });
  return nextMessages;
}

export async function confirmChatSchedule(roomId: string, senderId: string): Promise<{
  rooms: ChatRoom[];
  messages: ChatMessage[];
}> {
  const state = readLocalState();
  const targetRoom = state.chatRooms.find((r) => r.id === roomId);
  const nextRooms = state.chatRooms.map((r) =>
    r.id === roomId ? { ...r, is_confirmed: true, trade_status: '예약중' as const } : r
  );

  const confirmMsg: ChatMessage = {
    id: crypto.randomUUID(),
    room_id: roomId,
    sender_id: senderId,
    sender_role: 'me',
    content: targetRoom
      ? `공강 직거래 일정 확정! (${targetRoom.matched_slot} · ${targetRoom.matched_location})`
      : '공강 직거래 일정이 확정되었습니다!',
    message_type: 'schedule_confirm',
    location_name: targetRoom?.matched_location || '7호관 1층 로비',
    is_read: false,
    created_at: new Date().toISOString(),
  };

  try {
    await supabase
      .from('chat_rooms')
      .update({ is_confirmed: true, trade_status: '예약중' })
      .eq('id', roomId);
    await supabase.from('chat_messages').insert(confirmMsg);
  } catch {
    // local sync
  }

  const nextMessages = [...state.chatMessages, confirmMsg];
  writeLocalState({ ...state, chatRooms: nextRooms, chatMessages: nextMessages });
  return { rooms: nextRooms, messages: nextMessages };
}

export async function updateRoomTradeStatus(
  roomId: string,
  listingId: string,
  tradeStatus: '판매중' | '예약중' | '거래완료'
): Promise<{ rooms: ChatRoom[]; listings: MarketListing[] }> {
  const state = readLocalState();
  const listingStatus: ListingStatus =
    tradeStatus === '판매중' ? 'selling' : tradeStatus === '예약중' ? 'reserved' : 'sold';

  const nextRooms = state.chatRooms.map((r) =>
    r.id === roomId ? { ...r, trade_status: tradeStatus } : r
  );
  const nextListings = state.listings.map((item) =>
    item.id === listingId
      ? {
          ...item,
          status: listingStatus,
          urgent_label:
            listingStatus === 'reserved'
              ? '예약중'
              : listingStatus === 'sold'
                ? '거래완료'
                : null,
        }
      : item
  );

  try {
    await supabase.from('chat_rooms').update({ trade_status: tradeStatus }).eq('id', roomId);
    await supabase
      .from('listings')
      .update({ status: listingStatus })
      .eq('id', listingId);
  } catch {
    // local sync
  }

  writeLocalState({ ...state, chatRooms: nextRooms, listings: nextListings });
  return { rooms: nextRooms, listings: nextListings };
}
