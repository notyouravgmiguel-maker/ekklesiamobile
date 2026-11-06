import React, { useEffect, useRef, useState } from 'react';
import { View, StyleSheet, Platform, useWindowDimensions } from 'react-native';
import Svg, { Path, Defs, LinearGradient, Stop } from 'react-native-svg';

export interface StrandsProps {
  listening?: boolean;
  level?: number;
  energy?: number;
  colors?: string[];
  count?: number;
  speed?: number;
  amplitude?: number;
  waviness?: number;
  thickness?: number;
  spread?: number;
  glow?: number;
  interactive?: boolean;
  clickPulse?: boolean;
  style?: any;
}

const DEFAULT_COLORS = [
  '#d95b56',
  '#ba5046',
  '#ffa24c',
  '#ffe0b3',
  '#93f1ff',
  '#3569fa',
  '#193d9b',
];

export default function Strands({
  listening = false,
  level = 0,
  energy = 0.65,
  colors = DEFAULT_COLORS,
  count = 4,
  speed = 1.0,
  amplitude = 1.0,
  waviness = 1.0,
  thickness = 2.5,
  spread = 1.0,
  glow = 1.0,
  interactive = true,
  clickPulse = true,
  style,
}: StrandsProps) {
  const { width: screenWidth } = useWindowDimensions();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const pulseRef = useRef<number>(0);

  // Native SVG state
  const [svgPaths, setSvgPaths] = useState<string[]>([]);
  const [containerDim, setContainerDim] = useState({ width: screenWidth || 360, height: 180 });

  // Web Canvas rendering
  useEffect(() => {
    if (Platform.OS !== 'web' || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = canvas.parentElement?.clientWidth || 360);
    let height = (canvas.height = canvas.parentElement?.clientHeight || 200);

    const handleResize = () => {
      if (!canvas || !canvas.parentElement) return;
      width = canvas.width = canvas.parentElement.clientWidth;
      height = canvas.height = canvas.parentElement.clientHeight;
    };
    window.addEventListener('resize', handleResize);

    let time = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      const effectiveLevel = listening ? Math.max(0.4, level || 0.6) : level || 0.15;
      const baseAmp = (height * 0.18 * amplitude * (0.8 + effectiveLevel * 1.5)) + pulseRef.current;
      pulseRef.current *= 0.94; // decay pulse

      time += 0.025 * speed * (listening ? 1.4 : 1.0);

      // Draw multi-color fluid ribbons
      for (let i = 0; i < count; i++) {
        const offset = (i / count) * Math.PI * 2;
        const color = colors[i % colors.length];

        ctx.save();
        ctx.beginPath();

        const grad = ctx.createLinearGradient(0, height / 2 - baseAmp, width, height / 2 + baseAmp);
        grad.addColorStop(0, colors[i % colors.length]);
        grad.addColorStop(0.5, colors[(i + 2) % colors.length]);
        grad.addColorStop(1, colors[(i + 4) % colors.length]);

        ctx.strokeStyle = grad;
        ctx.lineWidth = thickness * (2 + Math.sin(time + i) * 1.2);
        ctx.shadowColor = color;
        ctx.shadowBlur = 12 * glow * (listening ? 1.8 : 1.0);
        ctx.lineCap = 'round';

        const step = 6;
        for (let x = 0; x <= width; x += step) {
          const normX = x / width;
          const envelope = Math.sin(normX * Math.PI);

          const y1 = Math.sin(normX * 6 * waviness + time + offset) * baseAmp;
          const y2 = Math.cos(normX * 3.5 * waviness - time * 0.8 + i) * (baseAmp * 0.5);
          const y3 = Math.sin(normX * 9 - time * 1.2 + offset) * (baseAmp * 0.25 * energy);

          const y = height / 2 + (y1 + y2 + y3) * envelope * spread;

          if (x === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }

        ctx.stroke();
        ctx.restore();
      }

      animFrameRef.current = requestAnimationFrame(render);
    };

    render();

    const handleClick = () => {
      if (clickPulse) {
        pulseRef.current = 40;
      }
    };
    if (interactive) {
      canvas.addEventListener('click', handleClick);
    }

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      window.removeEventListener('resize', handleResize);
      if (interactive && canvas) canvas.removeEventListener('click', handleClick);
    };
  }, [listening, level, energy, colors, count, speed, amplitude, waviness, thickness, spread, glow, interactive, clickPulse]);

  // Mobile Native SVG rendering loop (runs on iOS and Android)
  useEffect(() => {
    if (Platform.OS === 'web') return;

    let time = 0;
    let isMounted = true;
    let animId: any = null;

    const animateNative = () => {
      if (!isMounted) return;
      const width = containerDim.width || screenWidth || 360;
      const height = containerDim.height || 180;

      const effectiveLevel = listening ? Math.max(0.4, level || 0.65) : level || 0.18;
      const baseAmp = height * 0.18 * amplitude * (0.8 + effectiveLevel * 1.5) + pulseRef.current;
      pulseRef.current *= 0.94;

      time += 0.03 * speed * (listening ? 1.3 : 1.0);

      const paths: string[] = [];
      const step = 8;

      for (let i = 0; i < count; i++) {
        const offset = (i / count) * Math.PI * 2;
        let d = '';

        for (let x = 0; x <= width; x += step) {
          const normX = x / width;
          const envelope = Math.sin(normX * Math.PI);

          const y1 = Math.sin(normX * 6 * waviness + time + offset) * baseAmp;
          const y2 = Math.cos(normX * 3.5 * waviness - time * 0.8 + i) * (baseAmp * 0.5);
          const y3 = Math.sin(normX * 9 - time * 1.2 + offset) * (baseAmp * 0.25 * energy);

          const y = height / 2 + (y1 + y2 + y3) * envelope * spread;

          if (x === 0) {
            d += `M ${x.toFixed(1)} ${y.toFixed(1)}`;
          } else {
            d += ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
          }
        }
        paths.push(d);
      }

      setSvgPaths(paths);
      animId = setTimeout(animateNative, 33); // ~30 FPS loop for native battery efficiency
    };

    animateNative();

    return () => {
      isMounted = false;
      if (animId) clearTimeout(animId);
    };
  }, [listening, level, energy, count, speed, amplitude, waviness, spread, containerDim, screenWidth]);

  if (Platform.OS === 'web') {
    return (
      <View style={[styles.container, style]}>
        <canvas
          ref={canvasRef as any}
          style={{
            width: '100%',
            height: '100%',
            display: 'block',
            cursor: interactive ? 'pointer' : 'default',
          }}
        />
      </View>
    );
  }

  // Native Mobile (iOS & Android) Svg Animated Ribbons
  return (
    <View
      style={[styles.container, style]}
      onLayout={(e) => {
        const { width, height } = e.nativeEvent.layout;
        if (width > 0 && height > 0) {
          setContainerDim({ width, height });
        }
      }}
    >
      <Svg
        width={containerDim.width}
        height={containerDim.height}
        viewBox={`0 0 ${containerDim.width} ${containerDim.height}`}
      >
        <Defs>
          {colors.map((c, idx) => (
            <LinearGradient
              key={`grad-${idx}`}
              id={`strandGrad-${idx}`}
              x1="0%"
              y1="0%"
              x2="100%"
              y2="100%"
            >
              <Stop offset="0%" stopColor={colors[idx % colors.length]} stopOpacity="0.95" />
              <Stop offset="50%" stopColor={colors[(idx + 2) % colors.length]} stopOpacity="0.85" />
              <Stop offset="100%" stopColor={colors[(idx + 4) % colors.length]} stopOpacity="0.9" />
            </LinearGradient>
          ))}
        </Defs>

        {svgPaths.map((dStr, idx) => (
          <Path
            key={idx}
            d={dStr}
            stroke={`url(#strandGrad-${idx % colors.length})`}
            strokeWidth={thickness * 1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        ))}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: '100%',
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
