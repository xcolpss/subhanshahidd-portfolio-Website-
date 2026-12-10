"use client";

import React, { forwardRef, useEffect, useImperativeHandle, useRef } from "react";

export interface SwipeRailProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

/**
 * Universal horizontal swipe rail:
 * - On real touch devices (pointerType === "touch"): 100% pure native browser momentum scrolling.
 * - On mouse / desktop narrow viewports (pointerType === "mouse"): smooth grab-and-drag scrolling
 *   that suppresses accidental link/button clicks after a horizontal drag (> 6px).
 * - Hides native scrollbars globally (WebKit, Firefox, IE/Edge) without ever disabling scrolling.
 */
const SwipeRail = forwardRef<HTMLDivElement, SwipeRailProps>(function SwipeRail(
  { children, className = "", style, onPointerDown, onPointerMove, onPointerUp, onClickCapture, ...rest },
  forwardedRef
) {
  const innerRef = useRef<HTMLDivElement>(null);
  const resetTimerRef = useRef<number | null>(null);
  const dragState = useRef({
    active: false,
    startX: 0,
    startScrollLeft: 0,
    moved: false,
  });

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) window.clearTimeout(resetTimerRef.current);
    };
  }, []);

  useImperativeHandle(forwardedRef, () => innerRef.current as HTMLDivElement, []);

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    onPointerDown?.(e);
    // Only engage JS drag-to-scroll for mouse pointers; let touch devices use pure native momentum scrolling!
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    const el = innerRef.current;
    if (!el || el.scrollWidth <= el.clientWidth + 2) return;

    dragState.current = {
      active: true,
      startX: e.clientX,
      startScrollLeft: el.scrollLeft,
      moved: false,
    };
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    onPointerMove?.(e);
    if (!dragState.current.active) return;
    const el = innerRef.current;
    if (!el) return;

    const dx = e.clientX - dragState.current.startX;
    if (Math.abs(dx) > 6) {
      dragState.current.moved = true;
    }
    el.scrollLeft = dragState.current.startScrollLeft - dx;
  }

  function handlePointerEnd(e: React.PointerEvent<HTMLDivElement>) {
    onPointerUp?.(e);
    if (dragState.current.active) {
      dragState.current.active = false;
      if (resetTimerRef.current) window.clearTimeout(resetTimerRef.current);
      // Reset moved flag after the click event loop finishes
      resetTimerRef.current = window.setTimeout(() => {
        dragState.current.moved = false;
      }, 60);
    }
  }

  function handleClickCapture(e: React.MouseEvent<HTMLDivElement>) {
    onClickCapture?.(e);
    if (dragState.current.moved) {
      e.preventDefault();
      e.stopPropagation();
    }
  }

  return (
    <div
      ref={innerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onPointerLeave={handlePointerEnd}
      onClickCapture={handleClickCapture}
      onDragStart={(e) => e.preventDefault()}
      style={{
        scrollbarWidth: "none",
        msOverflowStyle: "none",
        WebkitOverflowScrolling: "touch",
        ...style,
      }}
      className={`swipe-rail no-scrollbar min-w-0 w-full overflow-x-auto ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
});

export default SwipeRail;
