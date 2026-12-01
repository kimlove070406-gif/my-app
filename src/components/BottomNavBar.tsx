import React from 'react';
import { Home, LayoutGrid, MessageSquare, Plus, User } from 'lucide-react';
import type { ScreenTab } from '../types/market';
import { InhaEmblem } from './InhaEmblem';

interface BottomNavBarProps {
  activeScreen: ScreenTab;
  unreadChatCount?: number;
  onNavigate: (tab: 'home' | 'category' | 'enroll' | 'chat' | 'my') => void;
  onOpenOnboarding: () => void;
}

export const BottomNavBar: React.FC<BottomNavBarProps> = ({
  activeScreen,
  unreadChatCount = 0,
  onNavigate,
  onOpenOnboarding,
}) => {
  const isHome = activeScreen === 'home';
  const isCategory = activeScreen === 'category';
  const isChat = activeScreen === 'chat';
  const isMy = activeScreen === 'my';

  return (
    <>
      {/* Mobile / Tablet Bottom Navigation Bar */}
      <nav
        aria-label="하단 내비게이션"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/80"
      >
        <div className="max-w-md mx-auto h-16 px-2 grid grid-cols-5 items-center relative">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className={`h-12 flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
              isHome ? 'text-[#4F46E5]' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Home className="w-5 h-5" strokeWidth={isHome ? 2.4 : 1.9} />
            <span className="text-[10.5px] font-bold">홈</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('category')}
            className={`h-12 flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
              isCategory ? 'text-[#4F46E5]' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <LayoutGrid className="w-5 h-5" strokeWidth={isCategory ? 2.4 : 1.9} />
            <span className="text-[10.5px] font-bold">카테고리</span>
          </button>

          <div className="flex items-center justify-center">
            <button
              type="button"
              onClick={() => onNavigate('enroll')}
              aria-label="물품 등록"
              className="-mt-6 w-13 h-13 rounded-full bg-[#FF5A2C] hover:bg-[#F04C1F] active:scale-95 text-white shadow-[0_6px_20px_rgba(255,90,44,0.38)] flex items-center justify-center transition-transform cursor-pointer ring-4 ring-white"
            >
              <Plus className="w-6 h-6 stroke-[2.6]" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('chat')}
            className={`relative h-12 flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
              isChat ? 'text-[#4F46E5]' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <div className="relative">
              <MessageSquare className="w-5 h-5" strokeWidth={isChat ? 2.4 : 1.9} />
              {unreadChatCount > 0 && (
                <span className="absolute -top-1 -right-1.5 w-2 h-2 rounded-full bg-[#FF5A2C]" />
              )}
            </div>
            <span className="text-[10.5px] font-bold">공강채팅</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('my')}
            className={`h-12 flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
              isMy ? 'text-[#4F46E5]' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <User className="w-5 h-5" strokeWidth={isMy ? 2.4 : 1.9} />
            <span className="text-[10.5px] font-bold">내정보</span>
          </button>
        </div>
      </nav>

      {/* Desktop Left Sidebar Rail */}
      <aside className="hidden lg:flex fixed top-0 left-0 bottom-0 w-60 bg-white border-r border-slate-200/80 z-40 flex-col justify-between p-4">
        <div className="space-y-6">
          <div className="flex items-center gap-2.5 px-2 pt-1">
            <InhaEmblem size={30} />
            <div>
              <p className="text-[15px] font-extrabold text-[#4F46E5] leading-tight">
                인하공전 마켓
              </p>
              <p className="text-[11px] font-medium text-slate-400">InhaTC Campus</p>
            </div>
          </div>

          <div className="space-y-1">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className={`w-full h-11 px-3 rounded-2xl flex items-center gap-3 text-sm font-bold transition-colors cursor-pointer ${
                isHome
                  ? 'bg-[#EEF0FF] text-[#4F46E5]'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <Home className="w-4.5 h-4.5" />
              <span>캠퍼스 홈</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('category')}
              className={`w-full h-11 px-3 rounded-2xl flex items-center gap-3 text-sm font-bold transition-colors cursor-pointer ${
                isCategory
                  ? 'bg-[#EEF0FF] text-[#4F46E5]'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <LayoutGrid className="w-4.5 h-4.5" />
              <span>카테고리</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('chat')}
              className={`w-full h-11 px-3 rounded-2xl flex items-center justify-between text-sm font-bold transition-colors cursor-pointer ${
                isChat
                  ? 'bg-[#EEF0FF] text-[#4F46E5]'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <span className="flex items-center gap-3">
                <MessageSquare className="w-4.5 h-4.5" />
                <span>공강채팅</span>
              </span>
              {unreadChatCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-[#FF5A2C] text-white text-[10px] font-extrabold tabular-nums">
                  {unreadChatCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => onNavigate('my')}
              className={`w-full h-11 px-3 rounded-2xl flex items-center gap-3 text-sm font-bold transition-colors cursor-pointer ${
                isMy
                  ? 'bg-[#EEF0FF] text-[#4F46E5]'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <User className="w-4.5 h-4.5" />
              <span>내정보 · 매너학점</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('enroll')}
            className="w-full h-12 rounded-2xl bg-[#FF5A2C] hover:bg-[#F04C1F] text-white text-sm font-extrabold shadow-[0_6px_18px_rgba(255,90,44,0.28)] flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Plus className="w-4.5 h-4.5 stroke-[2.5]" />
            <span>물품 등록하기</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onOpenOnboarding}
          className="w-full p-3 rounded-2xl bg-[#F5F6FA] hover:bg-[#EEF0FF] text-left transition-colors cursor-pointer"
        >
          <p className="text-xs font-extrabold text-slate-800">재학생 인증센터</p>
          <p className="text-[11px] text-slate-500 mt-0.5">@itc.ac.kr 웹메일 · 학생증</p>
        </button>
      </aside>
    </>
  );
};
