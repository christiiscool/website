"use client";

import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type RefObject } from "react";
import Image from "next/image";
import Link from "next/link";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useMotionValue, useReducedMotion } from "framer-motion";

const photos = [
  {
    src: "/art/photo-paris.webp",
    caption: "postcards from paris ♡",
    alt: "Christi visiting Paris",
    note: "a few days, too many photos, a very full camera roll",
  },
  {
    src: "/art/photo-red.webp",
    caption: "caught in the wild ✿",
    alt: "Christi standing outside a colourful flower shop",
    note: "little places worth remembering",
  },
] as const;

type GalleryProps = {
  stageRef: RefObject<HTMLDivElement | null>;
};

export function ScrapbookPhotoGallery({ stageRef }: GalleryProps) {
  const [arrange, setArrange] = useState(false);
  const [activePhoto, setActivePhoto] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);
  const dragHappened = useRef(false);
  const reduceMotion = useReducedMotion();
  const isOpen = activePhoto !== null;

  const polaroidX = useMotionValue(0);
  const polaroidY = useMotionValue(0);
  const stripX = useMotionValue(0);
  const stripY = useMotionValue(0);

  useEffect(() => {
    if (!isOpen) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActivePhoto(null);
      } else if (event.key === "Tab") {
        const dialog = document.querySelector<HTMLElement>(".chi-photo-dialog");
        if (!dialog) return;
        const controls = Array.from(dialog.querySelectorAll<HTMLElement>("button:not([disabled]), a[href], [tabindex]:not([tabindex=\"-1\"])"));
        if (!controls.length) return;
        const first = controls[0];
        const last = controls[controls.length - 1];
        // Keep focus in the modal even if a pointer moved it to the page behind.
        if (!dialog.contains(document.activeElement)) {
          event.preventDefault();
          first.focus();
          return;
        }
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        setActivePhoto((current) => current === null ? null : (current + 1) % photos.length);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        setActivePhoto((current) => current === null ? null : (current - 1 + photos.length) % photos.length);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", onKeyDown);
      lastTriggerRef.current?.focus();
    };
  }, [isOpen]);

  function openPhoto(index: number, element: HTMLButtonElement) {
    if (dragHappened.current) {
      dragHappened.current = false;
      return;
    }
    lastTriggerRef.current = element;
    setActivePhoto(index);
  }

  function resetPositions() {
    polaroidX.set(0);
    polaroidY.set(0);
    stripX.set(0);
    stripY.set(0);
    dragHappened.current = false;
  }

  function moveWithKeyboard(event: ReactKeyboardEvent<HTMLDivElement>, which: "polaroid" | "strip") {
    // Only move the focused paper object, not its nested photo buttons.
    if (!arrange || event.target !== event.currentTarget) return;
    const delta = event.shiftKey ? 24 : 10;
    const keys: Record<string, [number, number]> = {
      ArrowLeft: [-delta, 0],
      ArrowRight: [delta, 0],
      ArrowUp: [0, -delta],
      ArrowDown: [0, delta],
    };
    if (!(event.key in keys)) return;
    event.preventDefault();
    const [dx, dy] = keys[event.key];
    const x = which === "polaroid" ? polaroidX : stripX;
    const y = which === "polaroid" ? polaroidY : stripY;
    const stage = stageRef.current?.getBoundingClientRect();
    const object = event.currentTarget.getBoundingClientRect();
    if (!stage) return;
    // Keyboard movement obeys the same visual boundaries as pointer dragging,
    // including the object's transformed/rotated bounding box.
    const boundedDx = Math.max(stage.left - object.left, Math.min(stage.right - object.right, dx));
    const boundedDy = Math.max(stage.top - object.top, Math.min(stage.bottom - object.bottom, dy));
    x.set(x.get() + boundedDx);
    y.set(y.get() + boundedDy);
  }

  return (
    <>
      <motion.div
        className={"chi-polaroid chi-hover-lift" + (arrange ? " chi-can-drag" : "")}
        style={{ x: polaroidX, y: polaroidY, rotate: -13 }}
        drag={arrange}
        dragConstraints={stageRef}
        dragMomentum={false}
        dragElastic={0.07}
        whileHover={reduceMotion ? undefined : { rotate: -9, scale: 1.025 }}
        whileDrag={reduceMotion ? undefined : { scale: 1.055, zIndex: 35 }}
        onDragStart={() => { dragHappened.current = true; }}
        onDragEnd={() => { window.setTimeout(() => { dragHappened.current = false; }, 180); }}
        onKeyDown={(event) => moveWithKeyboard(event, "polaroid")}
        tabIndex={arrange ? 0 : -1}
        role={arrange ? "group" : undefined}
        aria-label={arrange ? "Move the Polaroid with your arrow keys" : undefined}
      >
        <button
          type="button"
          className="chi-polaroid-open"
          aria-label="Open Christi's Paris photograph"
          onClick={(event) => openPhoto(0, event.currentTarget)}
        >
          <div className="chi-polaroid-photo">
            <Image src={photos[0].src} alt={photos[0].alt} fill sizes="(max-width: 800px) 145px, 188px" priority />
          </div>
          <span>collecting little moments ♡</span>
        </button>
      </motion.div>

      <motion.div
        className={"chi-filmstrip chi-hover-lift" + (arrange ? " chi-can-drag" : "")}
        style={{ x: stripX, y: stripY, rotate: 10 }}
        drag={arrange}
        dragConstraints={stageRef}
        dragMomentum={false}
        dragElastic={0.07}
        whileHover={reduceMotion ? undefined : { rotate: 7, scale: 1.025 }}
        whileDrag={reduceMotion ? undefined : { scale: 1.045, zIndex: 35 }}
        onDragStart={() => { dragHappened.current = true; }}
        onDragEnd={() => { window.setTimeout(() => { dragHappened.current = false; }, 180); }}
        onKeyDown={(event) => moveWithKeyboard(event, "strip")}
        tabIndex={arrange ? 0 : -1}
        role={arrange ? "group" : undefined}
        aria-label={arrange ? "Move the film strip with your arrow keys" : undefined}
      >
        <span className="chi-filmstrip-mark">35 mm &nbsp; 〰 &nbsp; 2026</span>
        {[1, 0, 1].map((photoIndex, index) => (
          <button
            key={index}
            type="button"
            className="chi-film-frame"
            onClick={(event) => openPhoto(photoIndex, event.currentTarget)}
            aria-label={"View film photo " + (index + 1) + ": " + photos[photoIndex].alt}
          >
            <Image src={photos[photoIndex].src} alt="" fill sizes="(max-width: 800px) 120px, 160px" />
          </button>
        ))}
        <span className="chi-filmstrip-bottom">a few frames of my life ♡</span>
      </motion.div>

      <div className="chi-photo-controls">
        <button
          type="button"
          className="chi-arrange-toggle"
          aria-pressed={arrange}
          onClick={() => {
            if (arrange) resetPositions();
            setArrange((previous) => !previous);
          }}
        >
          {arrange ? "finish arranging ↗" : "play with the photos ✳"}
        </button>
        {arrange && <p role="status">drag a photo, or focus it and use arrow keys. finishing returns it to its place.</p>}
      </div>

      {typeof document !== "undefined" && createPortal(
        <AnimatePresence>
        {activePhoto !== null && (
          <motion.div
            className="chi-photo-overlay"
            role="presentation"
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.22 }}
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setActivePhoto(null);
            }}
          >
            <motion.section
              className="chi-photo-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby="chi-photo-dialog-heading"
              initial={reduceMotion ? false : { y: 32, scale: .95, rotate: -2 }}
              animate={{ y: 0, scale: 1, rotate: -1 }}
              exit={reduceMotion ? undefined : { y: 20, opacity: 0, scale: .97 }}
              transition={{ type: "spring", stiffness: 310, damping: 29 }}
            >
              <div className="chi-photo-dialog-header">
                <span>THE PHOTO DIARY / {String(activePhoto + 1).padStart(2, "0")}</span>
                <button ref={closeRef} className="chi-photo-close" type="button" onClick={() => setActivePhoto(null)} aria-label="Close photo gallery">×</button>
              </div>
              <div className="chi-photo-dialog-picture">
                <Image src={photos[activePhoto].src} alt={photos[activePhoto].alt} fill sizes="(max-width: 600px) 82vw, 600px" priority />
              </div>
              <div className="chi-photo-dialog-copy">
                <div>
                  <h2 id="chi-photo-dialog-heading">{photos[activePhoto].caption}</h2>
                  <p>{photos[activePhoto].note}</p>
                </div>
                <div className="chi-photo-dialog-actions">
                  <button type="button" aria-label="Previous photo" onClick={() => setActivePhoto((activePhoto - 1 + photos.length) % photos.length)}>←</button>
                  <span aria-live="polite">{activePhoto + 1} / {photos.length}</span>
                  <button type="button" aria-label="Next photo" onClick={() => setActivePhoto((activePhoto + 1) % photos.length)}>→</button>
                </div>
              </div>
              <Link href="/about" className="chi-photo-more">a little more about me ↗</Link>
            </motion.section>
          </motion.div>
        )}
        </AnimatePresence>,
        document.body
      )}
    </>
  );
}
