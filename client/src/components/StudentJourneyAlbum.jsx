import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";

const DEFAULT_ALBUM_PLATES = [
  {
    id: "codecs-rep",
    plate: "01",
    step: "Chapter 01 · Campus Leadership",
    title: "CODECS 3rd Year Representative",
    subtitle: "NU Lipa · Student Leadership",
    badge: "NU LIPA · CODECS",
    image: "/static/img/codecsrep.jpg",
    thumbFit: "contain",
    thumbBg: "#1b112b",
    thumbPosition: "50% 50%",
    caption:
      "Serving as 3rd Year Representative for CODECS at National University Lipa—representing fellow Computer Science students, organizing campus tech initiatives, and growing as a student leader beyond code.",
    metaLeft: "NATIONAL UNIVERSITY LIPA",
    metaRight: "3RD YEAR REP.",
    tiltClass: "sm:-rotate-[0.9deg]",
  },
  {
    id: "mandate-win",
    plate: "02",
    step: "Chapter 02 · Hackathon Milestone",
    title: "Mandate402 — x402 Agentic Payments Winner",
    subtitle: "Morph × Blockchain4Youth × DvCode",
    badge: "🏆 WINNER · MANDATE402",
    image: "/static/img/mandate.jpg",
    thumbFit: "cover",
    thumbBg: "#1C1B18",
    thumbPosition: "50% 42%",
    caption:
      "Turning student curiosity into shipped Web3 infrastructure—building Mandate402, a Morph-native governance and treasury control layer for x402 commerce, and taking home the trophy in the x402 Agentic Payments track.",
    metaLeft: "MORPH · BLOCKCHAIN4YOUTH · DVCODE",
    metaRight: "X402 AGENTIC PAYMENTS",
    tiltClass: "sm:rotate-[0.7deg]",
  },
  {
    id: "mandate-team",
    plate: "03",
    step: "Chapter 03 · Building Together",
    title: "Team Mandate402 On Stage",
    subtitle: "Shipping & Celebrating With the Crew",
    badge: "TEAM · COMMUNITY",
    image: "/static/img/team.jpg",
    thumbFit: "cover",
    thumbBg: "#1C1B18",
    thumbPosition: "50% 25%",
    caption:
      "Standing on stage with the Mandate402 team alongside Morph, Blockchain4Youth, and DvCode organizers—a milestone that captures the friendships, late-night sprints, and collaborative energy of my student journey.",
    metaLeft: "HACKATHON STAGE",
    metaRight: "TEAM MANDATE402",
    tiltClass: "sm:-rotate-[0.6deg]",
  },
];

