import React from 'react';

export const InhaEmblem: React.FC<{ size?: number; className?: string }> = ({
  size = 28,
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 40 40"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-label="인하공업전문대학 마크"
  >
    <circle cx="20" cy="20" r="19" fill="#EEF2FF" stroke="#1E3A8A" strokeWidth="1.5" />
    <circle cx="20" cy="20" r="14.5" fill="#1E3A8A" />
    <path
      d="M12 16.5C15 14 25 14 28 16.5L25.5 25.5C22.5 27 17.5 27 14.5 25.5L12 16.5Z"
      fill="#FFFFFF"
      fillOpacity="0.16"
      stroke="#FFFFFF"
      strokeWidth="1.3"
    />
    <path d="M20 11L22.5 17H17.5L20 11Z" fill="#60A5FA" />
    <path d="M15.5 20.5H24.5M17 23.5H23" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

export const CampusMapPreview: React.FC<{ locationLabel: string }> = ({ locationLabel }) => (
  <div className="relative w-full h-32 rounded-xl overflow-hidden bg-[#EBF3EE] border border-slate-200/80 select-none">
    <svg
      viewBox="0 0 320 140"
      className="w-full h-full object-cover"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect width="320" height="140" fill="#EDF4F0" />
      <path d="M0 36 H320 M0 96 H320 M70 0 V140 M185 0 V140 M270 0 V140" stroke="#FFFFFF" strokeWidth="8" />
      <path d="M0 36 H320 M0 96 H320 M70 0 V140 M185 0 V140" stroke="#DCE5DF" strokeWidth="1" />
      <rect x="18" y="48" width="42" height="36" rx="4" fill="#DCE4F5" stroke="#B6C4E8" />
      <rect x="86" y="10" width="84" height="20" rx="4" fill="#E3E8F2" />
      <rect x="92" y="46" width="76" height="40" rx="6" fill="#D5E3F9" stroke="#A5BFFA" />
      <rect x="200" y="48" width="56" height="36" rx="5" fill="#E4EFE8" stroke="#BDD6C7" />
      <rect x="200" y="104" width="60" height="24" rx="4" fill="#E5E9F0" />
      <text x="130" y="70" textAnchor="middle" fontSize="9" fill="#3B4F8C" fontWeight="600">
        인하공업전문대학 캠퍼스
      </text>
      <text x="39" y="69" textAnchor="middle" fontSize="8" fill="#5B6987">
        학생회관
      </text>
      <text x="228" y="69" textAnchor="middle" fontSize="8" fill="#466B57">
        도서관
      </text>
      <text x="230" y="119" textAnchor="middle" fontSize="7.5" fill="#64748B">
        정문 버스정류장
      </text>
    </svg>
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
      <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white shadow-md border border-slate-100 text-xs font-semibold text-slate-900">
        <span className="inline-block w-2 h-2 rounded-full bg-[#FF5A2C]" />
        <span>{locationLabel}</span>
      </div>
    </div>
  </div>
);
