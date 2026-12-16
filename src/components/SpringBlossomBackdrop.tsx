'use client';

import React, { useId } from 'react';

interface BlossomProps {
  cx: number;
  cy: number;
  scale?: number;
  rotate?: number;
  opacity?: number;
  uid: string;
}

/** Bông hoa mai 5 cánh mềm mại kèm nhụy vàng */
function MaiBlossom({ cx, cy, scale = 1, rotate = 0, opacity = 1, uid }: BlossomProps) {
  const angles = [0, 72, 144, 216, 288];
  const stamenAngles = [0, 36, 72, 108, 144, 180, 216, 252, 288, 324];

  return (
    <g transform={`translate(${cx}, ${cy}) rotate(${rotate}) scale(${scale})`} opacity={opacity}>
      {/* Soft warm glow behind flower */}
      <circle cx="0" cy="0" r="24" fill={`url(#${uid}-glow)`} />

      {/* 5 rounded apricot blossom petals */}
      {angles.map((angle) => (
        <g key={angle} transform={`rotate(${angle})`}>
          <path
            d="M 0 -3 C -7 -8, -11 -18, -6 -25 C -2 -29, 2 -29, 6 -25 C 11 -18, 7 -8, 0 -3 Z"
            fill={`url(#${uid}-petal)`}
            stroke="rgba(255, 243, 186, 0.35)"
            strokeWidth="0.6"
          />
          <path
            d="M 0 -5 C -2.5 -11, -2.5 -18, 0 -22"
            stroke="rgba(255, 250, 220, 0.45)"
            strokeWidth="0.7"
            fill="none"
            strokeLinecap="round"
          />
        </g>
      ))}

      {/* Stamens */}
      {stamenAngles.map((angle) => {
        const rad = (angle * Math.PI) / 180;
        const len = angle % 72 === 0 ? 10 : 7.5;
        const x2 = Math.cos(rad) * len;
        const y2 = Math.sin(rad) * len;
        return (
          <g key={angle}>
            <line
              x1="0"
              y1="0"
              x2={x2}
              y2={y2}
              stroke="#FFE89C"
              strokeWidth="0.65"
              strokeOpacity="0.85"
            />
            <circle cx={x2} cy={y2} r="1.2" fill="#FFF7D1" />
          </g>
        );
      })}

      {/* Flower center */}
      <circle cx="0" cy="0" r="3.4" fill="#B87A1E" />
      <circle cx="0" cy="0" r="1.8" fill="#FDE68A" />
    </g>
  );
}

/** Nụ hoa mai chúm chím */
function MaiBud({ cx, cy, scale = 1, rotate = 0, uid }: Omit<BlossomProps, 'opacity'>) {
  return (
    <g transform={`translate(${cx}, ${cy}) rotate(${rotate}) scale(${scale})`}>
      <path d="M -3.5 3 C -3 -1, 3 -1, 3.5 3 L 0 7 Z" fill="#6B7D4E" opacity="0.85" />
      <ellipse cx="0" cy="-2" rx="4.2" ry="6" fill={`url(#${uid}-bud)`} />
      <ellipse cx="-1.2" cy="-3.5" rx="1.2" ry="2.2" fill="#FFF8D6" opacity="0.55" />
    </g>
  );
}

/** Lộc non đầu xuân */
function SpringLeaf({ cx, cy, scale = 1, rotate = 0, uid }: Omit<BlossomProps, 'opacity'>) {
  return (
    <g transform={`translate(${cx}, ${cy}) rotate(${rotate}) scale(${scale})`}>
      <path
        d="M 0 0 C -5 -6, -5 -16, 0 -22 C 5 -16, 5 -6, 0 0 Z"
        fill={`url(#${uid}-leaf)`}
        opacity="0.7"
      />
      <path d="M 0 -2 L 0 -19" stroke="rgba(255,244,196,0.3)" strokeWidth="0.6" />
    </g>
  );
}

