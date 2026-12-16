import { memo } from 'react';

/**
 * Exact multi-tone dark-violet / obsidian-plum palette sampled from
 * `src/assets/sprites/bosses/the_proctor.png`.
 */
const PALETTE: Record<string, string> = {
  K: '#0C0C18', // 1px black-indigo pixel outline
  S: '#180C24', // Deep shadow violet
  D: '#2A1538', // Dark violet flesh
  M: '#3E1A48', // Mid plum-violet
  L: '#5A265E', // Highlight plum ridge
  H: '#844878', // Wet specular lavender sheen
};

interface PixelRect {
  x: number;
  y: number;
  w: number;
  fill: string;
}

interface CompiledGrid {
  width: number;
  height: number;
  rects: PixelRect[];
}

function compilePixelGrid(rows: readonly string[]): CompiledGrid {
  const height = rows.length;
  const width = rows.reduce((max, r) => Math.max(max, r.length), 0);
  const rects: PixelRect[] = [];

  for (let y = 0; y < height; y++) {
    const row = rows[y] ?? '';
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      const fill = PALETTE[ch];
      if (!fill) {
        x += 1;
        continue;
      }
      let end = x + 1;
      while (end < row.length && row[end] === ch) {
        end += 1;
      }
      rects.push({ x, y, w: end - x, fill });
      x = end;
    }
  }

  return { width, height, rects };
}

function renderCompiledRects(rects: readonly PixelRect[]) {
  return rects.map((r, i) => (
    <rect
      key={i}
      x={r.x}
      y={r.y}
      width={r.w}
      height={1}
      fill={r.fill}
    />
  ));
}

// 42x34 Top-Left wrapping pixel-art tentacle cluster with coiled hook tips & slime drips
const CORNER_TENTACLE_GRID = compilePixelGrid([
  'KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....',
  'KSSSSDDDDMMMMLLLLHHLLMMMDDDDSSSSSSSDDDKK..',
  'KSSDDDMMMMLLLLHHHHLLLMMMDDDDSSSSSSSSDDMMK.',
  'KSDDDMMLLLLHHHLLLLMMMMDDDSSKKKKKKKKSDDMMMK',
  'KSDDMLLLHHLLMMMMDDDDSSSKKKK........KSDDLMK',
  'KSDDMLLLLMDDDDSSSKKKKK.............KSDLMMK',
  'KSDDMMDDDDSSSKKK...................KSDMMK.',
  'KSSDDDDSSKKKK......................KSDDK..',
  'KSDDDSSKK...KKKKKKK................KKKK...',
  'KSDDSK....KKDDMMLLHKK..............K......',
  'KSDDSK..KKSDDMLLHHLLMK.............K......',
  'KSSDSK.KSSDDMLHLLMMMDK....................',
  'KSDSSKKSSDDMMLLMMDDSSK....KKKK............',
  'KSDSSKSDDMMLLLLMMDSKK...KKDDMMKK..........',
  'KSDSSKSDDMLLHHLMDSK....KSDDMLLHMK.........',
  'KSDSSKSSDMLLMMMDSSK...KSDDMLHLMMK.........',
  'KSDSSK.KSSDMMMDSKK....KSSDMMMDSSK.........',
  'KSDSSK..KKSSDDSSK......KKSDDDSKK..........',
  'KSDSSK...KSSDDMMKK.......KKKKK............',
  'KSDSSK...KSDDMLLHMK......K................',
  'KSDSSK...KSDDMLMMDK.......................',
  'KSDSSK...KSSDMMDSK........................',
  'KSDSSK....KKSDSSK.........................',
  'KSDSSK......KKKK..........................',
  'KSDDMK......K.............................',
  'KSDLMK....................................',
  'KSDLHMK...KKKK............................',
  'KSDMLMDK.KSDDMK...........................',
  'KSSDMMDSKKSDLMK...........................',
  '.KSSDMMDSSSDLMK...........................',
  '..KKSSDMMMMMMDK...........................',
  '....KKSSDDDDSSK...........................',
  '......KKKKKKKK............................',
  '........K.................................',
]);

