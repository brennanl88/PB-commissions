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

const PaintStroke: React.FC<{
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  delay: number;
  rotation: number;
}> = ({ x, y, width: w, height: h, color, delay, rotation }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const progress = spring({
    frame: frame - delay,
    fps,
    config: { damping: 12, stiffness: 60, mass: 0.5 },
  });

  const scaleX = interpolate(progress, [0, 1], [0, 1]);

  return (
    <div
      style={{
        position: "absolute",
        left: `${x}%`,
        top: `${y}%`,
        width: w,
        height: h,
        background: `linear-gradient(90deg, ${color}00 0%, ${color} 20%, ${color} 80%, ${color}00 100%)`,
        borderRadius: h / 2,
        transform: `rotate(${rotation}deg) scaleX(${scaleX})`,
        transformOrigin: "left center",
        opacity: 0.3,
      }}
    />
  );
};

const BouncingDot: React.FC<{
  x: number;
  delay: number;
  color: string;
  size: number;
}> = ({ x, delay, color, size }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const entry = spring({
    frame: frame - delay,
    fps,
    config: { damping: 5, stiffness: 100, mass: 0.3 },
  });

  const bounceY =
    entry >= 0.9
      ? Math.abs(Math.sin((frame - delay - 20) * 0.15)) * 20
      : 0;

  return (
    <div
      style={{
        position: "absolute",
        left: `${x}%`,
        bottom: `${15 + bounceY}%`,
        width: size,
        height: size,
        borderRadius: "50%",
        background: color,
        transform: `scale(${entry})`,
        boxShadow: `0 4px 15px ${color}66`,
      }}
    />
  );
};

export const Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // Phase 1: Paint strokes sweep across (frames 0-25)
  // Phase 2: Logo drops in with bounce (frames 15-40)
  const logoEntry = spring({
    frame: frame - 15,
    fps,
    config: { damping: 7, stiffness: 90, mass: 0.5 },
  });

  const logoY = interpolate(logoEntry, [0, 1], [-400, 0]);
  const logoScale = interpolate(logoEntry, [0, 1], [0.2, 1]);
  const logoRotation = interpolate(logoEntry, [0, 1], [-15, 0]);

  // Gentle float after landing
  const float =
    logoEntry >= 0.95
      ? Math.sin((frame - 45) * 0.06) * 6
      : 0;

  // Phase 3: Mascot slides in from left (frames 25-50)
  const mascotEntry = spring({
    frame: frame - 25,
    fps,
    config: { damping: 10, stiffness: 70, mass: 0.6 },
  });

  const mascotX = interpolate(mascotEntry, [0, 1], [-600, 0]);

  // Mascot wave animation (subtle arm-like rotation)
  const wave =
    mascotEntry >= 0.95
      ? Math.sin((frame - 50) * 0.25) * 3
      : 0;

  // Phase 4: CTA text (frames 45-65)
  const ctaOpacity = interpolate(frame, [45, 65], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const ctaScale = spring({
    frame: frame - 45,
    fps,
    config: { damping: 8, stiffness: 80, mass: 0.4 },
  });

  // Phase 5: Social/contact info (frames 60-80)
  const infoOpacity = interpolate(frame, [60, 80], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const infoY = interpolate(frame, [60, 80], [20, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Final fade out (last 15 frames)
  const fadeOut = interpolate(
    frame,
    [durationInFrames - 15, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Gentle background pulse
  const bgPulse = Math.sin(frame * 0.04) * 5;

  return (
    <AbsoluteFill style={{ opacity: fadeOut }}>
      {/* Background */}
      <AbsoluteFill
        style={{
          background: `
            radial-gradient(
              ellipse at 50% ${50 + bgPulse}%,
              ${COLORS.brown} 0%,
              ${COLORS.darkChocolate} 70%,
              #1a0e05 100%
            )
          `,
        }}
      />

      {/* Decorative paint strokes */}
      <PaintStroke x={-5} y={20} width={800} height={8} color={COLORS.peanutButter} delay={2} rotation={-3} />
      <PaintStroke x={30} y={75} width={900} height={6} color={COLORS.orange} delay={6} rotation={2} />
      <PaintStroke x={60} y={10} width={600} height={10} color={COLORS.blue} delay={4} rotation={-1} />
      <PaintStroke x={-10} y={88} width={700} height={7} color={COLORS.peanutButter} delay={8} rotation={1} />

      {/* Bouncing dots decoration */}
      <BouncingDot x={10} delay={40} color={COLORS.peanutButter} size={14} />
      <BouncingDot x={30} delay={44} color={COLORS.blue} size={10} />
      <BouncingDot x={50} delay={42} color={COLORS.orange} size={12} />
      <BouncingDot x={70} delay={46} color={COLORS.cream} size={10} />
      <BouncingDot x={90} delay={48} color={COLORS.peanutButter} size={14} />

      {/* Main content */}
      <AbsoluteFill
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 20,
        }}
      >
        {/* Top section: Mascot + Logo */}
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 20,
          }}
        >
          {/* Mascot */}
          <div
            style={{
              transform: `translateX(${mascotX}px) rotate(${wave}deg)`,
              width: 320,
              height: 400,
              flexShrink: 0,
              filter: `drop-shadow(0 15px 30px rgba(0,0,0,0.5))`,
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

          {/* Logo badge */}
          <div
            style={{
              transform: `translateY(${logoY + float}px) scale(${logoScale}) rotate(${logoRotation}deg)`,
              width: 550,
              filter: `drop-shadow(0 10px 25px rgba(0,0,0,0.4))`,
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
        </div>

        {/* CTA Text */}
        <div
          style={{
            opacity: ctaOpacity,
            transform: `scale(${ctaScale})`,
            color: COLORS.cream,
            fontSize: 42,
            fontWeight: 800,
            fontFamily: "Arial, sans-serif",
            textAlign: "center",
            textShadow: `0 3px 15px rgba(0,0,0,0.5)`,
            marginTop: 10,
          }}
        >
          Thanks for Watching!
        </div>

        {/* Contact / Social info */}
        <div
          style={{
            opacity: infoOpacity,
            transform: `translateY(${infoY}px)`,
            display: "flex",
            flexDirection: "row",
            gap: 50,
            marginTop: 15,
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
                gap: 12,
                color: COLORS.cream,
                fontSize: 26,
                fontFamily: "Arial, sans-serif",
                fontWeight: 600,
                textShadow: `0 2px 8px rgba(0,0,0,0.4)`,
              }}
            >
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: "50%",
                  background: COLORS.blue,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 20,
                  boxShadow: `0 4px 12px ${COLORS.blue}44`,
                }}
              >
                {item.icon === "globe" ? (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
                    <circle cx="12" cy="12" r="10" stroke="white" strokeWidth="2" fill="none" />
                    <ellipse cx="12" cy="12" rx="4" ry="10" stroke="white" strokeWidth="1.5" fill="none" />
                    <line x1="2" y1="12" x2="22" y2="12" stroke="white" strokeWidth="1.5" />
                  </svg>
                ) : (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
                    <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z" />
                  </svg>
                )}
              </div>
              {item.text}
            </div>
          ))}
        </div>
      </AbsoluteFill>

      {/* Bottom decorative bar */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          width: "100%",
          height: 6,
          background: `linear-gradient(90deg, ${COLORS.blue}, ${COLORS.peanutButter}, ${COLORS.orange}, ${COLORS.blue})`,
          backgroundSize: "200% 100%",
          backgroundPosition: `${frame * 2}% 0`,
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
