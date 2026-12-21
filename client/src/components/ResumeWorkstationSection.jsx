import React, { useState, useRef, useEffect, useCallback } from "react";

const CV_SECTIONS = [
  { id: "cv-summary", label: "Summary" },
  { id: "cv-experience", label: "Experience" },
  { id: "cv-projects", label: "Projects" },
  { id: "cv-education", label: "Education" },
  { id: "cv-skills", label: "Skills & Certs" },
];

export default function ResumeWorkstationSection({ portfolio, onContactClick }) {
  const [monitorState, setMonitorState] = useState(() => {
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      return "front";
    }
    return "angled";
  }); // 'angled', 'front', 'tilt'
  const [isMonitorFullscreen, setIsMonitorFullscreen] = useState(false);
  const [activeCvSection, setActiveCvSection] = useState("cv-summary");

  const sectionRef = useRef(null);
  const monitorContainerRef = useRef(null);
  const monitorBoxRef = useRef(null);
  const screenScrollRef = useRef(null);

  const isFullscreenRef = useRef(false);
  const isTransitioningRef = useRef(false);
  const wholePcTimerRef = useRef(null);
  const dismissedWhileInViewRef = useRef(false);

  const {
    profile,
    metrics,
    skills,
    projects,
    experience,
    socials,
    resume,
    certifications,
    recognition,
  } = portfolio || {};

  // Check if the whole 3D monitor + stand is comfortably settled in the viewport (ported from static/js/main.js)
  const isWholePcFullySeen = useCallback(() => {
    const pc = monitorContainerRef.current;
    if (!pc) return false;
    const rect = pc.getBoundingClientRect();
    const vh = window.innerHeight;

    if (rect.height <= vh - 30) {
      return rect.top >= 15 && rect.bottom <= vh - 15;
    }

    const visibleTop = Math.max(0, rect.top);
    const visibleBottom = Math.min(vh, rect.bottom);
    const visibleHeight = Math.max(0, visibleBottom - visibleTop);
    return rect.height > 0 && visibleHeight / rect.height >= 0.95;
  }, []);

  const enterFullscreen = useCallback((scrollIntoPlace = false) => {
    if (isFullscreenRef.current || isTransitioningRef.current) return;
    isFullscreenRef.current = true;
    isTransitioningRef.current = true;
    setIsMonitorFullscreen(true);

    if (monitorBoxRef.current) {
      monitorBoxRef.current.style.transform = "";
    }

    if (scrollIntoPlace && sectionRef.current) {
      window.scrollTo({ top: sectionRef.current.offsetTop, behavior: "smooth" });
    }

    setTimeout(() => {
      isTransitioningRef.current = false;
    }, 750);
  }, []);

  const exitFullscreen = useCallback((scrollUpOut = false) => {
    if (!isFullscreenRef.current || isTransitioningRef.current) return;
    isTransitioningRef.current = true;
    isFullscreenRef.current = false;
    dismissedWhileInViewRef.current = true;

    if (wholePcTimerRef.current !== null) {
      clearTimeout(wholePcTimerRef.current);
      wholePcTimerRef.current = null;
    }

    setIsMonitorFullscreen(false);
    setMonitorState("front");

    if (screenScrollRef.current) {
      screenScrollRef.current.scrollTop = 0;
    }

    if (scrollUpOut && sectionRef.current) {
      // Gently scroll back up above the monitor section (toward the Editorial About Me sheet)
      const editorialEl = document.getElementById("section-about-editorial");
      const targetTop = editorialEl
        ? editorialEl.offsetTop
        : Math.max(0, sectionRef.current.offsetTop - 240);
      window.scrollTo({ top: targetTop, behavior: "smooth" });
    }

    setTimeout(() => {
      isTransitioningRef.current = false;
    }, 750);
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (isFullscreenRef.current) {
      exitFullscreen(false);
    } else {
      enterFullscreen(true);
    }
  }, [enterFullscreen, exitFullscreen]);

  // Ported from static/js/main.js:
  // 1) Auto-zoom fullscreen after the whole 3D monitor settles on screen (desktop fine-pointer only; prevents mobile scroll-hijack)
  // 2) Scroll-out / wheel-up / touch swipe-down / Escape key to smoothly minimize
  useEffect(() => {
    let lastScrollY = window.scrollY;
    let ticking = false;

    const canAutoFullscreen = () => {
      if (typeof window === "undefined") return false;
      if (window.innerWidth < 1024) return false;
      if (window.matchMedia && !window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        return false;
      }
      return true;
    };

    const handleScroll = () => {
      if (isTransitioningRef.current) return;
      const currentScrollY = window.scrollY;
      const isScrollingDown = currentScrollY > lastScrollY;
      lastScrollY = currentScrollY;

      if (!ticking) {
        window.requestAnimationFrame(() => {
          const wholeSeen = isWholePcFullySeen();

          if (!wholeSeen) {
            dismissedWhileInViewRef.current = false;
          }

          if (
            canAutoFullscreen() &&
            !isFullscreenRef.current &&
            wholeSeen &&
            !dismissedWhileInViewRef.current
          ) {
            if (wholePcTimerRef.current === null) {
              wholePcTimerRef.current = setTimeout(() => {
                if (
                  canAutoFullscreen() &&
                  !isFullscreenRef.current &&
                  !dismissedWhileInViewRef.current &&
                  isWholePcFullySeen()
                ) {
                  enterFullscreen(true);
                }
                wholePcTimerRef.current = null;
              }, 420);
            }
          } else if (!wholeSeen && wholePcTimerRef.current !== null) {
            clearTimeout(wholePcTimerRef.current);
            wholePcTimerRef.current = null;
          }

          if (
            isFullscreenRef.current &&
            !isScrollingDown &&
            sectionRef.current &&
            currentScrollY < sectionRef.current.offsetTop - 120
          ) {
            exitFullscreen(true);
          }

          ticking = false;
        });
        ticking = true;
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === "Escape" && isFullscreenRef.current) {
        exitFullscreen(false);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("keydown", handleKeyDown);

    const screenInner = screenScrollRef.current;
    let touchStartY = 0;

    const handleWheel = (e) => {
      if (!isFullscreenRef.current || isTransitioningRef.current || !screenInner) return;
      if (screenInner.scrollTop <= 0 && e.deltaY < -15) {
        exitFullscreen(true);
      }
    };

    const handleTouchStart = (e) => {
      if (e.touches.length > 0) {
        touchStartY = e.touches[0].clientY;
      }
    };

    const handleTouchMove = (e) => {
      if (!isFullscreenRef.current || isTransitioningRef.current || !screenInner) return;
      if (e.touches.length > 0) {
        const diff = e.touches[0].clientY - touchStartY;
        if (screenInner.scrollTop <= 0 && diff > 45) {
          exitFullscreen(true);
        }
      }
    };

    if (screenInner) {
      screenInner.addEventListener("wheel", handleWheel, { passive: true });
      screenInner.addEventListener("touchstart", handleTouchStart, { passive: true });
      screenInner.addEventListener("touchmove", handleTouchMove, { passive: true });
    }

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("keydown", handleKeyDown);
      if (screenInner) {
        screenInner.removeEventListener("wheel", handleWheel);
        screenInner.removeEventListener("touchstart", handleTouchStart);
        screenInner.removeEventListener("touchmove", handleTouchMove);
      }
      if (wholePcTimerRef.current !== null) {
        clearTimeout(wholePcTimerRef.current);
      }
    };
  }, [isWholePcFullySeen, enterFullscreen, exitFullscreen]);

  // Ported from static/js/main.js: 3D Mouse Parallax when in Front Facing mode
  const handleMonitorMouseMove = (e) => {
    if (isMonitorFullscreen || monitorState !== "front") return;
    const container = monitorContainerRef.current;
    const box = monitorBoxRef.current;
    if (!container || !box) return;
    const rect = container.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    const rotX = -(y / rect.height) * 8;
    const rotY = (x / rect.width) * 12;
    box.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg) scale(1.01)`;
  };

  const handleMonitorMouseLeave = () => {
    if (isMonitorFullscreen || monitorState !== "front") return;
    if (monitorBoxRef.current) {
      monitorBoxRef.current.style.transform = "";
    }
  };

  const handleSetMonitorState = (nextState) => {
    if (isMonitorFullscreen) return;
    if (monitorBoxRef.current) {
      monitorBoxRef.current.style.transform = "";
    }
    setMonitorState(nextState);
  };

  const scrollToCvSection = (sectionId) => {
    setActiveCvSection(sectionId);
    const container = screenScrollRef.current;
    const target = document.getElementById(sectionId);
    if (container && target) {
      const offset = window.innerWidth < 768 ? 104 : 64;
      const topOffset = target.offsetTop - offset;
      container.scrollTo({ top: Math.max(0, topOffset), behavior: "smooth" });
    }
  };

  const handlePrintResume = () => {
    window.print();
  };

  const experienceList =
    resume?.experience_entries && resume.experience_entries.length > 0
      ? resume.experience_entries
      : (experience || []).map((exp) => ({
          period: exp.period,
          role: exp.role,
          company: exp.company,
          location: profile?.location || "Philippines",
          bullets: [exp.description],
        }));

  const educationEntry =
    (experience || []).find(
      (e) => e.role?.toLowerCase().includes("bs") || e.company?.toLowerCase().includes("university")
    ) || {
      period: "2020 — 2024",
      role: "BS in Computer Science",
      company: "National University (Philippines)",
      description:
        "Focused on software engineering, object-oriented design, systems programming in C++ and Java, and relational database management.",
    };

  return (
    <section
      ref={sectionRef}
      id="section-about-monitor"
      className={`relative w-full min-h-screen bg-[#0d0f14] overflow-hidden flex flex-col items-center justify-center py-16 px-0 border-t border-white/5 transition-all duration-700 ${
        isMonitorFullscreen ? "is-fullscreen !p-0 !border-t-transparent" : ""
      }`}
    >
      {/* Deep Ambient Glow & Giant Watermark */}
      <div className="no-print absolute inset-0 pointer-events-none overflow-hidden">
        <div className="ambient-orange-spotlight absolute top-12 left-1/2 -translate-x-1/2 w-[980px] h-[700px] blur-3xl opacity-60"></div>
        <div className="absolute -bottom-20 right-10 w-[500px] h-[500px] rounded-full bg-orange-600/10 blur-[130px]"></div>
        <div className="absolute top-8 left-1/2 -translate-x-1/2 select-none pointer-events-none opacity-[0.035] whitespace-nowrap font-syne text-[18vw] font-black text-orange-500 tracking-tighter">
          RESUME
        </div>
      </div>

      <div className="relative z-20 w-full flex flex-col items-center justify-center">
        {/* Section Intro & Perspective Controls Bar */}
        <div
          className={`no-print monitor-intro-bar w-full max-w-7xl mx-auto px-4 sm:px-10 lg:px-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-5 sm:gap-6 mb-6 ${
            isMonitorFullscreen ? "is-hidden" : ""
          }`}
        >
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-400 text-[11px] sm:text-xs font-bold uppercase tracking-wider mb-2">
              <span className="w-2 h-2 rounded-full bg-orange-500 animate-ping"></span>
              <span>Interactive 3D Resume / CV Viewer</span>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-5xl font-black text-white tracking-tight">
              Curriculum Vitae &amp; Resume
            </h2>
            <p className="text-slate-400 text-xs sm:text-sm mt-1 max-w-lg">
              Explore {profile?.name || "John Abrahm Zapico"}’s complete formal resume inside the workstation display — expand fullscreen or print directly to PDF.
            </p>
          </div>

          {/* 3D Perspective Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 p-1.5 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-md w-full sm:w-auto">
            <button
              type="button"
              onClick={() => handleSetMonitorState("angled")}
              className={`flex-1 sm:flex-none px-3 sm:px-4 py-2 rounded-xl text-[11px] sm:text-xs font-bold uppercase tracking-wider transition-all cursor-pointer border-none ${
                monitorState === "angled"
                  ? "text-white bg-orange-600 shadow-md"
                  : "text-slate-300 hover:text-white hover:bg-white/10 bg-transparent"
              }`}
            >
              3D View
            </button>
            <button
              type="button"
              onClick={() => handleSetMonitorState("front")}
              className={`flex-1 sm:flex-none px-3 sm:px-4 py-2 rounded-xl text-[11px] sm:text-xs font-bold uppercase tracking-wider transition-all cursor-pointer border-none ${
                monitorState === "front"
                  ? "text-white bg-orange-600 shadow-md"
                  : "text-slate-300 hover:text-white hover:bg-white/10 bg-transparent"
              }`}
            >
              Front Facing
            </button>
            <button
              type="button"
              onClick={() => handleSetMonitorState("tilt")}
              className={`flex-1 sm:flex-none px-3 sm:px-4 py-2 rounded-xl text-[11px] sm:text-xs font-bold uppercase tracking-wider transition-all cursor-pointer border-none ${
                monitorState === "tilt"
                  ? "text-white bg-orange-600 shadow-md"
                  : "text-slate-300 hover:text-white hover:bg-white/10 bg-transparent"
              }`}
            >
              Tilt View
            </button>
          </div>
        </div>

        {/* 3D Monitor Viewport */}
        <div
          ref={monitorContainerRef}
          id="monitor-container"
          onMouseMove={handleMonitorMouseMove}
          onMouseLeave={handleMonitorMouseLeave}
          className={`monitor-viewport w-full max-w-[1080px] px-3 sm:px-6 lg:px-8 flex flex-col items-center select-none ${
            isMonitorFullscreen ? "is-fullscreen !px-0" : ""
          }`}
        >
          {/* The Monitor Unit (Screen + Bezel) */}
          <div
            ref={monitorBoxRef}
            id="monitor-box"
            className={`monitor-assembly monitor-state-${monitorState} w-full bg-[#0a0a0c] p-2 sm:p-3.5 md:p-4 rounded-[20px] sm:rounded-[30px] border border-white/15 relative overflow-hidden ${
              isMonitorFullscreen ? "is-fullscreen" : ""
            }`}
          >
            {/* Glass Reflection Sheen */}
            <div className="no-print absolute inset-0 pointer-events-none bg-gradient-to-tr from-transparent via-white/[0.03] to-white/[0.07] z-30 rounded-[20px] sm:rounded-[30px]"></div>
            {/* Screen Bezel Camera Dot */}
            <div className="no-print hidden sm:block absolute top-2 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-slate-700 ring-1 ring-black z-30"></div>

            {/* INNER SCREEN DISPLAY */}
            <div
              ref={screenScrollRef}
              className={`screen-inner-scroll w-full bg-[#f8fafc] text-slate-800 rounded-[14px] sm:rounded-[22px] overflow-hidden shadow-inner flex flex-col border border-slate-200/90 screen-scrollbar overflow-y-auto select-text ${
                isMonitorFullscreen ? "is-fullscreen" : ""
              }`}
            >
              {/* Sticky Resume Toolbar Inside Monitor */}
              <div className="no-print sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/90 px-3 sm:px-6 py-2.5 sm:py-3 flex flex-col gap-2 shadow-sm">
                <div className="flex items-center justify-between gap-2 sm:gap-3">
                  <div className="flex items-center gap-4 lg:gap-5 min-w-0">
                    <div className="flex items-center gap-2 min-w-0 shrink-0">
                      <span className="w-6 h-6 rounded-lg bg-orange-600 flex items-center justify-center text-white text-xs font-black shrink-0">
                        CV
                      </span>
                      <span className="font-extrabold text-slate-900 tracking-tight text-xs sm:text-base font-sans truncate max-w-[130px] sm:max-w-none">
                        {profile?.name || "John Abrahm Zapico"}
                      </span>
                      <span className="hidden lg:inline-block text-[10px] text-slate-400 font-semibold uppercase tracking-wider border-l border-slate-200 pl-2">
                        Resume.pdf
                      </span>
                    </div>

                    <nav className="hidden md:flex items-center gap-4 text-xs font-bold text-slate-500">
                      {CV_SECTIONS.map((sec) => (
                        <button
                          key={sec.id}
                          type="button"
                          onClick={() => scrollToCvSection(sec.id)}
                          className={`cursor-pointer border-none bg-transparent transition py-1 ${
                            activeCvSection === sec.id
                              ? "text-orange-600 font-extrabold"
                              : "text-slate-600 hover:text-orange-600"
                          }`}
                        >
                          {sec.label}
                        </button>
                      ))}
                    </nav>
                  </div>

                  <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                    {/* Print / Save as PDF */}
                    <button
                      type="button"
                      onClick={handlePrintResume}
                      className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition shadow-sm cursor-pointer border-none"
                      title="Print or Save Resume as PDF"
                      aria-label="Print or Save Resume as PDF"
                    >
                      <span>⎙</span>
                      <span className="hidden sm:inline">Print / PDF</span>
                    </button>

                    {/* Fullscreen / Minimize Toggle (with ESC hint when fullscreen) */}
                    <button
                      type="button"
                      onClick={toggleFullscreen}
                      className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-bold transition shadow-sm cursor-pointer border-none ${
                        isMonitorFullscreen
                          ? "bg-orange-600 hover:bg-orange-500 text-white"
                          : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                      }`}
                      title={isMonitorFullscreen ? "Minimize (ESC)" : "Expand to Fullscreen"}
                      aria-label={isMonitorFullscreen ? "Minimize Resume" : "Expand Resume to Fullscreen"}
                    >
                      <span>{isMonitorFullscreen ? "⤡" : "⤢"}</span>
                      <span className="hidden sm:inline">
                        {isMonitorFullscreen ? "Minimize" : "Fullscreen"}
                      </span>
                      {isMonitorFullscreen && (
                        <span className="hidden sm:inline-block text-[9px] bg-black/20 px-1.5 py-0.5 rounded font-mono">
                          ESC
                        </span>
                      )}
                    </button>

                    <button
                      type="button"
                      className="bg-orange-600 hover:bg-orange-700 text-white font-bold text-[11px] sm:text-xs px-3 sm:px-3.5 py-1.5 rounded-full transition shadow-sm cursor-pointer border-none"
                      onClick={onContactClick}
                    >
                      Contact
                    </button>
                  </div>
                </div>

                {/* Mobile & Small-Tablet Quick Section Jump Strip */}
                <nav
                  aria-label="Resume sections"
                  className="flex md:hidden items-center gap-1.5 overflow-x-auto pb-0.5 -mx-1 px-1 no-scrollbar"
                >
                  {CV_SECTIONS.map((sec) => (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => scrollToCvSection(sec.id)}
                      className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-bold transition cursor-pointer border ${
                        activeCvSection === sec.id
                          ? "bg-orange-600 text-white border-orange-600"
                          : "bg-slate-100 text-slate-600 border-slate-200/80 hover:border-orange-300"
                      }`}
                    >
                      {sec.label}
                    </button>
                  ))}
                </nav>
              </div>

              {/* ====================================================== */}
              {/* PRINTABLE RESUME / CV SHEET                            */}
              {/* ====================================================== */}
              <div id="cv-printable-resume" className="w-full bg-white text-slate-800">
                <div className="max-w-4xl mx-auto px-4 sm:px-10 md:px-12 py-6 sm:py-10 space-y-7 sm:space-y-8">
                  {/* 1. CV HEADER & SUMMARY */}
                  <header id="cv-summary" className="pb-6 border-b-2 border-slate-900">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-5 sm:gap-6">
                      <div className="flex items-start gap-3.5 sm:gap-5 min-w-0">
                        <div className="w-14 h-14 sm:w-20 sm:h-20 rounded-xl overflow-hidden border border-slate-200 shadow-sm shrink-0 bg-slate-900">
                          <img
                            alt={profile?.name || "John Abrahm Zapico"}
                            className="w-full h-full object-cover object-top"
                            src={profile?.about_image || profile?.avatar || "/static/img/JohnAbrahm.jpg"}
                            onError={(e) => {
                              e.target.src = profile?.github_avatar || "/static/img/JohnAbrahm.jpg";
                            }}
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-widest text-orange-600 mb-1">
                            <span>Curriculum Vitae</span>
                            <span className="text-slate-300">•</span>
                            <span className="text-emerald-600">
                              {profile?.availability || "Available for Roles"}
                            </span>
                          </div>
                          <h1 className="text-xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight uppercase leading-tight sm:leading-none">
                            {profile?.name || "John Abrahm Zapico"}
                          </h1>
                          <p className="text-xs sm:text-base font-bold text-slate-600 mt-1.5">
                            {resume?.headline_role || profile?.title || "Creative Full-Stack & UI Developer"}
                          </p>
                        </div>
                      </div>

                      {/* Contact Details Column */}
                      <div className="text-xs text-slate-600 space-y-1 sm:text-right font-medium min-w-0 sm:shrink-0">
                        <div className="font-semibold text-slate-800">
                          {profile?.location || "National University • Philippines"}
                        </div>
                        <div className="break-all sm:break-normal">
                          <a
                            href={`mailto:${socials?.email || "bam841@users.noreply.github.com"}`}
                            className="hover:text-orange-600 transition"
                          >
                            {socials?.email || "bam841@users.noreply.github.com"}
                          </a>
                        </div>
                        <div>
                          <a
                            href={socials?.github || "https://github.com/bam841"}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-orange-600 hover:underline font-semibold"
                          >
                            github.com/bam841
                          </a>
                        </div>
                        {resume?.website && (
                          <div className="text-slate-500 break-all sm:break-normal">{resume.website}</div>
                        )}
                      </div>
                    </div>

                    {/* Professional Summary */}
                    <div className="mt-6 pt-5 border-t border-slate-100">
                      <h2 className="text-[11px] font-black uppercase tracking-[0.18em] text-orange-600 mb-2">
                        Professional Summary
                      </h2>
                      <p className="text-sm text-slate-700 leading-relaxed">
                        {resume?.summary || profile?.bio}
                      </p>

                      {/* Compact Metrics Bar */}
                      {metrics && metrics.length > 0 && (
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5">
                          {metrics.map((m, idx) => (
                            <div
                              key={idx}
                              className="px-3.5 py-2.5 rounded-lg bg-slate-50 border border-slate-200/80"
                            >
                              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                {m.label}
                              </div>
                              <div className="text-lg font-black text-slate-900 leading-tight mt-0.5">
                                {m.value}
                              </div>
                              <div className="text-[11px] text-slate-500">{m.detail}</div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </header>

                  {/* 2. EXPERIENCE SECTION */}
                  <section id="cv-experience" className="pb-6 border-b border-slate-200">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-xs font-black uppercase tracking-[0.18em] text-orange-600">
                        Experience
                      </h2>
                      <span className="text-[11px] font-semibold text-slate-400">
                        Chronological Record
                      </span>
                    </div>

                    <div className="space-y-5">
                      {experienceList.map((exp, idx) => (
                        <div key={idx} className="space-y-1.5">
                          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                            <div>
                              <h3 className="text-base font-extrabold text-slate-900">
                                {exp.role}
                              </h3>
                              <div className="text-xs font-semibold text-slate-500">
                                {exp.company}
                                {exp.location ? ` • ${exp.location}` : ""}
                              </div>
                            </div>
                            <span className="text-xs font-bold text-orange-600 uppercase tracking-wider shrink-0">
                              {exp.period}
                            </span>
                          </div>
                          <ul className="list-disc pl-5 space-y-1 text-xs sm:text-[13px] text-slate-700 leading-relaxed">
                            {(exp.bullets || []).map((bullet, bIdx) => (
                              <li key={bIdx}>{bullet}</li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </section>

                  {/* 3. SELECTED PROJECTS */}
                  <section id="cv-projects" className="pb-6 border-b border-slate-200">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-xs font-black uppercase tracking-[0.18em] text-orange-600">
                        Selected Technical Projects
                      </h2>
                      <span className="text-[11px] font-semibold text-slate-400">
                        Open-Source &amp; Academic
                      </span>
                    </div>

                    <div className="space-y-4">
                      {(projects || []).map((proj, idx) => (
                        <div
                          key={proj.id || idx}
                          className="p-4 rounded-xl bg-slate-50/90 border border-slate-200/80"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 mb-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                                {proj.title}
                              </h3>
                              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-orange-100 text-orange-700">
                                {proj.category}
                              </span>
                            </div>
                            <div className="flex items-center gap-3 text-xs shrink-0">
                              <span className="font-semibold text-slate-500">{proj.year}</span>
                              {proj.github_url && (
                                <a
                                  href={proj.github_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-orange-600 font-bold hover:underline"
                                >
                                  GitHub ↗
                                </a>
                              )}
                            </div>
                          </div>
                          <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed mb-2.5">
                            {proj.description}
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {(proj.tags || []).map((tag, tIdx) => (
                              <span
                                key={tIdx}
                                className="text-[10px] font-semibold px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-600"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>

                  {/* 4. EDUCATION */}
                  <section id="cv-education" className="pb-6 border-b border-slate-200">
                    <h2 className="text-xs font-black uppercase tracking-[0.18em] text-orange-600 mb-3">
                      Education
                    </h2>
                    <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                      <div>
                        <h3 className="text-base font-extrabold text-slate-900">
                          {educationEntry.role}
                        </h3>
                        <div className="text-xs font-semibold text-slate-600">
                          {educationEntry.company}
                        </div>
                      </div>
                      <span className="text-xs font-bold text-orange-600 uppercase tracking-wider">
                        {educationEntry.period}
                      </span>
                    </div>
                    <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed mt-1.5">
                      {educationEntry.description}
                    </p>
                    {resume?.coursework && resume.coursework.length > 0 && (
                      <div className="mt-3 flex flex-wrap items-center gap-1.5">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mr-1">
                          Key Coursework:
                        </span>
                        {resume.coursework.map((cw, idx) => (
                          <span
                            key={idx}
                            className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700"
                          >
                            {cw}
                          </span>
                        ))}
                      </div>
                    )}
                  </section>

                  {/* 5. TECHNICAL SKILLS & CERTIFICATIONS */}
                  <section id="cv-skills" className="space-y-6">
                    <div>
                      <h2 className="text-xs font-black uppercase tracking-[0.18em] text-orange-600 mb-4">
                        Technical Skills
                      </h2>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                          <h3 className="text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2.5">
                            Languages
                          </h3>
                          <ul className="space-y-1.5">
                            {(skills?.languages || []).map((sk, idx) => (
                              <li
                                key={idx}
                                className="flex items-center justify-between text-xs font-medium text-slate-800"
                              >
                                <span>{sk.name}</span>
                                <span className="text-[10px] text-orange-600 font-bold bg-orange-50 px-1.5 py-0.5 rounded">
                                  {sk.level}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                          <h3 className="text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2.5">
                            Frontend &amp; UI
                          </h3>
                          <ul className="space-y-1.5">
                            {(skills?.frontend || []).map((sk, idx) => (
                              <li
                                key={idx}
                                className="flex items-center justify-between text-xs font-medium text-slate-800"
                              >
                                <span>{sk.name}</span>
                                <span className="text-[10px] text-orange-600 font-bold bg-orange-50 px-1.5 py-0.5 rounded">
                                  {sk.level}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                          <h3 className="text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2.5">
                            Backend &amp; Databases
                          </h3>
                          <ul className="space-y-1.5">
                            {(skills?.backend || []).map((sk, idx) => (
                              <li
                                key={idx}
                                className="flex items-center justify-between text-xs font-medium text-slate-800"
                              >
                                <span>{sk.name}</span>
                                <span className="text-[10px] text-orange-600 font-bold bg-orange-50 px-1.5 py-0.5 rounded">
                                  {sk.level}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>

                    {/* Certifications & Recognition */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-200">
                      <div>
                        <h2 className="text-xs font-black uppercase tracking-[0.18em] text-orange-600 mb-3">
                          Certifications
                        </h2>
                        <div className="space-y-3">
                          {(certifications || []).map((cert, idx) => (
                            <div key={idx} className="text-xs">
                              <div className="flex items-baseline justify-between gap-2 flex-wrap">
                                <div className="font-bold text-slate-900">
                                  {cert.title}{" "}
                                  <span className="text-orange-600 font-semibold">
                                    (Issued {cert.date})
                                  </span>
                                </div>
                                {cert.credential_url && (
                                  <a
                                    href={cert.credential_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-[10px] font-bold text-orange-600 hover:underline shrink-0"
                                  >
                                    Verify ↗
                                  </a>
                                )}
                              </div>
                              <div className="text-slate-500 font-medium">
                                {cert.issuer}
                                {cert.skills?.length > 0 ? ` • ${cert.skills.join(", ")}` : ""}
                              </div>
                              {cert.credential_id && (
                                <div className="text-[10px] font-mono text-slate-400 truncate mt-0.5">
                                  Credential ID: {cert.credential_id}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h2 className="text-xs font-black uppercase tracking-[0.18em] text-orange-600 mb-3">
                          Recognition &amp; Highlights
                        </h2>
                        <div className="space-y-2.5">
                          {(recognition || []).map((rec, idx) => (
                            <div key={idx} className="text-xs">
                              <div className="font-bold text-slate-900">
                                {rec.title}{" "}
                                <span className="text-orange-600 font-semibold">({rec.year})</span>
                              </div>
                              <div className="text-slate-500 font-medium">{rec.organization}</div>
                              {rec.detail && (
                                <p className="text-slate-600 mt-0.5 leading-relaxed">
                                  {rec.detail}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </section>
                </div>
              </div>
              {/* END PRINTABLE RESUME */}
            </div>
            {/* END INNER SCREEN */}
          </div>

          {/* Aluminum Stand Assembly */}
          <div
            className={`no-print monitor-stand-assembly ${isMonitorFullscreen ? "is-hidden" : ""}`}
            id="monitor-stand"
          >
            <div className="w-16 sm:w-24 h-10 sm:h-16 aluminum-metal -mt-1.5 sm:-mt-2 z-10 shadow-lg"></div>
            <div className="w-40 sm:w-56 h-2.5 sm:h-3 rounded-full aluminum-base z-20"></div>
          </div>
        </div>
      </div>
    </section>
  );
}
