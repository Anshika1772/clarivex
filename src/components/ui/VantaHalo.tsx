import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import Halo from "vanta/src/vanta.halo.js";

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
  size?: number;
  amplitudeFactor?: number;
  xOffset?: number;
  yOffset?: number;
  mouseControls?: boolean;
  touchControls?: boolean;
  gyroControls?: boolean;
}

export const VantaHalo: React.FC<VantaHaloProps> = ({
  className = "",
  backgroundColor = 0x0b1020,
  baseColor = 0x863bff,
  minHeight = 700,
  size = 1.5,
  amplitudeFactor = 1.5,
  xOffset = 0,
  yOffset = 0,
  mouseControls = true,
  touchControls = true,
  gyroControls = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      container.dataset.vantaFailed = "reduced-motion";
      return undefined;
    }

    delete container.dataset.vantaFailed;

    if (container.dataset.vantaInitialized === "true") {
      return undefined;
    }

    let instance: VantaInstance | null = null;

    try {
      instance = Halo({
        el: container,
        THREE: THREE as any,
        backgroundColor,
        baseColor,
        size,
        amplitudeFactor,
        xOffset,
        yOffset,
        mouseControls,
        touchControls,
        gyroControls,
        minHeight,
        minWidth: 200,
        speed: 1.0,
      }) as VantaInstance;

      container.dataset.vantaInitialized = "true";

      return () => {
        try {
          if (instance && typeof instance.destroy === "function") {
            instance.destroy();
          }
        } catch {
          // Cleanup can fail while the WebGL context is already tearing down.
        }
        container.dataset.vantaInitialized = "false";
        delete container.dataset.vantaFailed;
      };
    } catch {
      container.dataset.vantaFailed = "true";
      container.dataset.vantaInitialized = "false";
      return undefined;
    }
  }, [
    backgroundColor,
    baseColor,
    size,
    amplitudeFactor,
    xOffset,
    yOffset,
    mouseControls,
    touchControls,
    gyroControls,
    minHeight,
  ]);

  return (
    <div
      ref={containerRef}
      className={`vanta-halo relative h-full w-full overflow-hidden ${className}`}
      style={{ height: "100%", minHeight: 0, backgroundColor: "#0b1020" }}
    />
  );
};

VantaHalo.displayName = "VantaHalo";
