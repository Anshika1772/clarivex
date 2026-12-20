import React, { useEffect, useRef } from "react";
import Vanta from "vanta";
import * as THREE from "three";

// Vanta does not ship official TypeScript types; cast to `any` for flexibility.
type VantaInstance = {
  destroy: () => void;
  [key: string]: any;
};

interface VantaHaloProps {
  className?: string;
  backgroundColor?: number;
  baseColor?: number;
  minHeight?: number;
}

export const VantaHalo: React.FC<VantaHaloProps> = ({
  className = "",
  backgroundColor = 0x0a0a12,
  baseColor = 0x2563eb,
  minHeight = 600,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    // Guard: prevent duplicate instances on the same element
    if (container.dataset.vantaInitialized === "true") {
      return undefined;
    }

    let instance: VantaInstance | null = null;

    try {
      instance = Vanta.HALO({
        el: container,
        THREE: THREE as any,
        backgroundColor,
        baseColor,
        mouseControls: true,
        touchControls: true,
        minHeight,
        minWidth: 200,
        scale: 1.0,
        scaleMobile: 1.0,
        speed: 1.0,
      }) as VantaInstance;

      container.dataset.vantaInitialized = "true";

      return () => {
        try {
          if (instance && typeof instance.destroy === "function") {
            instance.destroy();
          }
        } catch {
          // Ignore cleanup errors
        }
        if (container) {
          container.dataset.vantaInitialized = "false";
        }
      };
    } catch {
      // WebGL not available or Vanta failed — fall back to static background
      return undefined;
    }
  }, [backgroundColor, baseColor, minHeight]);

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden ${className}`}
      style={{ minHeight }}
    />
  );
};

VantaHalo.displayName = "VantaHalo";
