'use client';

import { useId, useMemo, useRef, useState } from 'react';
import { PuzzlePage } from '@/lib/escape-room/puzzle-components';

export default function Stage3() {
  const [brightness, setBrightness] = useState(0.18);
  const [isHoveringCurve, setIsHoveringCurve] = useState(false);
  const curveId = useId();
  const svgRef = useRef<SVGSVGElement | null>(null);
  const curvePathRef = useRef<SVGPathElement | null>(null);

  const curve = useMemo(() => {
    const startX = 36;
    const endX = 444;
    const progress = brightness;
    const handleX = startX + (endX - startX) * progress;
    const wave = Math.sin(progress * Math.PI);
    const handleY = 148 - wave * 78;

    return {
      width: 480,
      height: 220,
      path: `M ${startX} 154 C 130 20, 248 218, ${endX} 88`,
      handleX,
      handleY,
    };
  }, [brightness]);

  const revealOpacity = brightness < 0.56 ? 0 : Math.min((brightness - 0.56) / 0.26, 1) * 0.68;

  const updateBrightnessFromPointer = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    const path = curvePathRef.current;

    if (!svg || !path) {
      return;
    }

    const rect = svg.getBoundingClientRect();
    const localX = (clientX - rect.left) * (curve.width / rect.width);
    const localY = (clientY - rect.top) * (curve.height / rect.height);
    const totalLength = path.getTotalLength();

    let nearestLength = 0;
    let nearestDistance = Number.POSITIVE_INFINITY;

    for (let length = 0; length <= totalLength; length += 4) {
      const point = path.getPointAtLength(length);
      const distance = Math.hypot(point.x - localX, point.y - localY);

      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestLength = length;
      }
    }

    setBrightness(nearestLength / totalLength);
  };

  return (
    <PuzzlePage
      stage={3}
      title="Stage 3: Reverse Light"
      description="숨겨진 밝기 곡선을 더듬어 보고, 일정 밝기에서 드러나는 문구를 찾아보세요."
    >
      <div className="space-y-6">
        <div>
          <div
            className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          />

          <div className="relative space-y-4">
            <div className="space-y-2">
              <p
                className="text-center text-2xl font-semibold tracking-[0.42em] text-[#f1f1eb] transition-opacity duration-300"
                style={{ opacity: revealOpacity }}
              >
                ESCAPE
              </p>
            </div>

            <div
              className="relative mx-auto mt-6 w-full max-w-[480px]"
            >
              <svg
                viewBox={`0 0 ${curve.width} ${curve.height}`}
                className="h-[220px] w-full touch-none"
                aria-labelledby={curveId}
                role="img"
                ref={svgRef}
              >
                <title id={curveId}>Hidden curved brightness bar</title>
                <defs>
                  <filter id={`${curveId}-glow`}>
                    <feGaussianBlur stdDeviation="4.5" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                <path
                  d={curve.path}
                  fill="none"
                  stroke="rgba(255,255,255,0.04)"
                  strokeWidth="2"
                  strokeLinecap="round"
                  style={{ opacity: isHoveringCurve ? 1 : 0 }}
                />
                <path
                  d={curve.path}
                  fill="none"
                  stroke="transparent"
                  strokeWidth="48"
                  strokeLinecap="round"
                  ref={curvePathRef}
                  onPointerDown={(event) => {
                    event.currentTarget.setPointerCapture(event.pointerId);
                    updateBrightnessFromPointer(event.clientX, event.clientY);
                  }}
                  onPointerMove={(event) => {
                    if ((event.buttons & 1) !== 1) {
                      return;
                    }

                    updateBrightnessFromPointer(event.clientX, event.clientY);
                  }}
                  onPointerEnter={() => setIsHoveringCurve(true)}
                  onPointerLeave={() => setIsHoveringCurve(false)}
                />
                <circle
                  cx={curve.handleX}
                  cy={curve.handleY}
                  r="11"
                  fill="rgb(255, 255, 255)"
                  stroke="rgb(255, 255, 255)"
                  strokeWidth="1.5"
                  filter={`url(#${curveId}-glow)`}
                  style={{ opacity: isHoveringCurve ? 0.95 : 0.45 }}
                />
                <circle
                  cx={curve.handleX}
                  cy={curve.handleY}
                  r="28"
                  fill="rgba(255,255,255,0.01)"
                />
              </svg>
            </div>
          </div>
        </div>

        <p className="text-xs text-gray-500">
          보이지 않는 곡선 위를 hover하거나 드래그해 밝기를 올려 보세요. 어느 순간 숨겨진 글자가 희미하게 떠오릅니다.
        </p>
      </div>
    </PuzzlePage>
  );
}
