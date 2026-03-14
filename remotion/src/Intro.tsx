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

// Brand colors extracted from the logos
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

const PaintSplat: React.FC<{
  x: number;
  y: number;
  size: number;
  color: string;
  delay: number;
}> = ({ x, y, size, color, delay }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const splatSpring = spring({
    frame: frame - delay,
    fps,
    config: { damping: 8, stiffness: 120, mass: 0.4 },
  });

  const scale = interpolate(splatSpring, [0, 1], [0, 1]);
  const rotation = interpolate(frame - delay, [0, 60], [0, 15]);

  return (
    <div
      style={{
        position: "absolute",
        left: `${x}%`,
        top: `${y}%`,
        width: size,
        height: size,
        borderRadius: "50%",
        background: `radial-gradient(circle, ${color} 0%, ${color}88 70%, transparent 100%)`,
        transform: `scale(${scale}) rotate(${rotation}deg)`,
        opacity: scale * 0.7,
      }}
    />
  );
};

const PaintDrip: React.FC<{
  x: number;
  width: number;
  color: string;
  delay: number;
  maxHeight: number;
}> = ({ x, width, color, delay, maxHeight }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const dripProgress = spring({
    frame: frame - delay,
    fps,
    config: { damping: 15, stiffness: 40, mass: 0.8 },
  });

  const height = interpolate(dripProgress, [0, 1], [0, maxHeight]);

  return (
    <div
      style={{
        position: "absolute",
        left: `${x}%`,
        top: 0,
        width,
        height,
        background: `linear-gradient(180deg, ${color} 0%, ${color}CC 80%, transparent 100%)`,
        borderRadius: "0 0 50% 50%",
      }}
    />
  );
};

