import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const COLORS = {
  brown: "#4A2810",
  peanutButter: "#C8943E",
  lightTan: "#F5E6C8",
  blue: "#2B7DB9",
  darkChocolate: "#3D2212",
  orange: "#E89420",
  cream: "#FFF8EC",
  white: "#FFFFFF",
};

// SVG Paint Can component
const PaintCan: React.FC<{
  x: number;
  y: number;
  scale: number;
  opacity: number;
  liquidLevel: number;
}> = ({ x, y, scale, opacity, liquidLevel }) => {
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `scale(${scale})`,
        opacity,
        transformOrigin: "center bottom",
      }}
    >
      <svg width="160" height="180" viewBox="0 0 160 180">
        {/* Can body */}
        <rect x="20" y="40" width="120" height="130" rx="8" fill="#8B8B8B" />
        <rect x="25" y="45" width="110" height="120" rx="5" fill="#A0A0A0" />
        {/* Paint inside */}
        <rect
          x="25"
          y={45 + 120 * (1 - liquidLevel)}
          width="110"
          height={120 * liquidLevel}
          rx="3"
          fill={COLORS.peanutButter}
        />
        {/* Paint surface shine */}
        <ellipse
          cx="80"
          cy={45 + 120 * (1 - liquidLevel) + 5}
          rx="50"
          ry="5"
          fill={COLORS.orange}
          opacity={0.6}
        />
        {/* Can rim */}
        <rect x="15" y="35" width="130" height="12" rx="4" fill="#707070" />
        <rect x="15" y="35" width="130" height="6" rx="3" fill="#909090" />
        {/* Handle */}
        <path
          d="M 50 35 Q 80 5 110 35"
          fill="none"
          stroke="#606060"
          strokeWidth="6"
          strokeLinecap="round"
        />
        {/* Label */}
        <rect x="35" y="75" width="90" height="55" rx="4" fill={COLORS.blue} />
        <rect x="38" y="78" width="84" height="49" rx="3" fill={COLORS.blue} stroke={COLORS.cream} strokeWidth="1" />
        <text x="80" y="100" textAnchor="middle" fill="white" fontSize="11" fontWeight="bold" fontFamily="Arial">
          PEANUT BUTTER
        </text>
        <text x="80" y="118" textAnchor="middle" fill="white" fontSize="13" fontWeight="bold" fontFamily="Arial">
          PAINTING
        </text>
        {/* Drips on side */}
        <path d="M 30 45 Q 28 60 30 70" fill={COLORS.peanutButter} stroke={COLORS.peanutButter} strokeWidth="4" strokeLinecap="round" />
        <path d="M 125 45 Q 128 55 126 65" fill={COLORS.peanutButter} stroke={COLORS.peanutButter} strokeWidth="3" strokeLinecap="round" />
      </svg>
    </div>
  );
};

// Animated paint brush stroke that draws across the screen
const CutLineStroke: React.FC<{
  progress: number;
  y: number;
  thickness: number;
  color: string;
}> = ({ progress, y, thickness, color }) => {
  const width = 1920;
  const drawWidth = width * progress;

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: y - thickness / 2,
        width: drawWidth,
        height: thickness,
        overflow: "hidden",
      }}
    >
      {/* Main stroke body */}
      <svg width={drawWidth} height={thickness} style={{ display: "block" }}>
        <defs>
          <linearGradient id="strokeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={color} stopOpacity="0.3" />
            <stop offset="5%" stopColor={color} stopOpacity="0.9" />
            <stop offset="90%" stopColor={color} stopOpacity="1" />
            <stop offset="100%" stopColor={color} stopOpacity="0.8" />
          </linearGradient>
          {/* Brush texture */}
          <filter id="brushTexture">
            <feTurbulence type="fractalNoise" baseFrequency="0.03 0.8" numOctaves="4" seed="2" />
            <feDisplacementMap in="SourceGraphic" scale="4" />
          </filter>
        </defs>
        {/* Thick paint stroke with texture */}
        <rect
          x="0"
          y="2"
          width={drawWidth}
          height={thickness - 4}
          fill="url(#strokeGrad)"
          rx={thickness / 2}
          filter="url(#brushTexture)"
        />
        {/* Highlight line on top */}
        <rect
          x="10"
          y={thickness * 0.2}
          width={drawWidth - 20}
          height={thickness * 0.15}
          fill="white"
          opacity="0.15"
          rx="2"
        />
      </svg>
      {/* Drips from the stroke */}
      {progress > 0.3 && (
        <>
          <PaintDrip x={drawWidth * 0.3} delay={0} color={color} maxHeight={40 * progress} />
          <PaintDrip x={drawWidth * 0.5} delay={0} color={color} maxHeight={60 * progress} />
          <PaintDrip x={drawWidth * 0.7} delay={0} color={color} maxHeight={35 * progress} />
          <PaintDrip x={drawWidth * 0.85} delay={0} color={color} maxHeight={50 * progress} />
        </>
      )}
    </div>
  );
};