function MaiGradientDefs({ uid }: { uid: string }) {
  return (
    <defs>
      <linearGradient id={`${uid}-branch`} x1="100%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#8C6239" />
        <stop offset="45%" stopColor="#6D4C2F" />
        <stop offset="100%" stopColor="#4A321F" />
      </linearGradient>
      <radialGradient id={`${uid}-petal`} cx="50%" cy="35%" r="65%">
        <stop offset="0%" stopColor="#FFF6C4" />
        <stop offset="52%" stopColor="#F4C44E" />
        <stop offset="100%" stopColor="#C9912A" />
      </radialGradient>
      <radialGradient id={`${uid}-bud`} cx="40%" cy="30%" r="70%">
        <stop offset="0%" stopColor="#FFF2B2" />
        <stop offset="65%" stopColor="#E5B23E" />
        <stop offset="100%" stopColor="#B88021" />
      </radialGradient>
      <radialGradient id={`${uid}-glow`} cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="rgba(255, 224, 130, 0.35)" />
        <stop offset="100%" stopColor="rgba(255, 224, 130, 0)" />
      </radialGradient>
      <linearGradient id={`${uid}-leaf`} x1="50%" y1="100%" x2="50%" y2="0%">
        <stop offset="0%" stopColor="#5C6E42" />
        <stop offset="100%" stopColor="#A6B469" />
      </linearGradient>
    </defs>
  );
}