// 22x34 Left-side reaching tentacle cluster for Corruption Lv.2+
const SIDE_TENTACLE_GRID = compilePixelGrid([
  'KKKKKK................',
  'KSSSDDKK..............',
  'KSDDMMLLKK............',
  'KSDDMLLHMMKK..........',
  'KSSDDMLHMMMDKK........',
  'KSSDDMMMDDDDSSKK......',
  'KSDDDMMMMLLLLDDDK.....',
  'KSDDMMLLHHHHLLMMDK....',
  'KSDDMLLHLLLLMMMMDDKK..',
  'KSSDMLLMMDDDDSSSDDMK..',
  'KSSDDMMDDDDSSKKKKSDDK.',
  'KSSDDDDDSSSKK...KKDDK.',
  'KSDDDSSSSKK.......KKKK',
  'KSDDDDDSSKK........K..',
  'KSDDMMLLHMK...........',
  'KSDDMLLHHLMK..........',
  'KSDDMLLMMMDK..........',
  'KSSDDMMMDSSK..........',
  'KSSDDDDSSKK...........',
  'KSDDDSSKK.............',
  'KSDDDMMLLKK...........',
  'KSDDMLLHMMKK..........',
  'KSSDMMLLMMMDK.........',
  'KSSSDDMMMDDSSK........',
  'KSSDDDDSSKKKK.........',
  'KSDDDSSKK.............',
  'KSDDDMK...............',
  'KSDLMK...KKK..........',
  'KSDLMDKKSDMMK.........',
  'KSSDMMDSSDDMK.........',
  '.KKSDDMMMMDSK.........',
  '...KKSSDDSSK..........',
  '.....KKKKKK...........',
  '.......K..............',
]);

// 30x24 Compact Top-Left wrapping tentacle for Question Cabinet & Hand Dock
const MINI_TENTACLE_GRID = compilePixelGrid([
  'KKKKKKKKKKKKKKKKKKKKKKKKKK....',
  'KSSSSDDDDMMMMLLHHLLMMMDDSSKK..',
  'KSDDDMMLLLLHHHHLLLMMMDDSSDDMK.',
  'KSDDMLLHLLMMMMDDSSSKKKKSSDDLMK',
  'KSDDMLLMMDDSSSKKKKK....KSDDLMK',
  'KSDDMMDSSKKK...........KSDMMK.',
  'KSDDSSKK..KKKKKK........KKKK..',
  'KSDSSK..KKDDMLHMK.............',
  'KSDSSK.KSDDMLLMMK.............',
  'KSDSSK.KSSDMMDSSK.............',
  'KSDSSK..KKSDSSKK..............',
  'KSDSSK...KSDMMKK..............',
  'KSDSSK...KSDMLHMK.............',
  'KSDSSK...KSSDMMDK.............',
  'KSDSSK....KKSDSSK.............',
  'KSDMK.......KKKK..............',
  'KSDLMK...KKK..................',
  'KSDLMDK.KSDMK.................',
  'KSSDMMDKSDLMK.................',
  '.KSSDDMMMMDSK.................',
  '..KKSSDDDSSK..................',
  '....KKKKKKK...................',
  '......K.......................',
  '..............................',
]);

// 120x8 Horizontal creeping pixel-art slime edge vein
const RAIL_EDGE_H_GRID = compilePixelGrid([
  'KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK',
  'SSDDDDMMMMLLLLMMDDDDSSDDDDMMMMLLLLHHLLMMMDDDDSSDDDDMMMMLLLMMMDDDDSSDDDDMMMMLLLLHHLLMMMDDDDSSDDDDMMMMLLLMMMDDDDSSDDDDMMSS',
  'KKKKSSDDMMLLMMDSSKKKKKKSDDMMLLMMDDDDSSDDMMDSSKKKKSSDDMMLLMMDSSKKKKKKSDDMMLLMMDDDDSSDDMMDSSKKKKSSDDMMLLMMDSSKKKKKKSDDMMKK',
  '....KKSSDMMDSSKK.......KKSDDMMKK....KKSSDDKK.....KKSSDMMDSSKK.......KKSDDMMKK....KKSSDDKK.....KKSSDMMDSSKK.......KKSSKK.',
  '......KKSDSSKK...........KKSDKK.......KKKK.........KKSDSSKK...........KKSDKK.......KKKK.........KKSDSSKK...........KK...',
  '........KKKK...............KK........................KKKK...............KK........................KKKK..................',
  '.........KK...........................................KK...........................................KK...................',
  '.........K............................................K............................................K....................',
]);

