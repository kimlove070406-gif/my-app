import React, { useState } from 'react';
import {
  Camera,
  Check,
  Clock,
  ImagePlus,
  Lightbulb,
  MapPin,
  MessageCircle,
  Rocket,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import {
  DEPARTMENTS,
  ENROLL_FREE_PERIOD_PRESETS,
  ENROLL_LOCATION_PRESETS,
} from '../data/seedData';
import type { ItemCategory, StudentProfile } from '../types/market';

interface EnrollScreenProps {
  profile: StudentProfile;
  onClose: () => void;
  onSubmitListing: (input: {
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
  }) => Promise<void>;
  onSaveDraftToast: (msg: string) => void;
}

const CATEGORIES: ItemCategory[] = [
  '전공 서적',
  '실습 기자재',
  '자취방 꿀템',
  '학과 잠바·굿즈',
  '기타',
];

const DRAFT_STORAGE_KEY = 'inhatc_enroll_draft_v1';

export const EnrollScreen: React.FC<EnrollScreenProps> = ({
  profile,
  onClose,
  onSubmitListing,
  onSaveDraftToast,
}) => {
  const savedDraft = (() => {
    try {
      const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  })();

  const [images, setImages] = useState<string[]>(
    savedDraft?.images || ['/src/assets/images/cs_programming_laptop_1796097513687.jpg']
  );
  const [title, setTitle] = useState<string>(
    savedDraft?.title || '컴퓨터정보과 2학년 윈도우 프로그래밍 교재 (필기 없음)'
  );
  const [category, setCategory] = useState<ItemCategory>(savedDraft?.category || '전공 서적');
  const [department, setDepartment] = useState<string>(
    savedDraft?.department || profile.department || '컴퓨터정보과'
  );
  const [deptSearch, setDeptSearch] = useState('');
  const [isFree, setIsFree] = useState<boolean>(savedDraft?.isFree || false);
  const [priceStr, setPriceStr] = useState<string>(savedDraft?.priceStr || '22000');
  const [selectedLocations, setSelectedLocations] = useState<string[]>(
    savedDraft?.selectedLocations || ['7호관 앞']
  );
  const [selectedTimes, setSelectedTimes] = useState<string[]>(
    savedDraft?.selectedTimes || ['화 오후 풀공강']
  );
  const [description, setDescription] = useState<string>(
    savedDraft?.description ||
      '2학년 1학기 때 수강했던 윈도우 프로그래밍 실습 교재입니다!\n앞부분 2단원까지만 연필로 아주 옅게 줄 그어져 있고, 연습문제나 코딩 실습 파트는 완전 새책 컨디션이에요.'
  );
  const [submitting, setSubmitting] = useState(false);

  const numericPrice = Math.max(0, Number(priceStr.replace(/\D/g, '')) || 0);
  const suggestedMin = Math.max(5000, Math.round((numericPrice || 22000) * 0.95 / 1000) * 1000);
  const suggestedMax = Math.max(8000, Math.round((numericPrice || 22000) * 1.1 / 1000) * 1000);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    Array.from(files)
      .slice(0, 10 - images.length)
      .forEach((file) => {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            setImages((prev) => [...prev, reader.result as string]);
          }
        };
        reader.readAsDataURL(file);
      });
  };

  const toggleLocation = (loc: string) => {
    setSelectedLocations((prev) =>
      prev.includes(loc) ? prev.filter((item) => item !== loc) : [...prev, loc]
    );
  };

  const toggleTime = (slot: string) => {
    setSelectedTimes((prev) =>
      prev.includes(slot) ? prev.filter((item) => item !== slot) : [...prev, slot]
    );
  };

  const handleSaveDraft = () => {
    try {
      localStorage.setItem(
        DRAFT_STORAGE_KEY,
        JSON.stringify({
          images,
          title,
          category,
          department,
          isFree,
          priceStr,
          selectedLocations,
          selectedTimes,
          description,
        })
      );
      onSaveDraftToast('작성 중인 매물이 임시저장되었습니다.');
    } catch {
      onSaveDraftToast('임시저장 완료');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      onSaveDraftToast('글 제목을 입력해 주세요.');
      return;
    }
    setSubmitting(true);
    try {
      await onSubmitListing({
        title: title.trim(),
        description: description.trim() || '캠퍼스 공강 시간 직거래 가능합니다.',
        category,
        department,
        price: isFree ? 0 : numericPrice,
        originalPrice: isFree ? undefined : Math.round(numericPrice * 1.45 / 1000) * 1000,
        isFree,
        imageUrls: images,
        preferredLocations: selectedLocations.length > 0 ? selectedLocations : ['7호관 앞'],
        preferredTimes: selectedTimes.length > 0 ? selectedTimes : ['채팅 후 협의 가능'],
      });
      localStorage.removeItem(DRAFT_STORAGE_KEY);
    } finally {
      setSubmitting(false);
    }
  };

  const filteredDepts = DEPARTMENTS.filter((d) =>
    deptSearch.trim() ? d.includes(deptSearch.trim()) : true
  );

  return (
    <div className="min-h-screen bg-[#F5F6FA] pb-12">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-2xl mx-auto px-4 h-13 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <h1 className="text-[16px] font-extrabold text-slate-900">물품 등록</h1>
          <button
            type="button"
            onClick={handleSaveDraft}
            className="min-h-[36px] px-2 text-xs font-semibold text-slate-500 hover:text-[#4F46E5] cursor-pointer"
          >
            임시저장
          </button>
        </div>
      </header>

      <form onSubmit={handleSubmit} className="max-w-2xl mx-auto px-4 pt-3.5 space-y-4">
        {/* Top Tip Banner */}
        <div className="rounded-2xl bg-[#EEF0FF] px-4 py-3 flex items-center gap-2.5 text-xs text-slate-700">
          <Sparkles className="w-4 h-4 text-[#4F46E5] shrink-0" />
          <p>
            등록된 물품의 <strong className="text-[#4F46E5] font-extrabold">88%</strong>가{' '}
            <strong className="text-slate-900 font-extrabold">24시간</strong> 내 같은 과 학우에게
            판매됩니다!
          </p>
        </div>

        {/* Photo Upload Section */}
        <div className="space-y-2">
          <div className="flex items-center justify-between px-1">
            <span className="text-[14px] font-extrabold text-slate-900">사진 등록</span>
            <span className="text-xs font-semibold text-slate-400 tabular-nums">
              {images.length}/10
            </span>
          </div>
          <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar py-1">
            <label className="w-20 h-20 rounded-2xl bg-[#ECEDF7]/80 border border-dashed border-[#4F46E5]/30 flex flex-col items-center justify-center gap-1 text-slate-600 hover:bg-[#EEF0FF] cursor-pointer shrink-0 transition-colors">
              <Camera className="w-5 h-5 text-slate-500" />
              <span className="text-[11px] font-bold">추가</span>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageUpload}
                className="hidden"
              />
            </label>

            {images.map((src, idx) => (
              <div
                key={`${src}-${idx}`}
                className="relative w-20 h-20 rounded-2xl overflow-hidden bg-white border border-slate-200 shrink-0"
              >
                <img
                  src={src}
                  alt={`매물 사진 ${idx + 1}`}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                {idx === 0 && (
                  <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded-md bg-[#FF5A2C] text-white text-[9px] font-extrabold">
                    대표사진
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                  aria-label="사진 삭제"
                  className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/65 text-white flex items-center justify-center cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}

            {images.length < 10 && (
              <label className="w-20 h-20 rounded-2xl bg-white border border-slate-200/70 flex items-center justify-center text-slate-300 cursor-pointer shrink-0 hover:border-slate-300">
                <ImagePlus className="w-5 h-5" />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
            )}
          </div>
        </div>

        {/* Card 1: Title, Category, Department */}
        <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-100 shadow-xs space-y-4">
          <div>
            <label className="block text-[13px] font-extrabold text-slate-900 mb-2">
              글 제목
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="전공 교재명, 학년, 상태 등을 적어주세요"
              className="w-full h-11 px-3.5 rounded-xl bg-[#F5F6FA] border border-slate-200/70 text-[13.5px] font-medium text-slate-900 focus:outline-none focus:border-[#4F46E5] focus:bg-white transition-colors"
            />
          </div>

          <div>
            <label className="block text-[13px] font-extrabold text-slate-900 mb-2">
              카테고리
            </label>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`h-9 px-3.5 rounded-full text-xs font-bold inline-flex items-center gap-1 transition-all cursor-pointer ${
                      active
                        ? 'bg-[#4F46E5] text-white shadow-xs'
                        : 'bg-[#F5F6FA] text-slate-700 hover:bg-slate-200/70'
                    }`}
                  >
                    {active && <Check className="w-3.5 h-3.5" />}
                    <span>{cat}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-[13px] font-extrabold text-slate-900 mb-2">
              소속 학과 연동
            </label>
            <div className="flex items-center gap-2 bg-[#F5F6FA] rounded-xl px-3 h-11 border border-slate-200/70">
              <span className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EEF0FF] text-[#4F46E5] text-xs font-extrabold">
                #{department}
              </span>
              <input
                type="text"
                value={deptSearch}
                onChange={(e) => setDeptSearch(e.target.value)}
                placeholder="항공기계, 실내건축 등 검색"
                className="w-full bg-transparent text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none"
              />
            </div>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {filteredDepts.map((dept) => (
                <button
                  key={dept}
                  type="button"
                  onClick={() => {
                    setDepartment(dept);
                    setDeptSearch('');
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer transition-colors ${
                    department === dept
                      ? 'bg-[#4F46E5]/10 text-[#4F46E5]'
                      : 'bg-slate-100 text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {dept}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Card 2: Price Setting */}
        <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-100 shadow-xs space-y-3.5">
          <div className="flex items-center justify-between">
            <span className="text-[14px] font-extrabold text-slate-900">판매 가격 설정</span>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <span className="text-xs font-semibold text-slate-500">무료나눔</span>
              <button
                type="button"
                role="switch"
                aria-checked={isFree}
                onClick={() => setIsFree((prev) => !prev)}
                className={`w-10 h-6 rounded-full p-0.5 transition-colors cursor-pointer ${
                  isFree ? 'bg-[#4F46E5]' : 'bg-slate-200'
                }`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                    isFree ? 'translate-x-4' : 'translate-x-0'
                  }`}
                />
              </button>
            </label>
          </div>

          <div className="flex items-center bg-[#F5F6FA] rounded-xl px-3.5 h-12 border border-slate-200/70 focus-within:border-[#4F46E5] focus-within:bg-white">
            <span className="text-base font-extrabold text-[#4F46E5] mr-1.5">₩</span>
            <input
              type="text"
              disabled={isFree}
              value={isFree ? '0' : Number(numericPrice).toLocaleString('ko-KR')}
              onChange={(e) => setPriceStr(e.target.value.replace(/\D/g, ''))}
              className="w-full bg-transparent text-lg font-extrabold text-slate-900 tabular-nums focus:outline-none disabled:text-slate-400"
            />
            <span className="text-xs font-bold text-slate-500 shrink-0">원</span>
          </div>

          <div className="rounded-2xl bg-[#EEF0FF]/70 p-3.5 flex items-start gap-2.5">
            <Lightbulb className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            <div className="text-xs leading-relaxed text-slate-600">
              <p className="font-extrabold text-slate-800 mb-0.5">인하공전 최근 거래 평균가</p>
              <p>
                동일 교재의 최근 1개월 거래 범위는{' '}
                <strong className="text-[#4F46E5] font-extrabold tabular-nums">
                  ₩{suggestedMin.toLocaleString('ko-KR')} ~ ₩{suggestedMax.toLocaleString('ko-KR')}
                </strong>
                입니다. 빠른 판매가 기대되는 가격이에요!
              </p>
            </div>
          </div>
        </div>

        {/* Card 3: Campus Locations & Free Period */}
        <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-100 shadow-xs space-y-4">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[14px] font-extrabold text-slate-900">
                선호 캠퍼스 거래 장소
              </span>
              <span className="text-[11px] font-bold text-[#4F46E5]">다중 선택 가능</span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {ENROLL_LOCATION_PRESETS.map((loc) => {
                const selected = selectedLocations.includes(loc);
                return (
                  <button
                    key={loc}
                    type="button"
                    onClick={() => toggleLocation(loc)}
                    className={`min-h-[44px] px-3 rounded-2xl text-xs font-bold flex items-center justify-between gap-1.5 border transition-all cursor-pointer ${
                      selected
                        ? 'bg-[#4F46E5] border-[#4F46E5] text-white shadow-xs'
                        : 'bg-[#F5F6FA] border-slate-200/70 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5 truncate">
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{loc}</span>
                    </span>
                    {selected && <Check className="w-3.5 h-3.5 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2 pt-1 border-t border-slate-100">
            <div>
              <p className="text-[14px] font-extrabold text-slate-900">나의 공강 직거래 시간대</p>
              <p className="text-[11.5px] text-slate-500 mt-0.5">
                구매자와 시간 조율 없이 바로 만날 수 있어요
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {ENROLL_FREE_PERIOD_PRESETS.map((slot) => {
                const selected = selectedTimes.includes(slot);
                const isChat = slot.includes('채팅');
                return (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => toggleTime(slot)}
                    className={`min-h-[38px] px-3 rounded-full text-xs font-bold inline-flex items-center gap-1.5 border transition-all cursor-pointer ${
                      selected
                        ? 'bg-[#4F46E5] border-[#4F46E5] text-white'
                        : 'bg-[#F5F6FA] border-slate-200/70 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {isChat ? (
                      <MessageCircle className="w-3.5 h-3.5" />
                    ) : (
                      <Clock className="w-3.5 h-3.5" />
                    )}
                    <span>{slot}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Card 4: Description */}
        <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-100 shadow-xs space-y-2">
          <label className="block text-[14px] font-extrabold text-slate-900">자세한 설명</label>
          <textarea
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="교재 상태, 필기 여부, 거래 가능한 수업 사이 쉬는 시간 등을 작성해 주세요."
            className="w-full rounded-2xl bg-[#F5F6FA] border border-slate-200/70 p-3.5 text-[13px] leading-relaxed text-slate-800 focus:outline-none focus:border-[#4F46E5] focus:bg-white resize-none"
          />
        </div>

        {/* Submit Button */}
        <div className="space-y-2.5 pt-1">
          <button
            type="submit"
            disabled={submitting}
            className="w-full h-14 rounded-2xl bg-[#FF5A2C] hover:bg-[#F04C1F] active:scale-[0.99] text-white font-extrabold text-[15px] shadow-[0_8px_24px_rgba(255,90,44,0.28)] flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60"
          >
            <Rocket className="w-4.5 h-4.5" />
            <span>
              {submitting ? '매물 등록 중...' : '인하공전에 물품 등록 완료하기'}
            </span>
          </button>

          <p className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400 text-center">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            <span>허위 매물 및 외부인 거래 적발 시 학적 연동 영구 이용 정지 처리됩니다.</span>
          </p>
        </div>
      </form>
    </div>
  );
};