const PaintDrip: React.FC<{
  x: number;
  delay: number;
  color: string;
  maxHeight: number;
}> = ({ x, delay: _delay, color, maxHeight }) => {
  const frame = useCurrentFrame();
  const dripHeight = Math.min(maxHeight, Math.max(0, (frame - 80) * 1.5));

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: "100%",
        width: 6,
        height: dripHeight,
        background: `linear-gradient(180deg, ${color} 0%, ${color}88 70%, transparent 100%)`,
        borderRadius: "0 0 3px 3px",
      }}
    />
  );
};

// Paint splatter that bursts on impact
const PaintBurst: React.FC<{
  x: number;
  y: number;
  delay: number;
  color: string;
  size: number;
}> = ({ x, y, delay, color, size }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const burst = spring({
    frame: frame - delay,
    fps,
    config: { damping: 6, stiffness: 150, mass: 0.3 },
  });

  if (frame < delay) return null;

  const drops = Array.from({ length: 8 }, (_, i) => {
    const angle = (i / 8) * Math.PI * 2 + Math.random() * 0.5;
    const dist = (size * 0.3 + (i % 3) * size * 0.15) * burst;
    const dropSize = 4 + (i % 3) * 3;
    return {
      cx: Math.cos(angle) * dist,
      cy: Math.sin(angle) * dist,
      r: dropSize * burst,
    };
  });

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        pointerEvents: "none",
      }}
    >
      <svg
        width={size * 2}
        height={size * 2}
        viewBox={`${-size} ${-size} ${size * 2} ${size * 2}`}
        style={{ overflow: "visible" }}
      >
        {/* Center splat */}
        <circle cx="0" cy="0" r={size * 0.2 * burst} fill={color} opacity={0.8} />
        {/* Radial drops */}
        {drops.map((d, i) => (
          <circle key={i} cx={d.cx} cy={d.cy} r={d.r} fill={color} opacity={0.6} />
        ))}
      </svg>
    </div>
  );
};

// Sparkle star
const Sparkle: React.FC<{
  x: number;
  y: number;
  delay: number;
  size: number;
}> = ({ x, y, delay, size }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const appear = spring({
    frame: frame - delay,
    fps,
    config: { damping: 6, stiffness: 100, mass: 0.3 },
  });

  const twinkle = Math.sin((frame - delay) * 0.4) * 0.5 + 0.5;

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: size,
        height: size,
        transform: `scale(${appear * twinkle}) rotate(${(frame - delay) * 4}deg)`,
        opacity: appear * twinkle,
      }}
    >
      <svg viewBox="0 0 24 24" fill={COLORS.cream}>
        <path d="M12 0L14.5 9.5L24 12L14.5 14.5L12 24L9.5 14.5L0 12L9.5 9.5Z" />
      </svg>
    </div>
  );
};