export function SpringBlossomBackdrop() {
  const baseId = useId().replace(/:/g, '');
  const trId = `${baseId}-tr`;
  const blId = `${baseId}-bl`;

  return (
    <div
      className="fixed inset-0 pointer-events-none select-none overflow-hidden"
      aria-hidden="true"
    >
      {/* Subtle warm golden spring glow at top-right */}
      <div
        className="absolute -top-16 -right-16 w-[360px] h-[360px] sm:w-[480px] sm:h-[480px] rounded-full blur-[110px] opacity-30"
        style={{
          background:
            'radial-gradient(circle, rgba(212,168,85,0.32) 0%, rgba(244,195,175,0.12) 45%, transparent 72%)',
        }}
      />

      {/* Top-Right Main Golden Apricot Blossom Branch (Cành hoa mai chính) */}
      <svg
        viewBox="0 0 520 440"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="absolute -top-4 -right-6 w-[310px] sm:w-[440px] md:w-[520px] h-auto opacity-[0.26] animate-spring-sway origin-top-right"
      >
        <MaiGradientDefs uid={trId} />

        {/* Main gracefully curving trunk & twigs */}
        <path
          d="M 530 22 C 468 48, 404 54, 336 96 C 272 136, 212 142, 136 184 C 98 205, 68 228, 38 254"
          stroke={`url(#${trId}-branch)`}
          strokeWidth="6.5"
          strokeLinecap="round"
        />
        <path
          d="M 526 24 C 466 50, 406 56, 340 97"
          stroke="rgba(212, 168, 85, 0.25)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />

        {/* Upper sub-branch */}
        <path
          d="M 392 66 C 348 36, 292 28, 228 42 C 192 50, 162 42, 128 56"
          stroke={`url(#${trId}-branch)`}
          strokeWidth="3.6"
          strokeLinecap="round"
        />
        <path
          d="M 278 36 C 254 18, 232 14, 206 16"
          stroke={`url(#${trId}-branch)`}
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* Sweeping lower-middle twig */}
        <path
          d="M 314 110 C 330 162, 308 218, 258 268 C 232 294, 204 316, 182 350"
          stroke={`url(#${trId}-branch)`}
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M 294 222 C 260 226, 232 238, 206 254"
          stroke={`url(#${trId}-branch)`}
          strokeWidth="1.9"
          strokeLinecap="round"
        />

        {/* Right descending twig */}
        <path
          d="M 446 54 C 452 108, 428 160, 392 212 C 378 232, 366 254, 358 280"
          stroke={`url(#${trId}-branch)`}
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M 426 146 C 454 156, 476 174, 494 196"
          stroke={`url(#${trId}-branch)`}
          strokeWidth="1.8"
          strokeLinecap="round"
        />

        {/* Left delicate shoot */}
        <path
          d="M 192 156 C 172 132, 148 118, 118 112"
          stroke={`url(#${trId}-branch)`}
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* Tender spring leaves (lộc non) */}
        <SpringLeaf uid={trId} cx={455} cy={46} rotate={-35} scale={0.95} />
        <SpringLeaf uid={trId} cx={344} cy={88} rotate={-55} scale={0.85} />
        <SpringLeaf uid={trId} cx={244} cy={44} rotate={-20} scale={0.8} />
        <SpringLeaf uid={trId} cx={312} cy={182} rotate={65} scale={0.85} />
        <SpringLeaf uid={trId} cx={412} cy={184} rotate={-110} scale={0.8} />
        <SpringLeaf uid={trId} cx={166} cy={170} rotate={-45} scale={0.75} />

        {/* Unopened buds (nụ mai) */}
        <MaiBud uid={trId} cx={202} cy={17} rotate={-75} scale={0.95} />
        <MaiBud uid={trId} cx={126} cy={58} rotate={-110} scale={0.9} />
        <MaiBud uid={trId} cx={114} cy={112} rotate={-95} scale={0.85} />
        <MaiBud uid={trId} cx={42} cy={252} rotate={-130} scale={0.9} />
        <MaiBud uid={trId} cx={182} cy={350} rotate={-155} scale={0.95} />
        <MaiBud uid={trId} cx={358} cy={282} rotate={170} scale={0.9} />
        <MaiBud uid={trId} cx={494} cy={196} rotate={125} scale={0.85} />

        {/* Full & semi-open golden apricot blossoms */}
        <MaiBlossom uid={trId} cx={468} cy={56} scale={1.15} rotate={14} />
        <MaiBlossom uid={trId} cx={410} cy={78} scale={0.92} rotate={-22} />
        <MaiBlossom uid={trId} cx={348} cy={104} scale={1.08} rotate={32} />
        <MaiBlossom uid={trId} cx={292} cy={38} scale={0.88} rotate={8} />
        <MaiBlossom uid={trId} cx={180} cy={48} scale={0.74} rotate={-18} />
        <MaiBlossom uid={trId} cx={246} cy={138} scale={0.98} rotate={42} />
        <MaiBlossom uid={trId} cx={154} cy={176} scale={0.82} rotate={-12} />
        <MaiBlossom uid={trId} cx={92} cy={214} scale={0.68} rotate={24} opacity={0.9} />
        <MaiBlossom uid={trId} cx={314} cy={166} scale={0.94} rotate={-28} />
        <MaiBlossom uid={trId} cx={278} cy={246} scale={1.04} rotate={16} />
        <MaiBlossom uid={trId} cx={218} cy={302} scale={0.78} rotate={-36} opacity={0.9} />
        <MaiBlossom uid={trId} cx={434} cy={136} scale={0.96} rotate={20} />
        <MaiBlossom uid={trId} cx={396} cy={210} scale={0.84} rotate={-14} />
        <MaiBlossom uid={trId} cx={462} cy={172} scale={0.7} rotate={35} opacity={0.88} />

        {/* 3 delicate drifting golden petals */}
        <ellipse cx={210} cy={212} rx="4.5" ry="2.6" transform="rotate(-28 210 212)" fill="#F4C44E" opacity="0.65" />
        <ellipse cx={332} cy={272} rx="3.8" ry="2.2" transform="rotate(35 332 272)" fill="#FFE699" opacity="0.55" />
        <ellipse cx={126} cy={292} rx="3.4" ry="2" transform="rotate(-15 126 292)" fill="#D4A855" opacity="0.5" />
      </svg>

      {/* Bottom-Left Subtle Complementary Sprig (Cành mai phụ góc dưới trái) */}
      <svg
        viewBox="0 0 340 280"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="absolute -bottom-6 -left-8 w-[210px] sm:w-[290px] md:w-[340px] h-auto opacity-[0.18] animate-spring-sway-slow origin-bottom-left"
      >
        <MaiGradientDefs uid={blId} />

        <path
          d="M -10 278 C 44 236, 98 216, 158 174 C 198 146, 232 128, 272 104"
          stroke={`url(#${blId}-branch)`}
          strokeWidth="4.8"
          strokeLinecap="round"
        />
        <path
          d="M 96 218 C 118 176, 148 144, 184 114"
          stroke={`url(#${blId}-branch)`}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M 154 178 C 194 180, 232 172, 268 158"
          stroke={`url(#${blId}-branch)`}
          strokeWidth="2.2"
          strokeLinecap="round"
        />

        <SpringLeaf uid={blId} cx={76} cy={222} rotate={-18} scale={0.85} />
        <SpringLeaf uid={blId} cx={188} cy={156} rotate={42} scale={0.75} />

        <MaiBud uid={blId} cx={274} cy={104} rotate={58} scale={0.88} />
        <MaiBud uid={blId} cx={186} cy={112} rotate={34} scale={0.8} />
        <MaiBud uid={blId} cx={268} cy={158} rotate={76} scale={0.82} />

        <MaiBlossom uid={blId} cx={54} cy={236} scale={0.96} rotate={18} />
        <MaiBlossom uid={blId} cx={128} cy={190} scale={1.02} rotate={-24} />
        <MaiBlossom uid={blId} cx={154} cy={142} scale={0.76} rotate={10} />
        <MaiBlossom uid={blId} cx={218} cy={138} scale={0.86} rotate={-16} />
        <MaiBlossom uid={blId} cx={224} cy={174} scale={0.72} rotate={28} opacity={0.9} />
      </svg>
    </div>
  );
}