const FloatingSparkle: React.FC<{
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

  const twinkle = Math.sin((frame - delay) * 0.3) * 0.5 + 0.5;
  const drift = Math.sin((frame - delay) * 0.05) * 10;

  return (
    <div
      style={{
        position: "absolute",
        left: `${x}%`,
        top: `${y}%`,
        width: size,
        height: size,
        transform: `scale(${appear * twinkle}) translateY(${drift}px) rotate(${(frame - delay) * 3}deg)`,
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
  const { fps, width, height } = useVideoConfig();

  // Phase 1: Background paint wipe (frames 0-20)
  const bgWipe = spring({
    frame,
    fps,
    config: { damping: 12, stiffness: 60, mass: 0.8 },
  });

  // Phase 2: Mascot bounces in from below (frames 10-40)
  const mascotEntry = spring({
    frame: frame - 10,
    fps,
    config: { damping: 8, stiffness: 80, mass: 0.6 },
  });

  const mascotY = interpolate(mascotEntry, [0, 1], [height + 200, 0]);
  const mascotScale = interpolate(mascotEntry, [0, 1], [0.3, 1]);

  // Mascot wobble after landing
  const wobble =
    mascotEntry >= 0.95
      ? Math.sin((frame - 40) * 0.4) * 3 * Math.max(0, 1 - (frame - 40) / 60)
      : 0;

  // Mascot subtle bounce
  const bounce =
    mascotEntry >= 0.95
      ? Math.sin((frame - 40) * 0.2) * 8
      : 0;

  // Phase 3: Logo badge slides in from right (frames 30-55)
  const badgeEntry = spring({
    frame: frame - 30,
    fps,
    config: { damping: 10, stiffness: 70, mass: 0.5 },
  });

  const badgeX = interpolate(badgeEntry, [0, 1], [width + 400, 0]);
  const badgeScale = interpolate(badgeEntry, [0, 1], [0.5, 1]);

  // Phase 4: Tagline fade in (frames 55-75)
  const taglineOpacity = interpolate(frame, [55, 75], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const taglineY = interpolate(frame, [55, 75], [30, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Phase 5: Everything holds, then subtle pulse (frames 75+)
  const holdPulse =
    frame > 75 ? 1 + Math.sin((frame - 75) * 0.08) * 0.015 : 1;

  // Background gradient animation
  const bgRotation = frame * 0.3;

  return (
    <AbsoluteFill>
      {/* Animated gradient background */}
      <AbsoluteFill
        style={{
          background: `
            radial-gradient(
              ellipse at ${50 + Math.sin(frame * 0.02) * 10}% ${50 + Math.cos(frame * 0.02) * 10}%,
              ${COLORS.peanutButter}33 0%,
              ${COLORS.brown} 50%,
              ${COLORS.darkChocolate} 100%
            )
          `,
          transform: `scale(${interpolate(bgWipe, [0, 1], [1.5, 1])})`,
        }}
      />

      {/* Paint wipe overlay */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          background: `linear-gradient(135deg, ${COLORS.peanutButter} 0%, ${COLORS.orange} 50%, ${COLORS.peanutButter} 100%)`,
          clipPath: `circle(${interpolate(bgWipe, [0, 1], [0, 160])}% at 50% 50%)`,
          opacity: 0.15,
        }}
      />

      {/* Paint drips from top */}
      <PaintDrip x={10} width={30} color={COLORS.peanutButter} delay={5} maxHeight={200} />
      <PaintDrip x={25} width={20} color={COLORS.orange} delay={12} maxHeight={150} />
      <PaintDrip x={70} width={25} color={COLORS.peanutButter} delay={8} maxHeight={180} />
      <PaintDrip x={85} width={18} color={COLORS.blue} delay={15} maxHeight={120} />

      {/* Paint splats */}
      <PaintSplat x={8} y={65} size={120} color={COLORS.peanutButter} delay={20} />
      <PaintSplat x={80} y={20} size={90} color={COLORS.orange} delay={25} />
      <PaintSplat x={15} y={15} size={70} color={COLORS.blue} delay={30} />
      <PaintSplat x={88} y={72} size={100} color={COLORS.peanutButter} delay={22} />

      {/* Sparkles */}
      <FloatingSparkle x={5} y={30} delay={35} size={20} />
      <FloatingSparkle x={92} y={45} delay={40} size={16} />
      <FloatingSparkle x={20} y={80} delay={45} size={22} />
      <FloatingSparkle x={75} y={10} delay={38} size={18} />
      <FloatingSparkle x={50} y={5} delay={50} size={14} />
      <FloatingSparkle x={60} y={85} delay={42} size={20} />

      {/* Main content container */}
      <AbsoluteFill
        style={{
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 40,
          transform: `scale(${holdPulse})`,
        }}
      >
        {/* Mascot */}
        <div
          style={{
            transform: `translateY(${mascotY + bounce}px) scale(${mascotScale}) rotate(${wobble}deg)`,
            width: 500,
            height: 600,
            flexShrink: 0,
            filter: `drop-shadow(0 20px 40px rgba(0,0,0,0.5))`,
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

        {/* Logo Badge */}
        <div
          style={{
            transform: `translateX(${badgeX}px) scale(${badgeScale})`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 20,
          }}
        >
          <div
            style={{
              width: 700,
              filter: `drop-shadow(0 15px 30px rgba(0,0,0,0.4))`,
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

          {/* Tagline */}
          <div
            style={{
              opacity: taglineOpacity,
              transform: `translateY(${taglineY}px)`,
              color: COLORS.cream,
              fontSize: 36,
              fontWeight: 700,
              fontFamily: "Arial, sans-serif",
              textAlign: "center",
              textShadow: `0 3px 10px rgba(0,0,0,0.6), 0 0 40px ${COLORS.peanutButter}44`,
              letterSpacing: 4,
              textTransform: "uppercase",
            }}
          >
            Smooth Results, Every Time
          </div>
        </div>
      </AbsoluteFill>

      {/* Vignette */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.4) 100%)",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};
