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

// Animated paint roller that paints a frame/border
const PaintBorder: React.FC<{ progress: number; color: string; thickness: number }> = ({
  progress,
  color,
  thickness,
}) => {
  // The border draws in 4 segments: top, right, bottom, left
  // Each takes 25% of progress
  const topProg = Math.min(1, progress / 0.25);
  const rightProg = Math.min(1, Math.max(0, (progress - 0.25) / 0.25));
  const bottomProg = Math.min(1, Math.max(0, (progress - 0.5) / 0.25));
  const leftProg = Math.min(1, Math.max(0, (progress - 0.75) / 0.25));

  const margin = 60;
  const w = 1920 - margin * 2;
  const h = 1080 - margin * 2;

  return (
    <svg
      width="1920"
      height="1080"
      viewBox="0 0 1920 1080"
      style={{ position: "absolute", top: 0, left: 0, pointerEvents: "none" }}
    >
      <defs>
        <filter id="paintEdge">
          <feTurbulence type="fractalNoise" baseFrequency="0.04 0.9" numOctaves="3" seed="5" />
          <feDisplacementMap in="SourceGraphic" scale="3" />
        </filter>
      </defs>
      {/* Top */}
      <rect
        x={margin}
        y={margin}
        width={w * topProg}
        height={thickness}
        fill={color}
        rx={thickness / 2}
        filter="url(#paintEdge)"
      />
      {/* Right */}
      <rect
        x={1920 - margin - thickness}
        y={margin}
        width={thickness}
        height={h * rightProg}
        fill={color}
        rx={thickness / 2}
        filter="url(#paintEdge)"
      />
      {/* Bottom (draws right to left) */}
      <rect
        x={1920 - margin - w * bottomProg}
        y={1080 - margin - thickness}
        width={w * bottomProg}
        height={thickness}
        fill={color}
        rx={thickness / 2}
        filter="url(#paintEdge)"
      />
      {/* Left (draws bottom to top) */}
      <rect
        x={margin}
        y={1080 - margin - h * leftProg}
        width={thickness}
        height={h * leftProg}
        fill={color}
        rx={thickness / 2}
        filter="url(#paintEdge)"
      />
    </svg>
  );
};

// Paint can SVG (smaller for outro)
const SmallPaintCan: React.FC<{
  x: number;
  y: number;
  scale: number;
  opacity: number;
}> = ({ x, y, scale, opacity }) => {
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
      <svg width="100" height="120" viewBox="0 0 100 120">
        <rect x="12" y="25" width="76" height="90" rx="6" fill="#8B8B8B" />
        <rect x="16" y="30" width="68" height="80" rx="4" fill="#A0A0A0" />
        <rect x="16" y="50" width="68" height="60" rx="3" fill={COLORS.peanutButter} />
        <ellipse cx="50" cy="52" rx="30" ry="4" fill={COLORS.orange} opacity="0.5" />
        <rect x="8" y="20" width="84" height="10" rx="3" fill="#707070" />
        <path d="M 30 20 Q 50 3 70 20" fill="none" stroke="#606060" strokeWidth="4" strokeLinecap="round" />
        <rect x="22" y="58" width="56" height="35" rx="3" fill={COLORS.blue} />
        <text x="50" y="76" textAnchor="middle" fill="white" fontSize="8" fontWeight="bold" fontFamily="Arial">PB PAINTING</text>
      </svg>
    </div>
  );
};

// Sparkle for outro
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

  const twinkle = Math.sin((frame - delay) * 0.35) * 0.5 + 0.5;

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: size,
        height: size,
        transform: `scale(${appear * twinkle}) rotate(${(frame - delay) * 3}deg)`,
        opacity: appear * twinkle,
      }}
    >
      <svg viewBox="0 0 24 24" fill={COLORS.cream}>
        <path d="M12 0L14.5 9.5L24 12L14.5 14.5L12 24L9.5 14.5L0 12L9.5 9.5Z" />
      </svg>
    </div>
  );
};

// Paint splat for outro
const PaintSplat: React.FC<{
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
    config: { damping: 8, stiffness: 120, mass: 0.4 },
  });

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: size,
        height: size,
        borderRadius: "50%",
        background: `radial-gradient(circle, ${color} 0%, ${color}66 60%, transparent 100%)`,
        transform: `scale(${burst})`,
        opacity: burst * 0.5,
      }}
    />
  );
};

