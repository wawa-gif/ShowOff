import { Lock } from 'lucide-react';

interface DeckBackArtProps {
  deckId: string;
  size?: 'md' | 'sm';
  locked?: boolean;
  selected?: boolean;
}

function DeckSvgPattern({ deckId }: { deckId: string }) {
  if (deckId === 'alphabet') {
    return (
      <svg viewBox="0 0 80 112" className="h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id="bg-alpha" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#143242" />
            <stop offset="100%" stopColor="#0E1D2B" />
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="76" height="108" rx="4" fill="url(#bg-alpha)" />
        <rect x="6" y="6" width="68" height="100" rx="2" fill="none" stroke="#55DDE0" strokeWidth="1.5" />
        <rect x="10" y="10" width="60" height="92" rx="1" fill="none" stroke="#F2E8D5" strokeWidth="0.8" strokeDasharray="3 2" />
        <circle cx="40" cy="56" r="22" fill="#101521" stroke="#55DDE0" strokeWidth="1.5" />
        <text x="27" y="54" fill="#F2E8D5" fontFamily="Georgia, serif" fontSize="16" fontWeight="bold">A</text>
        <text x="43" y="68" fill="#55DDE0" fontFamily="Georgia, serif" fontSize="16" fontWeight="bold">Z</text>
        <line x1="28" y1="64" x2="52" y2="44" stroke="#F5C451" strokeWidth="1.5" />
        <text x="14" y="21" fill="#55DDE0" fontSize="8" fontWeight="bold">A</text>
        <text x="61" y="98" fill="#55DDE0" fontSize="8" fontWeight="bold">Ω</text>
      </svg>
    );
  }

  if (deckId === 'numerical') {
    return (
      <svg viewBox="0 0 80 112" className="h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id="bg-num" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#3B1826" />
            <stop offset="100%" stopColor="#1A0E19" />
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="76" height="108" rx="4" fill="url(#bg-num)" />
        <rect x="6" y="6" width="68" height="100" rx="2" fill="none" stroke="#EF6461" strokeWidth="1.5" />
        <path d="M12 28 H68 M12 56 H68 M12 84 H68 M26 14 V98 M54 14 V98" stroke="#EF6461" strokeOpacity="0.28" strokeWidth="1" />
        <polygon points="40,26 62,56 40,86 18,56" fill="#101521" stroke="#F5C451" strokeWidth="1.6" />
        <text x="27" y="61" fill="#F2E8D5" fontFamily="monospace" fontSize="14" fontWeight="bold">019</text>
        <circle cx="20" cy="20" r="3" fill="#EF6461" />
        <circle cx="60" cy="92" r="3" fill="#EF6461" />
      </svg>
    );
  }

  if (deckId === 'academic') {
    return (
      <svg viewBox="0 0 80 112" className="h-full w-full" aria-hidden="true">
        <rect x="2" y="2" width="76" height="108" rx="4" fill="#271947" />
        <rect x="6" y="6" width="68" height="100" rx="2" fill="none" stroke="#9B6DFF" strokeWidth="1.5" />
        <circle cx="40" cy="58" r="21" fill="none" stroke="#F5C451" strokeWidth="1.5" strokeDasharray="4 2" />
        <polygon points="40,34 62,45 40,55 18,45" fill="#F5C451" />
        <rect x="29" y="54" width="22" height="8" rx="1" fill="#F2E8D5" />
        <line x1="57" y1="47" x2="57" y2="63" stroke="#F5C451" strokeWidth="2" />
        <text x="27" y="88" fill="#C8AEFF" fontFamily="Georgia, serif" fontSize="8" fontWeight="bold">HONOR</text>
      </svg>
    );
  }

  if (deckId === 'wild') {
    return (
      <svg viewBox="0 0 80 112" className="h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id="bg-wild" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1B4332" />
            <stop offset="50%" stopColor="#311B63" />
            <stop offset="100%" stopColor="#134E4A" />
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="76" height="108" rx="4" fill="url(#bg-wild)" />
        <rect x="6" y="6" width="68" height="100" rx="2" fill="none" stroke="#65D6A6" strokeWidth="1.5" />
        <polygon points="40,22 46,45 69,45 50,59 57,82 40,68 23,82 30,59 11,45 34,45" fill="#F5C451" stroke="#101521" strokeWidth="1.5" />
        <text x="35" y="61" fill="#101521" fontFamily="Georgia, serif" fontSize="15" fontWeight="bold">?</text>
      </svg>
    );
  }

  if (deckId === 'lucky') {
    return (
      <svg viewBox="0 0 80 112" className="h-full w-full" aria-hidden="true">
        <rect x="2" y="2" width="76" height="108" rx="4" fill="#2E230B" />
        <rect x="6" y="6" width="68" height="100" rx="2" fill="none" stroke="#F5C451" strokeWidth="1.8" />
        <circle cx="33" cy="48" r="9" fill="#65D6A6" />
        <circle cx="47" cy="48" r="9" fill="#65D6A6" />
        <circle cx="33" cy="61" r="9" fill="#65D6A6" />
        <circle cx="47" cy="61" r="9" fill="#65D6A6" />
        <path d="M40 65 V84" stroke="#F5C451" strokeWidth="3" strokeLinecap="round" />
        <polygon points="40,18 42,24 48,26 42,28 40,34 38,28 32,26 38,24" fill="#F5C451" />
      </svg>
    );
  }

  if (deckId === 'specialist') {
    return (
      <svg viewBox="0 0 80 112" className="h-full w-full" aria-hidden="true">
        <rect x="2" y="2" width="76" height="108" rx="4" fill="#122645" />
        <rect x="6" y="6" width="68" height="100" rx="2" fill="none" stroke="#60A5FA" strokeWidth="1.5" />
        <circle cx="40" cy="56" r="22" fill="#0E1729" stroke="#55DDE0" strokeWidth="1.6" />
        <polygon points="40,30 45,51 66,56 45,61 40,82 35,61 14,56 35,51" fill="#F5C451" />
        <circle cx="40" cy="56" r="5" fill="#122645" stroke="#F2E8D5" strokeWidth="1.5" />
      </svg>
    );
  }

  if (deckId === 'minimalist') {
    return (
      <svg viewBox="0 0 80 112" className="h-full w-full" aria-hidden="true">
        <rect x="2" y="2" width="76" height="108" rx="4" fill="#1C222E" />
        <rect x="8" y="8" width="64" height="96" rx="1" fill="none" stroke="#F2E8D5" strokeWidth="1.4" />
        <rect x="16" y="18" width="48" height="38" fill="#F2E8D5" />
        <rect x="16" y="56" width="48" height="38" fill="#334155" />
        <circle cx="40" cy="56" r="8" fill="#F5C451" />
      </svg>
    );
  }

  // Standard Deck: Channel 88 Studio Diamond Crest
  return (
    <svg viewBox="0 0 80 112" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="bg-std" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#261B45" />
          <stop offset="100%" stopColor="#12182B" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="76" height="108" rx="4" fill="url(#bg-std)" />
      <rect x="6" y="6" width="68" height="100" rx="2" fill="none" stroke="#F5C451" strokeWidth="1.5" />
      <rect x="10" y="10" width="60" height="92" rx="1" fill="none" stroke="#9B6DFF" strokeWidth="0.9" />
      <polygon points="40,24 62,56 40,88 18,56" fill="#101521" stroke="#F5C451" strokeWidth="1.6" />
      <circle cx="40" cy="56" r="10" fill="none" stroke="#55DDE0" strokeWidth="1.4" />
      <text x="29" y="60" fill="#F5C451" fontFamily="monospace" fontSize="11" fontWeight="bold">88</text>
      <circle cx="15" cy="15" r="2.2" fill="#EF6461" />
      <circle cx="65" cy="15" r="2.2" fill="#55DDE0" />
      <circle cx="15" cy="97" r="2.2" fill="#65D6A6" />
      <circle cx="65" cy="97" r="2.2" fill="#F5C451" />
    </svg>
  );
}