export const Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // ===== SCENE TIMELINE =====
  // Frames 0-15:   Background fades in, paint can appears
  // Frames 15-40:  Mascot walks in from left, stops at paint can
  // Frames 40-65:  Mascot dips down (dipping brush), comes back up
  // Frames 65-160: Mascot walks right painting a cut line across screen
  // Frames 140-180: Logo revealed behind the cut line / paint splatter burst
  // Frames 180-270: Logo + tagline hold, mascot does a happy bounce

  // === Background ===
  const bgFade = interpolate(frame, [0, 15], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // === Paint Can ===
  const canEntry = spring({
    frame: frame - 5,
    fps,
    config: { damping: 10, stiffness: 100, mass: 0.5 },
  });
  const canExitProgress = interpolate(frame, [70, 90], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const canOpacity = canEntry * (1 - canExitProgress);
  const canScale = canEntry * (1 - canExitProgress * 0.5);

  // Paint can liquid goes down when mascot dips
  const liquidLevel = interpolate(frame, [40, 60], [0.85, 0.55], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // === Mascot Movement ===
  // Phase 1: Walk in from left to paint can position
  const walkIn = spring({
    frame: frame - 15,
    fps,
    config: { damping: 12, stiffness: 50, mass: 0.8 },
  });
  const mascotWalkInX = interpolate(walkIn, [0, 1], [-500, 200]);

  // Phase 2: Dip down to paint can
  const dipDown = interpolate(frame, [40, 50], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const dipUp = interpolate(frame, [52, 62], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const dipY = dipDown * 80 - dipUp * 80;

  // Phase 3: Walk across screen painting
  const walkAcross = interpolate(frame, [65, 160], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const mascotPaintX = interpolate(walkAcross, [0, 1], [200, 1600]);

  // Combine mascot X position
  const mascotX = frame < 65 ? mascotWalkInX : mascotPaintX;

  // Walking bob animation
  const isWalking =
    (frame > 15 && frame < 40) || (frame > 65 && frame < 160);
  const walkBob = isWalking ? Math.sin(frame * 0.6) * 8 : 0;
  const walkTilt = isWalking ? Math.sin(frame * 0.6) * 2 : 0;

  // Phase 4: Happy bounce at the end
  const happyBounce =
    frame > 180
      ? Math.abs(Math.sin((frame - 180) * 0.15)) * 25 *
        Math.max(0, 1 - (frame - 180) / 90)
      : 0;
  const happySway =
    frame > 180
      ? Math.sin((frame - 180) * 0.2) * 5
      : 0;

  // Mascot Y combines dip + walk bob + happy bounce
  const mascotY = frame < 65
    ? dipY + walkBob
    : frame < 160
    ? walkBob
    : -happyBounce;

  // Mascot rotation
  const mascotRotation = frame < 65
    ? walkTilt
    : frame < 160
    ? walkTilt
    : happySway;

  // === Cut Line (paint stroke) ===
  const cutLineProgress = interpolate(frame, [70, 155], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // === Logo Reveal ===
  const logoReveal = spring({
    frame: frame - 145,
    fps,
    config: { damping: 8, stiffness: 60, mass: 0.6 },
  });
  const logoScale = interpolate(logoReveal, [0, 1], [0.3, 1]);
  const logoOpacity = interpolate(logoReveal, [0, 1], [0, 1]);

  // Logo hold pulse
  const logoPulse =
    frame > 190 ? 1 + Math.sin((frame - 190) * 0.06) * 0.02 : 1;

  // === Tagline ===
  const taglineOpacity = interpolate(frame, [195, 215], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const taglineY = interpolate(frame, [195, 215], [30, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // === Background movement ===
  const bgShiftX = Math.sin(frame * 0.01) * 20;
  const bgShiftY = Math.cos(frame * 0.01) * 10;

  return (
    <AbsoluteFill style={{ opacity: bgFade }}>
      {/* Animated background */}
      <AbsoluteFill
        style={{
          background: `
            radial-gradient(
              ellipse at ${50 + bgShiftX}% ${45 + bgShiftY}%,
              ${COLORS.brown} 0%,
              ${COLORS.darkChocolate} 60%,
              #1a0e05 100%
            )
          `,
        }}
      />

      {/* Subtle wall texture pattern */}
      <AbsoluteFill
        style={{
          backgroundImage: `
            repeating-linear-gradient(
              90deg,
              transparent,
              transparent 80px,
              ${COLORS.brown}11 80px,
              ${COLORS.brown}11 81px
            ),
            repeating-linear-gradient(
              0deg,
              transparent,
              transparent 80px,
              ${COLORS.brown}11 80px,
              ${COLORS.brown}11 81px
            )
          `,
          opacity: 0.5,
        }}
      />

      {/* Paint can */}
      <PaintCan
        x={240}
        y={580}
        scale={canScale * 1.2}
        opacity={canOpacity}
        liquidLevel={liquidLevel}
      />

      {/* Splash when dipping */}
      {frame >= 48 && frame <= 65 && (
        <PaintBurst
          x={290}
          y={600}
          delay={48}
          color={COLORS.peanutButter}
          size={40}
        />
      )}

      {/* The cut line / paint stroke */}
      {cutLineProgress > 0 && (
        <CutLineStroke
          progress={cutLineProgress}
          y={480}
          thickness={28}
          color={COLORS.peanutButter}
        />
      )}

      {/* Second thinner cut line above */}
      {cutLineProgress > 0.1 && (
        <CutLineStroke
          progress={Math.max(0, cutLineProgress - 0.1) / 0.9}
          y={450}
          thickness={12}
          color={COLORS.orange}
        />
      )}

      {/* Paint burst when cut line finishes */}
      {frame >= 150 && (
        <>
          <PaintBurst x={1700} y={470} delay={150} color={COLORS.peanutButter} size={60} />
          <PaintBurst x={1650} y={490} delay={153} color={COLORS.orange} size={40} />
        </>
      )}

      {/* Logo - revealed as cut line passes */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "38%",
          transform: `translate(-50%, -50%) scale(${logoScale * logoPulse})`,
          opacity: logoOpacity,
          filter: `drop-shadow(0 15px 40px rgba(0,0,0,0.6))`,
          width: 800,
        }}
      >
        <Img
          src={staticFile("logo-horizontal.png")}
          style={{
            width: "100%",
            objectFit: "contain",
          }}
        />
      </div>

      {/* Sparkles around logo after reveal */}
      {frame > 160 && (
        <>
          <Sparkle x={350} y={200} delay={165} size={28} />
          <Sparkle x={1450} y={250} delay={170} size={22} />
          <Sparkle x={500} y={150} delay={175} size={18} />
          <Sparkle x={1300} y={180} delay={168} size={24} />
          <Sparkle x={900} y={120} delay={180} size={20} />
          <Sparkle x={700} y={500} delay={185} size={16} />
          <Sparkle x={1100} y={480} delay={172} size={22} />
        </>
      )}

      {/* Tagline below logo */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "62%",
          transform: `translate(-50%, 0) translateY(${taglineY}px)`,
          opacity: taglineOpacity,
          color: COLORS.cream,
          fontSize: 40,
          fontWeight: 700,
          fontFamily: "Arial, sans-serif",
          textAlign: "center",
          textShadow: `0 3px 15px rgba(0,0,0,0.7), 0 0 60px ${COLORS.peanutButter}33`,
          letterSpacing: 6,
          textTransform: "uppercase",
          whiteSpace: "nowrap",
        }}
      >
        Smooth Results, Every Time
      </div>

      {/* ===== MASCOT ===== */}
      <div
        style={{
          position: "absolute",
          left: mascotX - 175,
          top: 280 + mascotY,
          width: 350,
          height: 450,
          transform: `rotate(${mascotRotation}deg)`,
          transformOrigin: "center bottom",
          filter: `drop-shadow(0 20px 30px rgba(0,0,0,0.5))`,
          zIndex: 10,
        }}
      >
        <Img
          src={staticFile("mascot-full.png")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "contain",
          }}
        />
      </div>

      {/* Animated bottom paint stripe */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          width: "100%",
          height: 8,
          background: `linear-gradient(90deg, ${COLORS.blue}, ${COLORS.peanutButter}, ${COLORS.orange}, ${COLORS.blue})`,
          backgroundSize: "200% 100%",
          backgroundPosition: `${frame * 1.5}% 0`,
        }}
      />

      {/* Vignette */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.45) 100%)",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};
