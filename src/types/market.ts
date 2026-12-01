export type ScreenTab = 'home' | 'category' | 'enroll' | 'chat' | 'my' | 'detail' | 'onboarding';

export type DepartmentFilter =
  | '전체'
  | '항공운항과'
  | '항공기계과'
  | '컴퓨터정보과'
  | '실내건축과';

export type ItemCategory =
  | '전공 서적'
  | '실습 기자재'
  | '자취방 꿀템'
  | '학과 잠바·굿즈'
  | '기타';

export type ListingStatus = 'selling' | 'reserved' | 'sold';

export interface StudentProfile {
  id: string;
  email: string;
  nickname: string;
  department: string;
  admission_year: string;
  student_id?: string;
  verified: boolean;
  verification_method: 'webmail' | 'ocr';
  avatar_url: string;
  manner_gpa: number;
  manner_grade: string;
  selling_count: number;
  completed_count: number;
  response_rate: number;
  avg_response_text: string;
  free_periods: string[];
  created_at: string;
}

export interface MarketListing {
  id: string;
  seller_id: string;
  seller_name: string;
  seller_department: string;
  seller_year: string;
  seller_manner_gpa: number;
  seller_trade_count: number;
  seller_avatar_url: string;
  title: string;
  description: string;
  category: ItemCategory;
  department: string;
  price: number;
  original_price?: number | null;
  is_free: boolean;
  condition_label: string;
  status: ListingStatus;
  urgent_label?: string | null;
  image_urls: string[];
  preferred_locations: string[];
  preferred_times: string[];
  quick_location_label: string;
  has_notes: boolean;
  is_verified_textbook: boolean;
  instant_trade_today: boolean;
  cart_count: number;
  likes_count: number;
  chats_count: number;
  created_at: string;
}

export interface ChatRoom {
  id: string;
  listing_id: string;
  buyer_id: string;
  seller_id: string;
  partner_name: string;
  partner_department: string;
  partner_year: string;
  partner_gpa: number;
  partner_avatar_url: string;
  matched_slot: string;
  matched_location: string;
  is_confirmed: boolean;
  trade_status: '판매중' | '예약중' | '거래완료';
  updated_at: string;
}

export interface ChatMessage {
  id: string;
  room_id: string;
  sender_id: string;
  sender_role: 'me' | 'partner' | 'system';
  content: string;
  message_type: 'text' | 'location' | 'schedule_confirm';
  location_name?: string | null;
  is_read: boolean;
  created_at: string;
}

export interface TradeReview {
  id: string;
  listing_id?: string | null;
  reviewee_id: string;
  reviewer_label: string;
  reviewer_dept_badge: string;
  rating: number;
  trade_location: string;
  comment: string;
  item_summary?: string | null;
  trust_tags: string[];
  time_ago_label: string;
  created_at: string;
}

export interface EscrowReservation {
  id: string;
  listing_id: string;
  buyer_id: string;
  seller_id: string;
  amount: number;
  safe_zone: string;
  status: 'reserved' | 'completed' | 'cancelled';
  created_at: string;
}

export interface SafeZoneOption {
  id: string;
  name: string;
  tag: string;
}

export interface TrustTagSummary {
  icon: string;
  label: string;
  count: number;
  highlighted?: boolean;
}
