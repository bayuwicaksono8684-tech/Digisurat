interface KawanLamaLogoProps {
  className?: string;
}

/**
 * Vector recreation of the Kawan Lama Group geometric diamond mark
 * matching corporate form F-SS2.3-03 (00).
 */
export function KawanLamaLogo({ className = '' }: KawanLamaLogoProps) {
  return (
    <div className={`flex items-center gap-1.5 select-none ${className}`}>
      <svg
        width="40"
        height="40"
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        aria-hidden="true"
      >
        {/* Outer white diamond base */}
        <polygon points="32,2 62,32 32,62 2,32" fill="#FFFFFF" />
        {/* Bottom-left dark quadrant */}
        <polygon points="2,32 32,32 32,62" fill="#1F2328" />
        {/* Bottom-right dark quadrant */}
        <polygon points="32,32 62,32 32,62" fill="#2D3239" />
        {/* Stylized white K-notch on right */}
        <polygon points="32,32 52,22 62,32 52,42" fill="#FFFFFF" />
        {/* Subtle top-right shading */}
        <polygon points="32,2 52,22 32,32" fill="#D1D5DB" />
        {/* Crisp geometric linework */}
        <polygon
          points="32,2 62,32 32,62 2,32"
          stroke="#111111"
          strokeWidth="2.1"
          strokeLinejoin="miter"
        />
        <line x1="32" y1="2" x2="32" y2="62" stroke="#111111" strokeWidth="2" />
        <line x1="2" y1="32" x2="32" y2="32" stroke="#111111" strokeWidth="2" />
        <line x1="32" y1="32" x2="52" y2="22" stroke="#111111" strokeWidth="2" />
        <line x1="32" y1="32" x2="52" y2="42" stroke="#111111" strokeWidth="2" />
        <line x1="17" y1="17" x2="32" y2="32" stroke="#111111" strokeWidth="1.9" />
      </svg>

      <div className="flex flex-col leading-none text-[#111111]">
        <span className="text-[17px] font-bold tracking-[-0.02em] whitespace-nowrap">
          Kawan Lama
        </span>
        <span className="mt-[2px] text-right text-[8.5px] font-bold tracking-[0.36em] pr-[1px]">
          GROUP
        </span>
      </div>
    </div>
  );
}
