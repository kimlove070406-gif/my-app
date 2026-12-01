import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  CreditCard,
  GraduationCap,
  HelpCircle,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import { DEPARTMENTS } from '../data/seedData';
import { InhaEmblem } from './InhaEmblem';

interface OnboardingScreenProps {
  initialPortalId?: string;
  initialDepartment?: string;
  initialYear?: string;
  initialNickname?: string;
  onComplete: (params: {
    portalId: string;
    department: string;
    admissionYear: string;
    nickname: string;
    method: 'webmail' | 'ocr';
  }) => Promise<void>;
  onSkipToMarket: () => void;
}

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({
  initialPortalId = '202344012',
  initialDepartment = '컴퓨터정보과',
  initialYear = '23학번',
  initialNickname = '인하컴퓨터',
  onComplete,
  onSkipToMarket,
}) => {
  const [method, setMethod] = useState<'webmail' | 'ocr'>('webmail');
  const [portalId, setPortalId] = useState(initialPortalId);
  const [otpCode, setOtpCode] = useState('482910');
  const [otpSent, setOtpSent] = useState(true);
  const [secondsLeft, setSecondsLeft] = useState(168);
  const [department, setDepartment] = useState(initialDepartment);
  const [admissionYear, setAdmissionYear] = useState(initialYear);
  const [nickname, setNickname] = useState(initialNickname);
  const [ocrScanned, setOcrScanned] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [statusNote, setStatusNote] = useState<string | null>(null);

  useEffect(() => {
    if (!otpSent || secondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [otpSent, secondsLeft]);

  const formattedTimer = `${String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:${String(
    secondsLeft % 60
  ).padStart(2, '0')}`;

  const handleSendOtp = () => {
    const generated = String(Math.floor(100000 + Math.random() * 900000));
    setOtpCode(generated);
    setOtpSent(true);
    setSecondsLeft(180);
    setStatusNote(`${portalId || '202344012'}@itc.ac.kr 로 인증번호 ${generated} 발송 완료`);
  };

  const handleOcrSimulate = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setOcrScanned(true);
      setDepartment('컴퓨터정보과');
      setAdmissionYear('23학번');
      setPortalId('202344012');
      setStatusNote('모바일 학생증 OCR 인식 완료 (컴퓨터정보과 · 23학번)');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (method === 'webmail' && otpCode.trim().length < 6) {
      setStatusNote('인증번호 6자리를 입력해 주세요.');
      return;
    }
    setSubmitting(true);
    try {
      await onComplete({
        portalId,
        department,
        admissionYear,
        nickname,
        method,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F8FC] flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 bg-[#F7F8FC]/95 backdrop-blur-md">
        <div className="max-w-md mx-auto px-4 h-14 flex items-center justify-between">
          <button
            type="button"
            onClick={onSkipToMarket}
            aria-label="뒤로 가기"
            className="w-10 h-10 rounded-full bg-white shadow-sm border border-slate-100 flex items-center justify-center text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#EEF0FF] text-[#4F46E5] text-xs font-bold">
            <span className="w-1.5 h-1.5 rounded-full bg-[#4F46E5]" />
            <span>{otpSent || ocrScanned ? '인증 2/2 단계' : '인증 1/2 단계'}</span>
          </div>

          <button
            type="button"
            onClick={() => setShowHelp(true)}
            className="min-h-[40px] px-2 text-sm font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            도움말
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-md mx-auto px-5 pt-4 pb-10 flex flex-col">
        {/* Emblem & Hero Copy */}
        <div className="flex flex-col items-center text-center">
          <div className="w-16 h-16 rounded-full bg-white shadow-sm border border-slate-100 flex items-center justify-center mb-4">
            <InhaEmblem size={44} />
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EEF0FF] text-[#4F46E5] text-xs font-semibold mb-3">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>100% 재학생 검증 보증</span>
          </div>

          <h1 className="text-[22px] leading-snug font-extrabold text-slate-900 tracking-tight text-balance">
            오직 인하공전 학우들만의
            <br />
            안심 캠퍼스 거래 공간
          </h1>
          <p className="mt-2 text-[13px] text-slate-500">
            외부인 0% · 학번 및 학과 인증으로 사기 걱정 없는 직거래
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="mt-6 p-1 rounded-2xl bg-[#ECEDF7] grid grid-cols-2 gap-1">
          <button
            type="button"
            onClick={() => setMethod('webmail')}
            className={`min-h-[44px] rounded-xl text-[13px] font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              method === 'webmail'
                ? 'bg-[#4F46E5] text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Mail className="w-4 h-4" />
            <span>웹메일 간편인증</span>
          </button>
          <button
            type="button"
            onClick={() => setMethod('ocr')}
            className={`min-h-[44px] rounded-xl text-[13px] font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              method === 'ocr'
                ? 'bg-[#4F46E5] text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <CreditCard className="w-4 h-4" />
            <span>모바일 학생증 OCR</span>
          </button>
        </div>

        {/* Verification Form Card */}
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="bg-white rounded-3xl p-5 shadow-[0_4px_20px_rgba(15,23,42,0.04)] border border-slate-100 space-y-4">
            {method === 'webmail' ? (
              <>
                <div>
                  <label className="block text-[13px] font-bold text-slate-800 mb-2">
                    인하공전 웹메일 계정
                  </label>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 flex items-center gap-2 bg-[#F5F6FA] rounded-xl px-3 h-12 border border-slate-200/70 focus-within:border-[#4F46E5] focus-within:bg-white transition-colors">
                      <span className="text-slate-400 text-sm font-medium">@</span>
                      <input
                        type="text"
                        value={portalId}
                        onChange={(e) => setPortalId(e.target.value)}
                        placeholder="학번 또는 포털"
                        className="w-full min-w-0 bg-transparent text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none"
                      />
                      <span className="shrink-0 px-2 py-0.5 rounded-md bg-[#EEF0FF] text-[#4F46E5] text-[11px] font-bold">
                        @itc.ac.kr
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleSendOtp}
                      className="shrink-0 h-12 px-3.5 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                    >
                      인증번호 발송
                    </button>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-[13px] font-bold text-slate-800">
                      인증번호 6자리
                    </label>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#FF5A2C] tabular-nums">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{formattedTimer} 남음</span>
                    </span>
                  </div>
                  <div className="flex items-center bg-[#F5F6FA] rounded-xl px-4 h-12 border border-slate-200/70 focus-within:border-[#4F46E5] focus-within:bg-white transition-colors">
                    <input
                      type="text"
                      maxLength={6}
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                      className="w-full bg-transparent text-lg font-bold tracking-[0.2em] text-slate-900 font-mono tabular-nums focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleSendOtp}
                      className="shrink-0 text-xs font-medium text-slate-500 underline underline-offset-2 hover:text-[#4F46E5] cursor-pointer"
                    >
                      재발송
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="space-y-3">
                <label className="block text-[13px] font-bold text-slate-800">
                  모바일 학생증 캡처 업로드 (OCR 자동인식)
                </label>
                <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#4F46E5]/35 bg-[#F6F7FF] p-5 cursor-pointer hover:bg-[#EEF0FF]/70 transition-colors">
                  <Upload className="w-6 h-6 text-[#4F46E5] mb-2" />
                  <span className="text-xs font-bold text-slate-800">
                    {ocrScanned
                      ? '학생증 OCR 검증 완료 (컴퓨터정보과 · 23학번)'
                      : '인하공전 스마트캠퍼스 학생증 이미지 선택'}
                  </span>
                  <span className="text-[11px] text-slate-500 mt-1">
                    PNG, JPG 업로드 또는 아래 학과 선택
                  </span>
                  <input type="file" accept="image/*" onChange={handleOcrSimulate} className="hidden" />
                </label>
                {!ocrScanned && (
                  <button
                    type="button"
                    onClick={() => {
                      setOcrScanned(true);
                      setStatusNote('모바일 학생증 데모 OCR 스캔이 완료되었습니다.');
                    }}
                    className="w-full h-10 rounded-xl bg-[#EEF0FF] text-[#4F46E5] text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-[#E0E4FF] transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>샘플 모바일 학생증으로 즉시 스캔하기</span>
                  </button>
                )}
              </div>
            )}

            {/* Department & Year quick selection */}
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  소속 학과
                </label>
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-[#F5F6FA] border border-slate-200/80 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#4F46E5]"
                >
                  {DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  입학년도 · 닉네임
                </label>
                <div className="flex gap-1.5">
                  <select
                    value={admissionYear}
                    onChange={(e) => setAdmissionYear(e.target.value)}
                    className="w-20 h-10 px-2 rounded-xl bg-[#F5F6FA] border border-slate-200/80 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#4F46E5]"
                  >
                    {['25학번', '24학번', '23학번', '22학번'].map((yr) => (
                      <option key={yr} value={yr}>
                        {yr}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={nickname}
                    onChange={(e) => setNickname(e.target.value)}
                    placeholder="닉네임"
                    className="flex-1 min-w-0 h-10 px-2.5 rounded-xl bg-[#F5F6FA] border border-slate-200/80 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#4F46E5]"
                  />
                </div>
              </div>
            </div>

            {statusNote && (
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-medium">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{statusNote}</span>
              </div>
            )}

            {/* Info Box */}
            <div className="rounded-2xl bg-[#F4F5FF] p-3.5 flex items-start gap-2.5">
              <GraduationCap className="w-4 h-4 text-[#4F46E5] shrink-0 mt-0.5" />
              <p className="text-[12px] leading-relaxed text-slate-600">
                인증 완료 시 소속 학과(항공기계과, 컴퓨터정보과 등)와 입학년도 배지가 프로필에
                안전하게 자동 부여됩니다.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-center gap-1.5 text-[11.5px] text-slate-500 text-center px-2">
            <Lock className="w-3.5 h-3.5 shrink-0 text-slate-400" />
            <span>
              주민등록번호 등 민감정보는 저장되지 않으며 학적 상태만 안전하게 암호화 검증됩니다.
            </span>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full h-14 rounded-2xl bg-[#FF5A2C] hover:bg-[#F04C1F] active:scale-[0.99] text-white font-bold text-[15px] shadow-[0_8px_24px_rgba(255,90,44,0.28)] flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60"
          >
            <span>{submitting ? '학적 인증 연동 중...' : '인하공전 학생 인증하고 시작하기'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </main>

      {/* Help Modal */}
      {showHelp && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-5 shadow-xl space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <HelpCircle className="w-5 h-5 text-[#4F46E5]" />
                <span>인하공전 재학생 인증 안내</span>
              </div>
              <button
                type="button"
                onClick={() => setShowHelp(false)}
                className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs leading-relaxed text-slate-600">
              인하공업전문대학 포털 웹메일(`@itc.ac.kr`) 또는 스마트캠퍼스 모바일 학생증 OCR로
              재학생 여부를 1분 안에 검증합니다. 인증된 계정은 Supabase Auth와 안전하게 연동됩니다.
            </p>
            <button
              type="button"
              onClick={() => setShowHelp(false)}
              className="w-full h-11 rounded-xl bg-[#4F46E5] text-white text-sm font-bold cursor-pointer"
            >
              확인했어요
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
