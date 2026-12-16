import { memo } from 'react';
import { getBossSpriteSrc } from '@/assets/sprites/bosses';

export type BossSpriteSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

interface BossSpriteProps {
  bossId: string | null | undefined;
  size?: BossSpriteSize;
  animated?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<BossSpriteSize, string> = {
  xs: 'h-6 w-6',
  sm: 'h-10 w-10',
  md: 'h-16 w-16',
  lg: 'h-24 w-24',
  xl: 'h-32 w-32',
};

export const BossSprite = memo(function BossSprite({
  bossId,
  size = 'md',
  animated = true,
  className = '',
}: BossSpriteProps) {
  const src = getBossSpriteSrc(bossId);

  return (
    <div
      className={`relative shrink-0 select-none ${SIZE_CLASSES[size]} ${
        animated ? 'boss-sprite-float' : ''
      } ${className}`}
    >
      <img
        src={src}
        alt=""
        aria-hidden="true"
        draggable={false}
        className="pixel-sprite h-full w-full object-contain drop-shadow-[0_3px_8px_rgba(0,0,0,0.88)]"
      />
    </div>
  );
});