// 8x56 Vertical creeping pixel-art slime edge vein
const RAIL_EDGE_V_GRID = compilePixelGrid([
  'KSK.....',
  'KSDK....',
  'KDMK....',
  'KMLK....',
  'KHLK....',
  'KMLDK...',
  'KDDSSK..',
  'KSSK....',
  'KSDK....',
  'KDMK....',
  'KMLDK...',
  'KLHMDK..',
  'KMLMDK..',
  'KDDSSK..',
  'KSDK....',
  'KSSK....',
  'KSDK....',
  'KDMK....',
  'KMLK....',
  'KDDK....',
  'KSDK....',
  'KSDK....',
  'KDMK....',
  'KMLDK...',
  'KLHMDK..',
  'KMLMDK..',
  'KDDSSK..',
  'KSSK....',
  'KSDK....',
  'KDMK....',
  'KMLK....',
  'KHLK....',
  'KMLDK...',
  'KDDSSK..',
  'KSDK....',
  'KSSK....',
  'KSDK....',
  'KDMK....',
  'KMLDK...',
  'KLHMDK..',
  'KMLMDK..',
  'KDDSSK..',
  'KSDK....',
  'KSSK....',
  'KSDK....',
  'KDMK....',
  'KMLK....',
  'KHLK....',
  'KMLDK...',
  'KDDSSK..',
  'KSDK....',
  'KSSK....',
  'KSDK....',
  'KDMK....',
  'KSDK....',
  'KSK.....',
]);

export interface ProctorPixelEyeProps {
  cx: number;
  cy: number;
  scale?: number;
  urgent?: boolean;
  blinkDuration?: string;
  blinkDelay?: string;
  tiltDeg?: number;
  reducedMotion?: boolean;
  staticEye?: boolean;
}

/**
 * Stepped pixel-art watching eye matching `the_proctor.png`'s pale-pink / crimson eyes
 * with dark-violet fleshy socket and GPU cursor tracking.
 */
export function ProctorPixelEye({
  cx,
  cy,
  scale = 1,
  urgent = false,
  blinkDuration = '4.6s',
  blinkDelay = '0s',
  tiltDeg = 0,
  reducedMotion = false,
  staticEye = false,
}: ProctorPixelEyeProps) {
  const maxGx = Number((1.15 * scale).toFixed(2));
  const maxGy = Number((0.95 * scale).toFixed(2));

  return (
    <g
      transform={`translate(${cx} ${cy})${tiltDeg !== 0 ? ` rotate(${tiltDeg})` : ''}${
        scale !== 1 ? ` scale(${scale})` : ''
      }`}
    >
      {/* Stepped dark-plum pixel socket matching Proctor sprite */}
      <rect x={-4.5} y={-2} width={9} height={4} fill="#180C24" />
      <rect x={-3.5} y={-3} width={7} height={6} fill="#180C24" />
      <rect x={-3.5} y={-2} width={7} height={4} fill="#542454" />
      <g
        className={reducedMotion ? undefined : 'symbiote-eye-lid'}
        style={
          reducedMotion
            ? undefined
            : { animationDuration: blinkDuration, animationDelay: blinkDelay }
        }
      >
        {/* Pale rose-pink sclera matching sampled #FCB4C0 / #E4909C */}
        <rect x={-3} y={-1.5} width={6} height={3} fill="#E4909C" />
        <rect x={-2} y={-2} width={4} height={4} fill="#FCB4C0" />

        {/* GPU cursor-tracking pixel pupil + wet glint */}
        <g
          style={
            staticEye || reducedMotion
              ? undefined
              : {
                  transform: `translate3d(calc(var(--proctor-gaze-x, 0) * ${maxGx}px), calc(var(--proctor-gaze-y, 0) * ${maxGy}px), 0)`,
                }
          }
        >
          <rect
            x={-1}
            y={-1.5}
            width={2}
            height={3}
            fill={urgent ? '#DC2626' : '#2E0A26'}
          />
          <rect
            x={-0.5}
            y={-1}
            width={1}
            height={2}
            fill={urgent ? '#7F1D1D' : '#09010B'}
          />
          <rect x={-1.5} y={-1.5} width={1} height={1} fill="#FFF0F3" />
        </g>
      </g>
    </g>
  );
}