export default function StudentJourneyAlbum({ album, isClone = false }) {
  const plates = Array.isArray(album) && album.length > 0 ? album : DEFAULT_ALBUM_PLATES;
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const safeIndex = activeIndex >= 0 && activeIndex < plates.length ? activeIndex : 0;
  const currentPlate = plates[safeIndex];

  const handlePrev = () => {
    if (isClone) return;
    setActiveIndex((prev) => (prev - 1 + plates.length) % plates.length);
  };

  const handleNext = () => {
    if (isClone) return;
    setActiveIndex((prev) => (prev + 1) % plates.length);
  };

  useEffect(() => {
    if (!lightboxOpen || isClone) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setLightboxOpen(false);
      } else if (e.key === "ArrowLeft") {
        setActiveIndex((prev) => (prev - 1 + plates.length) % plates.length);
      } else if (e.key === "ArrowRight") {
        setActiveIndex((prev) => (prev + 1) % plates.length);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [lightboxOpen, isClone, plates.length]);

  return (
    <div className="mt-9 sm:mt-12 pt-7 sm:pt-9 border-t border-[#B8B0A4]">
      {/* Album Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 sm:mb-7">
        <div>
          <div className="flex items-center gap-[11px] mb-2">
            <span className="inline-block w-[21px] h-px bg-[#923D32]" />
            <span className="font-editorial-mono font-medium text-[10.5px] sm:text-[11.5px] leading-[16px] tracking-[0.09em] text-[#923D32] uppercase">
              JOURNEY ALBUM  /  {String(plates.length).padStart(2, "0")} ARCHIVAL PLATES
            </span>
          </div>
          <h4 className="font-editorial font-black text-[26px] sm:text-[36px] lg:text-[42px] leading-[1.06] tracking-[-0.04em] text-[#1C1B18] m-0">
            Snapshots of the Journey
          </h4>
        </div>

        {/* Plate Counter & Prev/Next Controls */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <span className="font-editorial-mono text-[10.5px] sm:text-[11px] tracking-[0.08em] uppercase text-[#504C45] mr-1">
            PLATE {String(safeIndex + 1).padStart(2, "0")} / {String(plates.length).padStart(2, "0")}
          </span>
          <button
            type="button"
            disabled={isClone}
            onClick={handlePrev}
            aria-label="Previous journey photo"
            className="w-9 h-9 border border-[#B8B0A4] bg-[#EEE9DE] hover:bg-[#1C1B18] hover:border-[#1C1B18] hover:text-[#F5F2EC] text-[#1C1B18] font-editorial-mono text-sm flex items-center justify-center cursor-pointer transition"
          >
            ←
          </button>
          <button
            type="button"
            disabled={isClone}
            onClick={handleNext}
            aria-label="Next journey photo"
            className="w-9 h-9 border border-[#B8B0A4] bg-[#EEE9DE] hover:bg-[#1C1B18] hover:border-[#1C1B18] hover:text-[#F5F2EC] text-[#1C1B18] font-editorial-mono text-sm flex items-center justify-center cursor-pointer transition"
          >
            →
          </button>
          {!isClone && (
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              className="h-9 px-3 border border-[#1C1B18] bg-[#1C1B18] hover:bg-[#923D32] hover:border-[#923D32] text-[#F5F2EC] font-editorial-mono text-[10px] tracking-[0.08em] uppercase inline-flex items-center gap-1.5 cursor-pointer transition"
            >
              <span>Inspect</span>
              <span>↗</span>
            </button>
          )}
        </div>
      </div>

      {/* ====================================================== */}
      {/* FEATURED MOUNTED ALBUM PLATE SPREAD                    */}
      {/* ====================================================== */}
      <div className="bg-[#EEE9DE] border border-[#B8B0A4] p-4 sm:p-6 lg:p-7">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-7 items-stretch">
          {/* Mounted Photo Frame (Uncropped Archival View) */}
          <div className="lg:col-span-7 flex flex-col">
            <div
              role={isClone ? undefined : "button"}
              tabIndex={isClone ? -1 : 0}
              onClick={() => !isClone && setLightboxOpen(true)}
              onKeyDown={(e) => {
                if (!isClone && (e.key === "Enter" || e.key === " ")) {
                  e.preventDefault();
                  setLightboxOpen(true);
                }
              }}
              aria-label={`Inspect ${currentPlate.title} in full view`}
              className="group relative bg-[#FFFDF9] p-2.5 sm:p-3.5 border border-[#B8B0A4] shadow-[0_14px_30px_-18px_rgba(28,27,24,0.35)] cursor-pointer transition-all duration-300 hover:border-[#923D32]"
            >
              {/* Archival Photo Mount Corner Accents */}
              <span aria-hidden="true" className="pointer-events-none absolute top-1.5 left-1.5 w-3 h-3 border-t-2 border-l-2 border-[#923D32]/65" />
              <span aria-hidden="true" className="pointer-events-none absolute top-1.5 right-1.5 w-3 h-3 border-t-2 border-r-2 border-[#923D32]/65" />
              <span aria-hidden="true" className="pointer-events-none absolute bottom-1.5 left-1.5 w-3 h-3 border-b-2 border-l-2 border-[#923D32]/65" />
              <span aria-hidden="true" className="pointer-events-none absolute bottom-1.5 right-1.5 w-3 h-3 border-b-2 border-r-2 border-[#923D32]/65" />

              <div
                key={`featured-plate-${currentPlate.id || safeIndex}`}
                className="album-plate-fade relative w-full h-[270px] sm:h-[360px] lg:h-[400px] overflow-hidden flex items-center justify-center"
                style={{ backgroundColor: currentPlate.thumbBg || "#1C1B18" }}
              >
                <img
                  src={currentPlate.image}
                  alt={currentPlate.title}
                  className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-[1.015]"
                />

                {/* Top-left Plate Stamp */}
                <span className="absolute top-3 left-3 bg-[#1C1B18]/85 backdrop-blur-sm text-[#F5F2EC] font-editorial-mono text-[9.5px] sm:text-[10px] tracking-[0.08em] uppercase px-2.5 py-1 border border-white/15">
                  FIG. 01B-{currentPlate.plate || String(safeIndex + 1).padStart(2, "0")}
                </span>

                {/* Bottom-right Zoom Hint */}
                {!isClone && (
                  <span className="absolute bottom-3 right-3 bg-[#F5F2EC]/95 text-[#1C1B18] font-editorial-mono text-[9.5px] tracking-[0.07em] uppercase px-2.5 py-1 border border-[#B8B0A4] opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-200">
                    Full Plate ↗
                  </span>
                )}
              </div>

              {/* Archival Mat Bottom Strip */}
              <div className="pt-2.5 px-1 flex items-center justify-between gap-2 flex-wrap">
                <span className="font-editorial-mono text-[9.5px] sm:text-[10px] tracking-[0.07em] uppercase text-[#504C45]">
                  {currentPlate.metaLeft || "STUDENT ARCHIVE"}
                </span>
                <span className="font-editorial-mono text-[9.5px] sm:text-[10px] tracking-[0.07em] uppercase text-[#923D32]">
                  {currentPlate.metaRight || currentPlate.subtitle}
                </span>
              </div>
            </div>
          </div>

          {/* Right: Editorial Journal Story for Selected Plate */}
          <div
            key={`featured-copy-${currentPlate.id || safeIndex}`}
            className="album-plate-fade lg:col-span-5 flex flex-col justify-between gap-5 py-1"
          >
            <div className="flex flex-col gap-3.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="font-editorial-mono font-medium text-[10px] sm:text-[11px] tracking-[0.08em] uppercase text-[#923D32]">
                  {currentPlate.step || `CHAPTER ${currentPlate.plate}`}
                </span>
                <span className="font-editorial-mono text-[9.5px] tracking-[0.07em] uppercase px-2 py-0.5 bg-[#1C1B18] text-[#F5F2EC]">
                  {currentPlate.badge || "MILESTONE"}
                </span>
              </div>

              <div className="w-full h-px bg-[#B8B0A4]" />

              <h5 className="font-editorial font-black text-[24px] sm:text-[30px] leading-[1.08] tracking-[-0.035em] text-[#1C1B18] m-0">
                {currentPlate.title}
              </h5>

              <p className="font-editorial-serif italic text-[15px] sm:text-[16.5px] leading-[1.35] text-[#923D32] m-0">
                {currentPlate.subtitle}
              </p>

              <p className="font-editorial-serif font-normal text-[15px] sm:text-[16.5px] leading-[1.58] text-[#504C45] m-0">
                {currentPlate.caption}
              </p>
            </div>

            {/* Journey Progress Dots & Inline Controls */}
            <div className="flex flex-col gap-3 pt-4 border-t border-[#B8B0A4]">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  {plates.map((p, idx) => (
                    <button
                      key={p.id || idx}
                      type="button"
                      disabled={isClone}
                      onClick={() => !isClone && setActiveIndex(idx)}
                      aria-label={`View plate ${idx + 1}: ${p.title}`}
                      className={`h-2 transition-all duration-200 border-none cursor-pointer ${
                        idx === safeIndex
                          ? "w-7 bg-[#923D32]"
                          : "w-2.5 bg-[#B8B0A4] hover:bg-[#504C45]"
                      }`}
                    />
                  ))}
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    disabled={isClone}
                    onClick={handlePrev}
                    className="font-editorial-mono text-[10.5px] tracking-[0.07em] uppercase text-[#504C45] hover:text-[#1C1B18] bg-transparent border-none p-0 cursor-pointer transition"
                  >
                    ← Prev
                  </button>
                  <span className="text-[#B8B0A4]">/</span>
                  <button
                    type="button"
                    disabled={isClone}
                    onClick={handleNext}
                    className="font-editorial-mono text-[10.5px] tracking-[0.07em] uppercase text-[#923D32] hover:text-[#1C1B18] bg-transparent border-none p-0 cursor-pointer transition"
                  >
                    Next →
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ====================================================== */}
      {/* CHRONOLOGICAL JOURNEY RAIL + 3-PLATE SCRAPBOOK STRIP   */}
      {/* ====================================================== */}
      <div className="mt-6 sm:mt-7">
        {/* Horizontal Journey Connector (Desktop) */}
        <div className="hidden sm:grid grid-cols-3 items-center mb-3 px-4 relative">
          <div
            aria-hidden="true"
            className="absolute left-[16%] right-[16%] top-1/2 -translate-y-1/2 border-t border-dashed border-[#B8B0A4] z-0"
          />
          {plates.map((plate, idx) => {
            const isSelected = idx === safeIndex;
            return (
              <div key={plate.id || idx} className="relative z-10 flex justify-center">
                <button
                  type="button"
                  disabled={isClone}
                  onClick={() => !isClone && setActiveIndex(idx)}
                  className={`inline-flex items-center gap-2 px-3 py-1 font-editorial-mono text-[10px] tracking-[0.08em] uppercase border cursor-pointer transition ${
                    isSelected
                      ? "bg-[#923D32] border-[#923D32] text-[#F5F2EC]"
                      : "bg-[#F5F2EC] border-[#B8B0A4] text-[#504C45] hover:border-[#1C1B18] hover:text-[#1C1B18]"
                  }`}
                >
                  <span>STEP {plate.plate || String(idx + 1).padStart(2, "0")}</span>
                  <span>•</span>
                  <span className="truncate max-w-[140px]">{plate.metaRight || plate.title}</span>
                </button>
              </div>
            );
          })}
        </div>

        {/* 3 Tactile Polaroid / Archival Album Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
          {plates.map((plate, idx) => {
            const isSelected = idx === safeIndex;
            return (
              <button
                key={plate.id || idx}
                type="button"
                disabled={isClone}
                onClick={() => !isClone && setActiveIndex(idx)}
                aria-pressed={isSelected}
                className={`group text-left bg-[#FFFDF9] p-2.5 sm:p-3 pb-4 border transition-all duration-300 cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? "border-[#923D32] ring-1 ring-[#923D32] shadow-[0_18px_34px_-16px_rgba(146,61,50,0.42)] -translate-y-1 rotate-0"
                    : `border-[#B8B0A4] shadow-[0_10px_24px_-16px_rgba(28,27,24,0.35)] hover:border-[#1C1B18] hover:-translate-y-1 hover:rotate-0 ${
                        plate.tiltClass || ""
                      }`
                }`}
              >
                <div>
                  {/* Polaroid Photo Window */}
                  <div
                    className="relative w-full aspect-[4/3] overflow-hidden border border-[#B8B0A4]/60"
                    style={{ backgroundColor: plate.thumbBg || "#1C1B18" }}
                  >
                    <img
                      src={plate.image}
                      alt={plate.title}
                      className={`w-full h-full transition-transform duration-500 group-hover:scale-[1.04] ${
                        plate.thumbFit === "contain" ? "object-contain" : "object-cover"
                      }`}
                      style={{
                        objectPosition: plate.thumbPosition || "50% 50%",
                      }}
                    />

                    {/* Index Stamp */}
                    <span
                      className={`absolute top-2 left-2 font-editorial-mono text-[9.5px] tracking-[0.07em] uppercase px-2 py-0.5 ${
                        isSelected
                          ? "bg-[#923D32] text-[#F5F2EC]"
                          : "bg-[#1C1B18]/80 text-[#F5F2EC]"
                      }`}
                    >
                      {plate.plate || String(idx + 1).padStart(2, "0")}
                    </span>

                    {isSelected && (
                      <span className="absolute bottom-2 right-2 bg-[#F5F2EC]/95 text-[#923D32] font-editorial-mono text-[9px] font-medium tracking-[0.08em] uppercase px-2 py-0.5 border border-[#923D32]/40">
                        Viewing
                      </span>
                    )}
                  </div>

                  {/* Polaroid Handwritten/Editorial Caption */}
                  <div className="pt-3 px-0.5 flex flex-col gap-1">
                    <span className="font-editorial-mono text-[9.5px] tracking-[0.07em] uppercase text-[#923D32]">
                      {plate.badge}
                    </span>
                    <span className="font-editorial font-black text-[15px] sm:text-[16px] leading-[1.2] tracking-[-0.02em] text-[#1C1B18] block">
                      {plate.title}
                    </span>
                    <span className="font-editorial-serif text-[13px] leading-[1.4] text-[#504C45] line-clamp-2 block">
                      {plate.subtitle}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ====================================================== */}
      {/* FULLSCREEN ARCHIVAL LIGHTBOX MODAL (PORTAL TO BODY)    */}
      {/* ====================================================== */}
      {!isClone &&
        lightboxOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Photo plate: ${currentPlate.title}`}
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-[100] bg-[#141311]/95 backdrop-blur-md p-4 sm:p-8 flex items-center justify-center"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-5xl bg-[#F5F2EC] border border-[#B8B0A4] text-[#1C1B18] shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
            >
              {/* Lightbox Top Bar */}
              <div className="px-4 sm:px-6 py-3 border-b border-[#B8B0A4] bg-[#EEE9DE] flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="font-editorial-mono text-[10.5px] tracking-[0.08em] uppercase text-[#923D32] shrink-0">
                    PLATE {String(safeIndex + 1).padStart(2, "0")} / {String(plates.length).padStart(2, "0")}
                  </span>
                  <span className="text-[#B8B0A4]">•</span>
                  <span className="font-editorial font-bold text-sm sm:text-base text-[#1C1B18] truncate">
                    {currentPlate.title}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setLightboxOpen(false)}
                  className="px-3 py-1.5 border border-[#1C1B18] bg-[#1C1B18] hover:bg-[#923D32] hover:border-[#923D32] text-[#F5F2EC] font-editorial-mono text-[10px] tracking-[0.08em] uppercase cursor-pointer transition shrink-0"
                >
                  Close ✕
                </button>
              </div>

              {/* Lightbox Image Canvas */}
              <div
                className="relative flex-1 min-h-0 flex items-center justify-center p-3 sm:p-5 overflow-hidden"
                style={{ backgroundColor: currentPlate.thumbBg || "#1C1B18" }}
              >
                <img
                  src={currentPlate.image}
                  alt={currentPlate.title}
                  className="max-w-full max-h-[60vh] object-contain"
                />
              </div>

              {/* Lightbox Caption & Navigation Footer */}
              <div className="px-4 sm:px-6 py-4 border-t border-[#B8B0A4] bg-[#F5F2EC] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="min-w-0">
                  <span className="font-editorial-mono text-[10px] tracking-[0.08em] uppercase text-[#923D32] block mb-1">
                    {currentPlate.step} — {currentPlate.subtitle}
                  </span>
                  <p className="font-editorial-serif text-[14.5px] sm:text-[15.5px] leading-[1.5] text-[#504C45] m-0 max-w-2xl">
                    {currentPlate.caption}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handlePrev}
                    className="px-3.5 py-2 border border-[#B8B0A4] bg-[#EEE9DE] hover:bg-[#1C1B18] hover:text-[#F5F2EC] font-editorial-mono text-[10.5px] tracking-[0.07em] uppercase cursor-pointer transition"
                  >
                    ← Prev
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    className="px-3.5 py-2 border border-[#1C1B18] bg-[#1C1B18] hover:bg-[#923D32] hover:border-[#923D32] text-[#F5F2EC] font-editorial-mono text-[10.5px] tracking-[0.07em] uppercase cursor-pointer transition"
                  >
                    Next →
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
