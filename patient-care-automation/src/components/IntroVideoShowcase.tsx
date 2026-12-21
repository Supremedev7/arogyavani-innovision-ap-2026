"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Maximize,
  Pause,
  Play,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";

const VIDEO_SRC = "/video/arogyavani-explainer-v4-captioned.mp4";
const MIN_SCALE = 0.54;

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

/**
 * Exact Google Antigravity product-website intro video showcase:
 * - Near-full-bleed 16:9 container (6px horizontal inset, 36px corner radius, #111 canvas)
 * - Scroll-linked GPU scale reveal from 0.54 -> 1.0 (no tilt, no opacity fade)
 * - Idle bottom-right frosted 48x48 circular play button
 * - Desktop hover swaps native cursor for floating white "Play intro" pill
 * - Clicking opens a sleek dark modal lightbox with custom docked controls bar
 */
export function IntroVideoShowcase() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const inlineVideoRef = useRef<HTMLVideoElement | null>(null);
  const modalVideoRef = useRef<HTMLVideoElement | null>(null);
  const cursorRef = useRef<HTMLDivElement | null>(null);

  const [scale, setScale] = useState(MIN_SCALE);
  const [hovering, setHovering] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  // Scroll-linked scale reveal matching antigravity.google (0.54 -> 1.0)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced) {
      const id = requestAnimationFrame(() => setScale(1));
      return () => cancelAnimationFrame(id);
    }

    let raf = 0;
    const compute = () => {
      raf = 0;
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      // Progress from 0 (top enters bottom of viewport) to 1 (top reaches ~60px from top)
      const startY = vh * 0.96;
      const endY = Math.max(64, vh * 0.14);
      const raw = (startY - rect.top) / (startY - endY);
      const clamped = Math.max(0, Math.min(1, raw));
      // Smooth ease-out curve approximating measured 0.54 -> 0.96 -> 1.0 progression
      const eased = 1 - Math.pow(1 - clamped, 2.4);
      setScale(MIN_SCALE + (1 - MIN_SCALE) * eased);
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(compute);
    };

    compute();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  // Ensure inline preview loop plays cleanly
  useEffect(() => {
    const v = inlineVideoRef.current;
    if (!v) return;
    if (modalOpen) {
      v.pause();
    } else {
      void v.play().catch(() => {});
    }
  }, [modalOpen]);

  // Modal keyboard & scroll-lock handling
  useEffect(() => {
    if (!modalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModalOpen(false);
      if (e.key === " ") {
        e.preventDefault();
        const mv = modalVideoRef.current;
        if (!mv) return;
        if (mv.paused) {
          void mv.play().catch(() => {});
          setIsPlaying(true);
        } else {
          mv.pause();
          setIsPlaying(false);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [modalOpen]);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.pointerType !== "mouse") return;
      const box = wrapperRef.current?.getBoundingClientRect();
      const cursor = cursorRef.current;
      if (!box || !cursor) return;
      const x = e.clientX - box.left;
      const y = e.clientY - box.top;
      cursor.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
    },
    []
  );

  const openModal = () => {
    setHovering(false);
    setCurrentTime(0);
    setIsPlaying(true);
    setIsMuted(false);
    setModalOpen(true);
  };

  const togglePlay = () => {
    const mv = modalVideoRef.current;
    if (!mv) return;
    if (mv.paused) {
      void mv.play().catch(() => {});
      setIsPlaying(true);
    } else {
      mv.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    const mv = modalVideoRef.current;
    if (!mv) return;
    mv.muted = !mv.muted;
    setIsMuted(mv.muted);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const mv = modalVideoRef.current;
    const next = Number(e.target.value);
    if (!mv || !Number.isFinite(next)) return;
    mv.currentTime = next;
    setCurrentTime(next);
  };

  const handleFullscreen = () => {
    const mv = modalVideoRef.current;
    if (!mv) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => {});
    } else {
      void mv.requestFullscreen?.().catch(() => {});
    }
  };

  return (
    <>
      <section
        ref={sectionRef}
        aria-label="ArogyaVani intro video"
        className="w-full px-1.5 sm:px-[6px] overflow-x-clip flex items-center justify-center py-6 sm:py-10"
      >
        <div
          className="w-full flex items-center justify-center will-change-transform origin-center"
          style={{
            transform: `translate3d(0px, 0px, 0px) scale(${scale.toFixed(4)})`,
          }}
        >
          <div
            ref={wrapperRef}
            role="button"
            tabIndex={0}
            aria-label="Play intro"
            onClick={openModal}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                openModal();
              }
            }}
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") setHovering(true);
            }}
            onPointerLeave={() => setHovering(false)}
            onPointerMove={handlePointerMove}
            className={`relative w-full aspect-video rounded-[24px] sm:rounded-[36px] overflow-hidden bg-[#111111] leading-none focus-visible:outline-2 focus-visible:outline-[#0b6e72] focus-visible:outline-offset-4 ${
              hovering ? "md:cursor-none" : "cursor-pointer"
            }`}
          >
            <video
              ref={inlineVideoRef}
              src={VIDEO_SRC}
              muted
              loop
              playsInline
              autoPlay
              preload="metadata"
              className="w-full h-full object-cover pointer-events-none select-none"
            />

            {/* Idle bottom-right frosted 48x48 circular play button */}
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute right-[16px] bottom-[16px] sm:right-[22px] sm:bottom-[22px] z-10 h-12 w-12 rounded-full bg-white/15 backdrop-blur-xl text-white flex items-center justify-center transition-all duration-300 ${
                hovering ? "md:opacity-0 md:scale-75" : "opacity-100 scale-100"
              }`}
            >
              <Play className="h-5 w-5 fill-white ml-0.5" />
            </span>

            {/* Floating white "Play intro" pill cursor on fine-pointer hover */}
            <div
              ref={cursorRef}
              aria-hidden="true"
              className={`hidden md:flex pointer-events-none absolute top-0 left-0 z-20 will-change-transform items-center gap-2 rounded-full bg-white text-[#0b0d10] border border-black/10 pl-4 pr-6 py-3.5 shadow-[0_14px_38px_-12px_rgba(0,0,0,0.45)] transition-opacity duration-200 ${
                hovering ? "opacity-100" : "opacity-0"
              }`}
              style={{
                transform: "translate3d(-200px, -200px, 0) translate(-50%, -50%)",
              }}
            >
              <Play className="h-5 w-5 fill-[#0b0d10]" />
              <span className="text-[0.95rem] font-medium tracking-[-0.01em] whitespace-nowrap">
                Play intro
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Dark Modal Lightbox matching antigravity.google */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="ArogyaVani intro video player"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8"
        >
          {/* Backdrop */}
          <div
            onClick={() => setModalOpen(false)}
            className="absolute inset-0 bg-black/82 backdrop-blur-sm animate-[tab-fade-in_200ms_ease-out_both]"
          />

          {/* Player Shell */}
          <div className="relative z-10 w-full max-w-[min(1200px,calc(177.778dvh-220px))] animate-[tab-fade-in_380ms_cubic-bezier(0.16,1,0.3,1)_both]">
            {/* Top-right white pill close button above video */}
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              aria-label="Close video"
              className="absolute -top-12 right-0 h-10 w-[42px] rounded-full bg-white text-[#111] hover:bg-neutral-200 flex items-center justify-center shadow-lg cursor-pointer transition-colors"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="overflow-hidden rounded-2xl border border-white/15 bg-[#0b0b0c] shadow-[0_32px_90px_rgba(0,0,0,0.65)]">
              <div className="relative aspect-video bg-black">
                <video
                  ref={modalVideoRef}
                  src={VIDEO_SRC}
                  autoPlay
                  playsInline
                  onClick={togglePlay}
                  onTimeUpdate={(e) =>
                    setCurrentTime(e.currentTarget.currentTime)
                  }
                  onLoadedMetadata={(e) =>
                    setDuration(e.currentTarget.duration)
                  }
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                  onEnded={() => setIsPlaying(false)}
                  className="w-full h-full object-contain cursor-pointer"
                />
              </div>

              {/* Docked Custom Controls Bar */}
              <div className="bg-[#121214] border-t border-white/12 px-3 sm:px-4 py-2.5 flex items-center gap-3 text-white">
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={isPlaying ? "Pause video" : "Play video"}
                  className="h-8 w-8 rounded-full hover:bg-white/12 flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                >
                  {isPlaying ? (
                    <Pause className="h-4 w-4 fill-white" />
                  ) : (
                    <Play className="h-4 w-4 fill-white ml-0.5" />
                  )}
                </button>

                <input
                  type="range"
                  min={0}
                  max={duration || 100}
                  step={0.1}
                  value={currentTime}
                  onChange={handleSeek}
                  aria-label="Video progress"
                  className="flex-1 min-w-0 h-1 rounded-full appearance-none bg-white/20 cursor-pointer accent-[#0b9e97]"
                />

                <span className="text-[0.78rem] text-white/85 tabular-nums whitespace-nowrap shrink-0">
                  {formatTime(currentTime)} / {formatTime(duration)}
                </span>

                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={isMuted ? "Unmute" : "Mute"}
                  className="h-8 w-8 rounded-full hover:bg-white/12 flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                >
                  {isMuted ? (
                    <VolumeX className="h-4 w-4" />
                  ) : (
                    <Volume2 className="h-4 w-4" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleFullscreen}
                  aria-label="Toggle fullscreen"
                  className="h-8 w-8 rounded-full hover:bg-white/12 flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                >
                  <Maximize className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