export function DeckBackArt({
  deckId,
  size = 'md',
  locked = false,
  selected = false,
}: DeckBackArtProps) {
  if (size === 'sm') {
    return (
      <div
        className="relative h-10 w-7 shrink-0 overflow-hidden rounded-[3px] border border-[#F2E8D5]/80 bg-[#F2E8D5] shadow-[2px_2px_0_#D8CBB2,3px_3px_0_#171326]"
        aria-hidden="true"
      >
        <DeckSvgPattern deckId={deckId} />
      </div>
    );
  }

  return (
    <div className="relative mx-auto my-1 flex items-center justify-center py-1 pr-2">
      {/* Underlying angled card peek for physical deck feel */}
      <div
        aria-hidden="true"
        className="absolute h-[106px] w-[76px] -rotate-6 rounded-[5px] border-2 border-[#35291E] bg-[#EFE1C6] opacity-70"
      />
      {/* Main stacked deck front card-back */}
      <div
        className={`deck-stack-edge relative h-[110px] w-[78px] overflow-hidden rounded-[5px] border-2 bg-[#F2E8D5] p-0.5 transition-transform duration-200 group-hover:-translate-y-1.5 group-hover:rotate-1 ${
          selected ? 'border-[#F5C451]' : 'border-[#F2E8D5]'
        }`}
      >
        <DeckSvgPattern deckId={deckId} />
        {locked && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#101521]/60">
            <Lock className="h-6 w-6 text-[#F2E8D5]" />
          </div>
        )}
      </div>
    </div>
  );
}
