"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent, MouseEvent, ReactNode } from "react";
import { createPortal, flushSync } from "react-dom";

interface SelectedVideo {
  card: HTMLElement;
  trigger: HTMLAnchorElement;
  name: string;
  src: string;
  native: boolean;
  poster?: string;
  captions?: string;
}

interface CarouselProps {
  children: ReactNode;
  total: number;
  portrait?: boolean;
}

export function TestimonialCarousel({ children, total, portrait = false }: CarouselProps) {
  const track = useRef<HTMLDivElement>(null);
  const nativePlayer = useRef<HTMLVideoElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const stops = useRef<number[]>([]);
  const [current, setCurrent] = useState(0);
  const [pageCount, setPageCount] = useState(0);
  const [hint, setHint] = useState(true);
  const scrollable = pageCount > 1;
  const [video, setVideo] = useState<SelectedVideo | null>(null);
  const trackId = useId();

  useEffect(() => {
    const element = track.current;
    if (!element) return;

    const updatePosition = () => {
      const points = stops.current;
      const left = element.scrollLeft;
      const nearest = points.reduce((best, point, index) =>
        Math.abs(point - left) < Math.abs(points[best] - left) ? index : best, 0);
      setCurrent(nearest);
    };
    const measure = () => {
      const cards = Array.from(element.children);
      const start = cards[0]?.getBoundingClientRect().left ?? 0;
      const end = element.scrollWidth - element.clientWidth;
      const points = [0];
      for (const card of cards) {
        const offset = Math.min(end, card.getBoundingClientRect().left - start);
        // Several cards can share the last reachable position on wider screens.
        if (offset - points[points.length - 1] > 1) points.push(offset);
      }
      stops.current = points;
      setPageCount(points.length);
      updatePosition();
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    function onScroll() {
      setHint(false);
      updatePosition();
    }
    element.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      observer.disconnect();
      element.removeEventListener("scroll", onScroll);
    };
  }, [total]);

  function move(direction: -1 | 1) {
    const element = track.current;
    if (!element) return;
    const left = element.scrollLeft;
    const next = direction === 1
      ? stops.current.find(point => point > left + 1)
      : stops.current.findLast(point => point < left - 1);
    if (next !== undefined) element.scrollTo({ left: next });
  }

  function navigate(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === " " && event.target instanceof HTMLAnchorElement && event.target.hasAttribute("data-speaker")) {
      event.preventDefault();
      event.target.click();
      return;
    }
    if (event.target !== event.currentTarget || !scrollable) return;
    switch (event.key) {
      case "ArrowLeft": move(-1); break;
      case "ArrowRight": move(1); break;
      case "Home": track.current?.scrollTo({ left: 0 }); break;
      case "End": track.current?.scrollTo({ left: stops.current.at(-1) }); break;
      default: return;
    }
    event.preventDefault();
  }

  function openPlayer(event: MouseEvent<HTMLDivElement>) {
    if (event.button || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[data-speaker]") : null;
    const card = link?.closest<HTMLElement>(".izi-testi");
    if (!link || !card) return;
    event.preventDefault();
    releasePlayback();
    // Mount the element during the gesture so mobile browsers can start audible playback.
    flushSync(() => setVideo({
      card,
      trigger: link,
      src: link.href,
      name: link.dataset.speaker!,
      native: link.type === "video/mp4",
      poster: link.querySelector("img")?.currentSrc,
      captions: link.dataset.captions,
    }));
    closeButton.current?.focus({ preventScroll: true });
    nativePlayer.current?.play().catch(() => { /* The native play control remains available. */ });
  }

  function releasePlayback() {
    const player = nativePlayer.current;
    if (player) {
      player.pause();
      player.removeAttribute("src");
      player.load();
    }
  }

  function closePlayer() {
    releasePlayback();
    flushSync(() => setVideo(null));
    video?.trigger.focus({ preventScroll: true });
  }

  return (
    <>
      <div id={trackId} ref={track} className={portrait ? "izi-testis izi-vwall" : "izi-testis"}
        role="region" aria-label={portrait ? "Témoignages en vidéo" : "Témoignages des élèves"}
        tabIndex={scrollable ? 0 : undefined} onKeyDown={navigate} onClick={openPlayer}>
        {children}
      </div>
      <div className="izi-carousel-nav">
        <button type="button" className="izi-prev" aria-controls={trackId}
          aria-label={portrait ? "Vidéo précédente" : "Témoignage précédent"} disabled={current === 0} onClick={() => move(-1)}>
          <Chevron />
        </button>
        <span className="izi-count izi-mono" aria-live="polite" aria-atomic="true">{pageCount > 0 && `${current + 1} / ${pageCount}`}</span>
        <button type="button" className={scrollable && hint ? "izi-next izi-hint" : "izi-next"} aria-controls={trackId}
          aria-label={portrait ? "Vidéo suivante" : "Témoignage suivant"} disabled={current + 1 >= pageCount} onClick={() => move(1)}>
          <Chevron next />
        </button>
      </div>
      {video && createPortal(
        <div className="izi-thumb inline-player" onKeyDown={event => {
          if (event.key === "Escape" && !document.fullscreenElement) closePlayer();
        }}>
          {video.native ? (
            <video ref={nativePlayer} src={video.src} poster={video.poster} width={540} height={960}
              aria-label={`Témoignage de ${video.name}`} controls playsInline preload="metadata">
              <track kind="captions" srcLang="fr" label="Français" src={video.captions} />
            </video>
          ) : (
            <iframe src={video.src} title={`Témoignage de ${video.name}`} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen />
          )}
          <button ref={closeButton} type="button" className="player-close" aria-label="Fermer la vidéo" onClick={closePlayer}>
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="m6 6 12 12M18 6 6 18" /></svg>
          </button>
        </div>, video.card
      )}
    </>
  );
}

function Chevron({ next = false }: { next?: boolean }) {
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d={next ? "M9 18l6-6-6-6" : "M15 18l-6-6 6-6"} />
    </svg>
  );
}