interface CornerTentacleProps {
  corner: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  urgent: boolean;
  reducedMotion?: boolean;
}

export const ProctorCornerTentacle = memo(function ProctorCornerTentacle({
  corner,
  urgent,
  reducedMotion = false,
}: CornerTentacleProps) {
  const { width, height, rects } = CORNER_TENTACLE_GRID;
  const flipX = corner === 'top-right' || corner === 'bottom-right';
  const flipY = corner === 'bottom-left' || corner === 'bottom-right';

  const tx = flipX ? width : 0;
  const ty = flipY ? height : 0;
  const sx = flipX ? -1 : 1;
  const sy = flipY ? -1 : 1;

  const mapX = (x: number) => (flipX ? width - x : x);
  const mapY = (y: number) => (flipY ? height - y : y);

  const animClass = reducedMotion
    ? ''
    : corner === 'top-left' || corner === 'bottom-right'
      ? 'symbiote-tendril-b'
      : 'symbiote-tendril-c';

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      shapeRendering="crispEdges"
      className={`h-[72px] w-[88px] sm:h-[88px] sm:w-[108px] drop-shadow-[0_4px_10px_rgba(0,0,0,0.92)] ${animClass}`}
    >
      <g transform={`translate(${tx} ${ty}) scale(${sx} ${sy})`}>
        {renderCompiledRects(rects)}
      </g>
      <ProctorPixelEye
        cx={mapX(8.5)}
        cy={mapY(5.5)}
        scale={0.9}
        urgent={urgent}
        tiltDeg={flipX ? 14 : -14}
        blinkDuration="4.9s"
        blinkDelay="1.1s"
        reducedMotion={reducedMotion}
      />
      {corner !== 'bottom-right' && (
        <ProctorPixelEye
          cx={mapX(5)}
          cy={mapY(14)}
          scale={0.72}
          urgent={urgent}
          tiltDeg={flipY ? -14 : 16}
          blinkDuration="5.6s"
          blinkDelay="2.6s"
          reducedMotion={reducedMotion}
        />
      )}
    </svg>
  );
});

interface SideTentacleProps {
  side: 'left' | 'right';
  urgent: boolean;
  reducedMotion?: boolean;
}

export const ProctorSideTentacle = memo(function ProctorSideTentacle({
  side,
  urgent,
  reducedMotion = false,
}: SideTentacleProps) {
  const { width, height, rects } = SIDE_TENTACLE_GRID;
  const flipX = side === 'right';
  const tx = flipX ? width : 0;
  const sx = flipX ? -1 : 1;
  const mapX = (x: number) => (flipX ? width - x : x);

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      shapeRendering="crispEdges"
      className={`h-[78px] w-[50px] drop-shadow-[0_4px_10px_rgba(0,0,0,0.92)] ${
        reducedMotion
          ? ''
          : side === 'left'
            ? 'symbiote-tendril-b'
            : 'symbiote-tendril-c'
      }`}
    >
      <g transform={`translate(${tx} 0) scale(${sx} 1)`}>
        {renderCompiledRects(rects)}
      </g>
      <ProctorPixelEye
        cx={mapX(8)}
        cy={14.5}
        scale={0.85}
        urgent={urgent}
        tiltDeg={side === 'left' ? 8 : -8}
        blinkDuration="4.1s"
        blinkDelay={side === 'left' ? '0.6s' : '2.1s'}
        reducedMotion={reducedMotion}
      />
    </svg>
  );
});