export const Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // ===== OUTRO TIMELINE =====
  // Frames 0-10:   Background fades in
  // Frames 5-60:   Mascot walks around painting a border frame
  // Frames 15-70:  Paint border animates around the screen edge
  // Frames 50-80:  Mascot walks to center, dips brush in can
  // Frames 80-100: Logo badge scales up in center
  // Frames 100-120: "Thanks for Watching!" bounces in
  // Frames 120-140: Contact info slides up
  // Frames 140-200: Hold with mascot doing happy bounces
  // Frames 200-240: Everything fades out

  // === Background ===
  const bgFade = interpolate(frame, [0, 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const bgShift = Math.sin(frame * 0.015) * 8;

  // === Paint border drawing ===
  const borderProgress = interpolate(frame, [15, 70], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // === Mascot following the border ===
  // Mascot position follows the border drawing path
  let mascotX: number;
  let mascotY: number;
  let mascotRotation: number;
  const margin = 60;

  if (frame < 15) {
    // Enter from bottom left
    const entry = spring({ frame: frame - 3, fps, config: { damping: 10, stiffness: 60, mass: 0.6 } });
    mascotX = -300 + entry * (margin + 100);
    mascotY = 1080 - margin - 350;
    mascotRotation = 0;
  } else if (frame <= 70) {
    // Follow the border
    const t = borderProgress;
    if (t < 0.25) {
      // Moving along top
      const seg = t / 0.25;
      mascotX = margin + seg * (1920 - margin * 2 - 200);
      mascotY = margin - 50;
      mascotRotation = 0;
    } else if (t < 0.5) {
      // Moving down right side
      const seg = (t - 0.25) / 0.25;
      mascotX = 1920 - margin - 250;
      mascotY = margin + seg * (1080 - margin * 2 - 350);
      mascotRotation = 0;
    } else if (t < 0.75) {
      // Moving along bottom (right to left)
      const seg = (t - 0.5) / 0.25;
      mascotX = 1920 - margin - 250 - seg * (1920 - margin * 2 - 200);
      mascotY = 1080 - margin - 380;
      mascotRotation = 0;
    } else {
      // Moving up left side
      const seg = (t - 0.75) / 0.25;
      mascotX = margin - 50;
      mascotY = 1080 - margin - 380 - seg * (1080 - margin * 2 - 350);
      mascotRotation = 0;
    }
  } else {
    // Walk to center area
    const toCenter = interpolate(frame, [70, 90], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const startX = margin - 50;
    const startY = margin - 50;
    mascotX = startX + toCenter * (750 - startX);
    mascotY = startY + toCenter * (350 - startY);
    mascotRotation = 0;
  }

  // Walking bob (when moving)
  const isWalking = frame < 90;
  const walkBob = isWalking ? Math.sin(frame * 0.5) * 6 : 0;
  const walkTilt = isWalking ? Math.sin(frame * 0.5) * 2 : 0;

  // Happy bounce after settling
  const happyBounce =
    frame > 100
      ? Math.abs(Math.sin((frame - 100) * 0.12)) * 15 *
        Math.max(0, 1 - (frame - 100) / 100)
      : 0;
  const happySway =
    frame > 100 ? Math.sin((frame - 100) * 0.18) * 4 : 0;

  // === Paint can in center ===
  const canAppear = spring({
    frame: frame - 60,
    fps,
    config: { damping: 10, stiffness: 100, mass: 0.4 },
  });

  // Dip motion
  const dipDown = interpolate(frame, [78, 85], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const dipUp = interpolate(frame, [87, 94], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const mascotDipY = (dipDown - dipUp) * 50;

  // === Logo badge ===
  const logoEntry = spring({
    frame: frame - 90,
    fps,
    config: { damping: 7, stiffness: 80, mass: 0.5 },
  });
  const logoScale = interpolate(logoEntry, [0, 1], [0.1, 1]);
  const logoOpacity = interpolate(logoEntry, [0, 1], [0, 1]);
  const logoPulse =
    frame > 120 ? 1 + Math.sin((frame - 120) * 0.05) * 0.015 : 1;

  // === CTA Text ===
  const ctaEntry = spring({
    frame: frame - 110,
    fps,
    config: { damping: 8, stiffness: 90, mass: 0.4 },
  });

  // === Contact info ===
  const infoOpacity = interpolate(frame, [125, 145], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const infoY = interpolate(frame, [125, 145], [25, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // === Final fade out ===
  const fadeOut = interpolate(
    frame,
    [durationInFrames - 25, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <AbsoluteFill style={{ opacity: bgFade * fadeOut }}>
      {/* Background */}
      <AbsoluteFill
        style={{
          background: `
            radial-gradient(
              ellipse at ${50 + bgShift}% 50%,
              ${COLORS.brown} 0%,
              ${COLORS.darkChocolate} 60%,
              #1a0e05 100%
            )
          `,
        }}
      />

      {/* Subtle texture */}
      <AbsoluteFill
        style={{
          backgroundImage: `
            repeating-linear-gradient(
              90deg,
              transparent,
              transparent 100px,
              ${COLORS.brown}0A 100px,
              ${COLORS.brown}0A 101px
            )
          `,
          opacity: 0.4,
        }}
      />

      {/* Paint splats from border painting */}
      {frame > 20 && (
        <>
          <PaintSplat x={200} y={50} delay={20} color={COLORS.peanutButter} size={50} />
          <PaintSplat x={900} y={40} delay={28} color={COLORS.orange} size={35} />
          <PaintSplat x={1700} y={60} delay={35} color={COLORS.peanutButter} size={45} />
          <PaintSplat x={1830} y={400} delay={42} color={COLORS.blue} size={30} />
          <PaintSplat x={1780} y={900} delay={50} color={COLORS.peanutButter} size={40} />
          <PaintSplat x={100} y={950} delay={55} color={COLORS.orange} size={35} />
          <PaintSplat x={50} y={500} delay={62} color={COLORS.peanutButter} size={45} />
        </>
      )}

      {/* Animated paint border */}
      <PaintBorder
        progress={borderProgress}
        color={COLORS.peanutButter}
        thickness={14}
      />
      {/* Inner accent border */}
      {borderProgress > 0.05 && (
        <PaintBorder
          progress={Math.max(0, borderProgress - 0.05) / 0.95}
          color={COLORS.blue}
          thickness={6}
        />
      )}

      {/* Paint can */}
      <SmallPaintCan
        x={900}
        y={520}
        scale={canAppear * 0.9}
        opacity={canAppear * (frame < 100 ? 1 : Math.max(0, 1 - (frame - 100) / 15))}
      />

      {/* Logo badge - center */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "35%",
          transform: `translate(-50%, -50%) scale(${logoScale * logoPulse})`,
          opacity: logoOpacity,
          filter: `drop-shadow(0 12px 35px rgba(0,0,0,0.5))`,
          width: 650,
          zIndex: 5,
        }}
      >
        <Img
          src={staticFile("logo-badge.png")}
          style={{
            width: "100%",
            objectFit: "contain",
          }}
        />
      </div>

      {/* Sparkles around logo */}
      {frame > 100 && (
        <>
          <Sparkle x={420} y={220} delay={105} size={24} />
          <Sparkle x={1380} y={250} delay={110} size={20} />
          <Sparkle x={550} y={160} delay={115} size={16} />
          <Sparkle x={1250} y={190} delay={108} size={22} />
          <Sparkle x={960} y={140} delay={120} size={18} />
        </>
      )}

      {/* CTA Text */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "58%",
          transform: `translate(-50%, -50%) scale(${ctaEntry})`,
          opacity: ctaEntry,
          color: COLORS.cream,
          fontSize: 48,
          fontWeight: 800,
          fontFamily: "Arial, sans-serif",
          textAlign: "center",
          textShadow: `0 4px 15px rgba(0,0,0,0.6), 0 0 40px ${COLORS.peanutButter}22`,
          whiteSpace: "nowrap",
          zIndex: 5,
        }}
      >
        Thanks for Watching!
      </div>

      {/* Contact / CTA info */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "70%",
          transform: `translate(-50%, 0) translateY(${infoY}px)`,
          opacity: infoOpacity,
          display: "flex",
          flexDirection: "row",
          gap: 60,
          zIndex: 5,
        }}
      >
        {[
          { icon: "globe", text: "peanutbutterpainting.com" },
          { icon: "phone", text: "Get a Free Quote!" },
        ].map((item, i) => (
          <div
            key={i}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
              color: COLORS.cream,
              fontSize: 28,
              fontFamily: "Arial, sans-serif",
              fontWeight: 600,
              textShadow: `0 2px 10px rgba(0,0,0,0.5)`,
            }}
          >
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: "50%",
                background: COLORS.blue,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: `0 4px 15px ${COLORS.blue}55`,
              }}
            >
              {item.icon === "globe" ? (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="white">
                  <circle cx="12" cy="12" r="10" stroke="white" strokeWidth="2" fill="none" />
                  <ellipse cx="12" cy="12" rx="4" ry="10" stroke="white" strokeWidth="1.5" fill="none" />
                  <line x1="2" y1="12" x2="22" y2="12" stroke="white" strokeWidth="1.5" />
                </svg>
              ) : (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="white">
                  <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z" />
                </svg>
              )}
            </div>
            {item.text}
          </div>
        ))}
      </div>

      {/* ===== MASCOT ===== */}
      <div
        style={{
          position: "absolute",
          left: mascotX,
          top: mascotY + walkBob + mascotDipY - happyBounce,
          width: 280,
          height: 360,
          transform: `rotate(${walkTilt + happySway}deg)`,
          transformOrigin: "center bottom",
          filter: `drop-shadow(0 15px 25px rgba(0,0,0,0.5))`,
          zIndex: 8,
        }}
      >
        <Img
          src={staticFile("mascot.png")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "contain",
          }}
        />
      </div>

      {/* Animated bottom stripe */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          width: "100%",
          height: 6,
          background: `linear-gradient(90deg, ${COLORS.blue}, ${COLORS.peanutButter}, ${COLORS.orange}, ${COLORS.blue})`,
          backgroundSize: "200% 100%",
          backgroundPosition: `${frame * 1.5}% 0`,
          zIndex: 20,
        }}
      />

      {/* Vignette */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.5) 100%)",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};
