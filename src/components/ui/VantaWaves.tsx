import { useEffect, useRef } from "react";
import * as THREE from "three";
import Waves from "vanta/src/vanta.waves.js";

type VantaInstance = {
  destroy?: () => void;
};

export const VantaWaves = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return undefined;
    }

    let instance: VantaInstance | null = null;
    try {
      instance = Waves({
        el: container,
        THREE,
        backgroundColor: 0xeaf5fb,
        color: 0x67b8d1,
        shininess: 18,
        waveHeight: 8,
        waveSpeed: 0.45,
        zoom: 0.72,
        mouseControls: false,
        touchControls: false,
        gyroControls: false,
        scale: 1,
        scaleMobile: 1.35,
        minHeight: 200,
        minWidth: 200,
      }) as VantaInstance;

      return () => {
        try {
          instance?.destroy?.();
        } catch {
          // The renderer may already be tearing down during route changes.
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
      className="dashboard-waves pointer-events-none absolute inset-0"
      aria-hidden="true"
    />
  );
};