interface MiniTentacleProps {
  side: 'left' | 'right';
  showEye: boolean;
  urgent: boolean;
  reducedMotion?: boolean;
  className?: string;
}

export const ProctorMiniTentacle = memo(function ProctorMiniTentacle({
  side,
  showEye,
  urgent,
  reducedMotion = false,
  className = 'h-[54px] w-[68px] sm:h-[64px] sm:w-[80px]',
}: MiniTentacleProps) {
  const { width, height, rects } = MINI_TENTACLE_GRID;
  const flipX = side === 'right';
  const tx = flipX ? width : 0;
  const sx = flipX ? -1 : 1;
  const mapX = (x: number) => (flipX ? width - x : x);

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      shapeRendering="crispEdges"
      className={`${className} drop-shadow-[0_4px_10px_rgba(0,0,0,0.92)] ${
        reducedMotion
          ? ''
          : side === 'left'
            ? 'symbiote-tendril-a'
            : 'symbiote-tendril-b'
      }`}
    >
      <g transform={`translate(${tx} 0) scale(${sx} 1)`}>
        {renderCompiledRects(rects)}
      </g>
      {showEye && (
        <ProctorPixelEye
          cx={mapX(7.5)}
          cy={4.5}
          scale={0.78}
          urgent={urgent}
          tiltDeg={flipX ? 12 : -12}
          blinkDuration="4.4s"
          blinkDelay={side === 'left' ? '0.5s' : '1.9s'}
          reducedMotion={reducedMotion}
        />
      )}
    </svg>
  );
});

export const ProctorRailVeins = memo(function ProctorRailVeins() {
  return (
    <>
      {/* Top creeping pixel-art dark-violet rail vein */}
      <svg
        viewBox={`0 0 ${RAIL_EDGE_H_GRID.width} ${RAIL_EDGE_H_GRID.height}`}
        preserveAspectRatio="none"
        shapeRendering="crispEdges"
        className="pointer-events-none absolute top-0 left-3 right-3 h-3.5 w-[calc(100%-24px)] opacity-95"
      >
        {renderCompiledRects(RAIL_EDGE_H_GRID.rects)}
      </svg>

      {/* Bottom creeping pixel-art dark-violet rail vein */}
      <svg
        viewBox={`0 0 ${RAIL_EDGE_H_GRID.width} ${RAIL_EDGE_H_GRID.height}`}
        preserveAspectRatio="none"
        shapeRendering="crispEdges"
        className="pointer-events-none absolute bottom-0 left-3 right-3 h-3.5 w-[calc(100%-24px)] opacity-95"
      >
        <g transform={`translate(0 ${RAIL_EDGE_H_GRID.height}) scale(1 -1)`}>
          {renderCompiledRects(RAIL_EDGE_H_GRID.rects)}
        </g>
      </svg>

      {/* Left creeping pixel-art dark-violet rail vein */}
      <svg
        viewBox={`0 0 ${RAIL_EDGE_V_GRID.width} ${RAIL_EDGE_V_GRID.height}`}
        preserveAspectRatio="none"
        shapeRendering="crispEdges"
        className="pointer-events-none absolute top-3 bottom-3 left-0 h-[calc(100%-24px)] w-3 opacity-95"
      >
        {renderCompiledRects(RAIL_EDGE_V_GRID.rects)}
      </svg>

      {/* Right creeping pixel-art dark-violet rail vein */}
      <svg
        viewBox={`0 0 ${RAIL_EDGE_V_GRID.width} ${RAIL_EDGE_V_GRID.height}`}
        preserveAspectRatio="none"
        shapeRendering="crispEdges"
        className="pointer-events-none absolute top-3 bottom-3 right-0 h-[calc(100%-24px)] w-3 opacity-95"
      >
        <g transform={`translate(${RAIL_EDGE_V_GRID.width} 0) scale(-1 1)`}>
          {renderCompiledRects(RAIL_EDGE_V_GRID.rects)}
        </g>
      </svg>
    </>
  );
});
