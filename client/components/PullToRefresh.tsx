"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";

interface PullToRefreshProps {
  onRefresh: () => Promise<void>;
  children: React.ReactNode;
  threshold?: number;
  maxPullDistance?: number;
  enabled?: boolean;
}

export default function PullToRefresh({
  onRefresh,
  children,
  threshold = 20,
  maxPullDistance = 60,
  enabled = true,
}: PullToRefreshProps) {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [pullDistance, setPullDistance] = useState(0);
  const [isPulling, setIsPulling] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);

  const touchStartY = useRef<number>(0);
  const touchStartTime = useRef<number>(0);
  const currentPullDistance = useRef<number>(0);
  const isAtTop = useRef<boolean>(true);
  const scrollContainer = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  const handleRefresh = useCallback(async () => {
    if (isRefreshing) return;

    setIsRefreshing(true);
    setPullDistance(threshold);

    try {
      await onRefresh();
    } catch (error) {
      console.error("Refresh error:", error);
    } finally {
      setTimeout(() => {
        setIsRefreshing(false);
        setPullDistance(0);
        setIsPulling(false);
      }, 500);
    }
  }, [isRefreshing, onRefresh, threshold]);

  const checkIfAtTop = useCallback(() => {
    if (!isHydrated) return false;

    if (!scrollContainer.current) {
      scrollContainer.current =
        document.querySelector(".h-screen-safe.overflow-y-auto") || document.documentElement || document.body;
    }

    const scrollTop = scrollContainer.current.scrollTop || window.scrollY;
    isAtTop.current = scrollTop <= 5;
    return isAtTop.current;
  }, [isHydrated]);

  const handleTouchStart = useCallback(
    (e: TouchEvent) => {
      if (!enabled || !isHydrated) return;

      const touch = e.touches[0];
      touchStartY.current = touch.clientY;
      touchStartTime.current = performance.now();
      currentPullDistance.current = 0;
      setIsPulling(false);

      checkIfAtTop();
    },
    [enabled, isHydrated, checkIfAtTop],
  );

  const handleTouchMove = useCallback(
    (e: TouchEvent) => {
      if (!enabled || !isHydrated) return;

      if (!checkIfAtTop()) {
        setIsPulling(false);
        setPullDistance(0);
        return;
      }

      const touch = e.touches[0];
      const currentY = touch.clientY;
      const deltaY = currentY - touchStartY.current;

      if (deltaY > 0) {
        e.preventDefault();

        const touchDuration = performance.now() - touchStartTime.current;

        if (touchDuration < 100) return;

        const newPullDistance = Math.min(deltaY * 0.5, maxPullDistance);
        currentPullDistance.current = newPullDistance;
        setPullDistance(newPullDistance);
        setIsPulling(true);
      }
    },
    [enabled, isHydrated, maxPullDistance, checkIfAtTop],
  );

  const handleTouchEnd = useCallback(async () => {
    if (!enabled || !isHydrated) return;

    const touchDuration = performance.now() - touchStartTime.current;

    if (isPulling && currentPullDistance.current >= threshold) {
      setIsRefreshing(true);
      try {
        await onRefresh();
      } catch (error) {
        console.error("Pull to refresh error:", error);
      } finally {
        setIsRefreshing(false);
      }
    }

    setPullDistance(0);
    setIsPulling(false);
    currentPullDistance.current = 0;
  }, [enabled, isHydrated, isPulling, threshold, onRefresh]);

  const handleScroll = useCallback(() => {
    if (!isHydrated) return;
    checkIfAtTop();
  }, [isHydrated, checkIfAtTop]);

  useEffect(() => {
    if (!isHydrated) return;

    document.addEventListener("touchstart", handleTouchStart, {
      passive: false,
    });
    document.addEventListener("touchmove", handleTouchMove, { passive: false });
    document.addEventListener("touchend", handleTouchEnd, { passive: false });
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      document.removeEventListener("touchstart", handleTouchStart);
      document.removeEventListener("touchmove", handleTouchMove);
      document.removeEventListener("touchend", handleTouchEnd);
      window.removeEventListener("scroll", handleScroll);
    };
  }, [handleTouchStart, handleTouchMove, handleTouchEnd, handleScroll, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;

    const viewport = document.querySelector('meta[name="viewport"]');
    if (viewport) {
      const content = viewport.getAttribute("content");
      if (content && !content.includes("user-scalable=no")) {
        viewport.setAttribute("content", content + ", user-scalable=no");
      }
    }
  }, [isHydrated]);

  if (!isHydrated) {
    return <>{children}</>;
  }

  return (
    <div className="relative">
      {isPulling && (
        <div
          className="fixed top-[-3.5rem] left-0 right-0 z-50 flex items-end justify-center"
          style={{
            height: `${pullDistance + 30}px`,
          }}
        >
          <div className="flex items-center justify-center">
            <div
              className={`rounded-full h-5 w-5 border-2 border-white/30 border-t-white mb-3 ${
                pullDistance >= threshold ? "animate-spin" : ""
              }`}
            ></div>
          </div>
        </div>
      )}

      {isRefreshing && (
        <div className="fixed top-[-3.5rem] left-0 right-0 z-50 flex items-center justify-center h-12">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-5 w-5 border-2 border-white/30 border-t-white"></div>
          </div>
        </div>
      )}

      <div
        style={{
          transform: isPulling ? `translateY(${Math.min(pullDistance, maxPullDistance)}px)` : "none",
          transition: isPulling ? "none" : "transform 0.3s ease-out",
        }}
      >
        {children}
      </div>
    </div>
  );
}
