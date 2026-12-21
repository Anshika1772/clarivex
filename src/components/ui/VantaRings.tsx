import { useEffect, useRef } from "react";
import * as THREE from "three";
import Rings from "vanta/src/vanta.rings.js";

type VantaInstance = {
  destroy?: () => void;
  rings?: Array<{ material?: { color?: { setHex?: (value: number) => void } } }>;
};

const palette = [0x2563eb, 0x38bdf8, 0x22d3ee, 0x14b8a6];

export const VantaRings = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return undefined;
    }

    let instance: VantaInstance | null = null;
    try {
      instance = Rings({
        el: container,
        THREE,
        backgroundColor: 0xf6fbff,
        backgroundAlpha: 1,
        color: 0x38bdf8,
        mouseControls: true,
        touchControls: false,
        gyroControls: false,
        minHeight: 200,
        minWidth: 200,
      }) as VantaInstance;

      instance.rings?.forEach((ring, index) => {
        ring.material?.color?.setHex?.(palette[index % palette.length]);
      });

      return () => {
        try {
          instance?.destroy?.();
        } catch {
          // The Vanta renderer can already be tearing down during route changes.
        }
      };
    } catch {
      container.dataset.vantaFailed = "true";
      return undefined;
    }
  }, []);

  return (
    <div
      ref={containerRef}
      className="new-investigation-rings pointer-events-none absolute inset-0"
      aria-hidden="true"
    />
  );
};
