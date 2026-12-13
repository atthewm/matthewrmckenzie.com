"use client";

// ============================================================================
// BOARD CAMERA
// ============================================================================
// Pan and zoom for a pinboard viewport: wheel or trackpad pinch zooms around
// the cursor, dragging empty board pans, two fingers pinch on touch screens.
// ============================================================================

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from "react";
import { boardColumns, computeLayout, type BoardGroup } from "@/lib/boardLayout";

export interface Camera {
  x: number;
  y: number;
  scale: number;
}

export const MIN_SCALE = 0.25;
export const MAX_SCALE = 2.5;
const WHEEL_ZOOM_SPEED = 0.0015;
const PINCH_WHEEL_SPEED = 0.01;
const MIN_READABLE_FIT = 0.60;
const OPENING_SCALE = 1.2;

/** Zoom so that the world point under (px, py) stays under it. */
export function zoomAround(camera: Camera, px: number, py: number, nextScale: number): Camera {
  // Fit may show a large recipe collection below the manual zoom floor.
  const minimum = Math.min(MIN_SCALE, camera.scale);
  const scale = Math.min(MAX_SCALE, Math.max(minimum, nextScale));
  const ratio = scale / camera.scale;
  return { scale, x: px - (px - camera.x) * ratio, y: py - (py - camera.y) * ratio };
}

export function fitCamera(viewW: number, viewH: number, worldW: number, worldH: number): Camera {
  const scale = Math.min(OPENING_SCALE, viewW / worldW, viewH / worldH);
  return { scale, x: (viewW - worldW * scale) / 2, y: (viewH - worldH * scale) / 2 };
}

/** Tall collections start at the top with every column in view. */
export function initialCamera(viewW: number, viewH: number, worldW: number, worldH: number): Camera {
  const fitted = fitCamera(viewW, viewH, worldW, worldH);
  if (fitted.scale >= MIN_READABLE_FIT) return fitted;
  const scale = Math.min(OPENING_SCALE, viewW / worldW);
  return { scale, x: (viewW - worldW * scale) / 2, y: 0 };
}

export function useBoardCamera(
  viewportRef: RefObject<HTMLDivElement | null>,
  groups: BoardGroup[],
) {
  const [columns, setColumns] = useState(2);
  const layout = useMemo(() => computeLayout(groups, columns), [groups, columns]);
  const [camera, setCamera] = useState<Camera>({ x: 0, y: 0, scale: 1 });
  const cameraRef = useRef(camera);
  cameraRef.current = camera;

  const fit = useCallback(() => {
    const el = viewportRef.current;
    if (el) setCamera(fitCamera(el.clientWidth, el.clientHeight, layout.width, layout.height));
  }, [viewportRef, layout]);

  const reset = useCallback(() => {
    const el = viewportRef.current;
    if (!el?.clientWidth || !el.clientHeight) return;
    setColumns(boardColumns(el.clientWidth));
    setCamera(initialCamera(el.clientWidth, el.clientHeight, layout.width, layout.height));
  }, [viewportRef, layout]);

  // Reframe when switching folders, rotating a phone or resizing a window.
  useLayoutEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    reset();
    const observer = new ResizeObserver(reset);
    observer.observe(el);
    return () => observer.disconnect();
  }, [viewportRef, reset]);

  // Wheel must be a non-passive native listener so preventDefault stops page scroll.
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      const speed = e.ctrlKey ? PINCH_WHEEL_SPEED : WHEEL_ZOOM_SPEED;
      const factor = Math.exp(-e.deltaY * speed);
      setCamera((c) => zoomAround(c, e.clientX - rect.left, e.clientY - rect.top, c.scale * factor));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [viewportRef]);

  const zoomBy = useCallback(
    (factor: number) => {
      const el = viewportRef.current;
      if (!el) return;
      setCamera((c) => zoomAround(c, el.clientWidth / 2, el.clientHeight / 2, c.scale * factor));
    },
    [viewportRef],
  );

  const panBy = useCallback((dx: number, dy: number) => {
    setCamera((c) => ({ ...c, x: c.x + dx, y: c.y + dy }));
  }, []);

  return { layout, camera, cameraRef, setCamera, fit, reset, zoomBy, panBy };
}
