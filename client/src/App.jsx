import React, { useState, useEffect } from "react";
import initialData from "./portfolio.json";
import GitHubActivityDeck from "./components/GitHubActivityDeck";
import EditorialAboutSection from "./components/EditorialAboutSection";
import ResumeWorkstationSection from "./components/ResumeWorkstationSection";

export default function App() {
  const [portfolio, setPortfolio] = useState(initialData);
  const [activeTab, setActiveTab] = useState("home");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [contactSubmitted, setContactSubmitted] = useState(false);

  // Optional live fetch from serverless API
  useEffect(() => {
    fetch("/api/portfolio")
      .then((res) => {
        if (!res.ok) throw new Error("API offline");
        return res.json();
      })
      .then((data) => {
        if (data && data.profile) setPortfolio(data);
      })
      .catch(() => {
        // Fallback to local portfolio.json automatically
      });
  }, []);

  const { profile, competencies, projects, testimonial, socials } = portfolio || {};

  const handleContactSubmit = (e) => {
    e.preventDefault();
    setContactSubmitted(true);
    setTimeout(() => setContactSubmitted(false), 5000);
  };

  const switchTab = (tab) => {
    setMobileMenuOpen(false);
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const scrollToAboutEditorial = () => {
    setMobileMenuOpen(false);
    const el = document.getElementById("section-about-editorial");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const scrollToAboutMonitor = () => {
    setMobileMenuOpen(false);
    const el = document.getElementById("section-about-monitor");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setMobileMenuOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("resize", handleResize);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  // Ported from Python static/js/main.js:
  // Viewport IntersectionObserver Domino & Pop-In Engine (re-triggers every time elements enter view)
  useEffect(() => {
    if (activeTab !== "home") return;

    const childSelector =
      ".domino-item, .domino-item-down, .picture-pop-in, .pill-pop-in, .aura-bloom";

    const activateDomino = (el) => {
      if (!el) return;
      el.classList.remove("domino-active");
      void el.offsetWidth;
      el.classList.add("domino-active");

      el.querySelectorAll(childSelector).forEach((child) => {
        child.classList.remove("domino-active");
        void child.offsetWidth;
        child.classList.add("domino-active");
      });
    };

    const deactivateDomino = (el) => {
      if (!el) return;
      el.classList.remove("domino-active");
      el.querySelectorAll(childSelector).forEach((child) => {
        child.classList.remove("domino-active");
      });
    };

    const homePane = document.getElementById("tab-home");
    if (!homePane) return;

    if (!("IntersectionObserver" in window)) {
      homePane.querySelectorAll(childSelector).forEach((el) => {
        el.classList.add("domino-active");
      });
      return;
    }

    const clusterSelector =
      '[data-purpose="hero-left-copy"], ' +
      '[data-purpose="hero-portrait-center"], ' +
      '[data-purpose="hero-portrait-mobile"], ' +
      '[data-purpose="hero-right-details"], ' +
      '[data-purpose="github-contributions-deck"]';

    const selectors = [
      '[data-purpose="top-navigation-bar"]',
      '[data-purpose="hero-left-copy"]',
      '[data-purpose="hero-portrait-center"]',
      '[data-purpose="hero-portrait-mobile"]',
      '[data-purpose="hero-right-details"]',
      '[data-purpose="github-contributions-deck"]',
      ".domino-item",
      ".domino-item-down",
      ".picture-pop-in",
    ];

    const rawElements = homePane.querySelectorAll(selectors.join(", "));
    const observedSet = new Set();

    rawElements.forEach((el) => {
      if (!el) return;
      const parentCluster = el.closest(clusterSelector);
      if (parentCluster && parentCluster !== el) return;
      observedSet.add(el);
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            activateDomino(entry.target);
          } else {
            deactivateDomino(entry.target);
          }
        });
      },
      {
        root: null,
        rootMargin: "0px 0px -20px 0px",
        threshold: 0.05,
      }
    );

    observedSet.forEach((el) => observer.observe(el));

    return () => {
      observer.disconnect();
    };
  }, [activeTab]);

  return (
    <div className="relative w-full min-h-screen bg-[#0b0c0e] text-slate-800 flex flex-col font-sans overflow-x-clip-safe selection:bg-orange-500 selection:text-white">
      
      {/* ============================================================== */}
      {/* STICKY SUBPAGE NAVIGATION HEADER (when not on Home)            */}
      {/* ============================================================== */}
      {activeTab !== "home" && (
        <header className="no-print sticky top-0 w-full bg-white/95 backdrop-blur-md border-b border-slate-100 z-50 transition-all duration-300 shadow-sm">
          <div className="w-full max-w-7xl mx-auto px-4 sm:px-10 lg:px-12 py-3.5 sm:py-4 flex items-center justify-between gap-3">
            <button
              onClick={() => switchTab("home")}
              className="flex items-center gap-2 group cursor-pointer text-slate-900 border-none bg-transparent shrink-0"
            >
              <span className="w-8 h-8 rounded-lg bg-orange-600 flex items-center justify-center text-white text-sm font-black shadow-sm group-hover:scale-105 transition-transform">
                B
              </span>
              <span className="text-lg sm:text-xl font-extrabold tracking-tight font-sans">
                {profile?.short_name || "Bam"}
                <span className="text-orange-600">.</span>
              </span>
            </button>

            <nav className="hidden md:flex items-center space-x-6 text-xs font-bold tracking-widest uppercase">
              {["home", "work", "about", "services", "contact"].map((tab) => (
                <button
                  key={tab}
                  onClick={() => switchTab(tab)}
                  className={`transition cursor-pointer border-none bg-transparent py-1 ${
                    activeTab === tab
                      ? "text-orange-600 font-extrabold border-b-2 border-orange-600"
                      : "text-slate-600 hover:text-orange-600"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </nav>

            <div className="flex items-center gap-2">
              <button
                onClick={() => switchTab("contact")}
                className="hidden sm:inline-flex items-center gap-2 bg-orange-600 text-white font-semibold text-xs px-5 py-2.5 rounded-full hover:bg-orange-700 transition shadow-sm cursor-pointer border-none"
              >
                <span>Get in Touch</span>
                <span>→</span>
              </button>

              <button
                type="button"
                aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
                aria-expanded={mobileMenuOpen}
                onClick={() => setMobileMenuOpen((v) => !v)}
                className="md:hidden w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 flex items-center justify-center border border-slate-200/80 cursor-pointer transition"
              >
                {mobileMenuOpen ? (
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                    <line x1="4" y1="7" x2="20" y2="7" />
                    <line x1="4" y1="12" x2="20" y2="12" />
                    <line x1="4" y1="17" x2="20" y2="17" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {/* Mobile Drawer for Subpages */}
          {mobileMenuOpen && (
            <div className="md:hidden border-t border-slate-100 bg-white px-4 py-3 shadow-lg">
              <nav className="grid grid-cols-2 gap-2">
                {["home", "work", "about", "services", "contact"].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => switchTab(tab)}
                    className={`px-4 py-2.5 rounded-xl text-left text-xs font-bold uppercase tracking-widest cursor-pointer border transition ${
                      activeTab === tab
                        ? "bg-orange-600 text-white border-orange-600"
                        : "bg-slate-50 text-slate-700 border-slate-200 hover:border-orange-300"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
                <a
                  href={socials?.github || "https://github.com/bam841"}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-left text-xs font-bold uppercase tracking-widest bg-slate-900 text-white border border-slate-900 flex items-center justify-between"
                >
                  <span>GitHub</span>
                  <span>↗</span>
                </a>
              </nav>
            </div>
          )}
        </header>
      )}

      {/* ============================================================== */}
      {/* TAB VIEW 1: HOME (SPLIT ORANGE & PURE WHITE HERO)             */}
      {/* ============================================================== */}
      {activeTab === "home" && (
        <div id="tab-home" className="tab-pane active relative w-full flex flex-col justify-between">
          
          {/* Top Fold */}
          <div className="no-print relative w-full min-h-[100svh] md:min-h-screen bg-gradient-mesh overflow-hidden flex flex-col justify-between">
            {/* Ambient Contour Circles */}
            <div className="contour-circle-1"></div>
            <div className="contour-circle-2"></div>

            {/* Top Navigation Header inside Hero */}
            <header
              data-purpose="top-navigation-bar"
              className="relative z-40 w-full max-w-7xl mx-auto flex flex-col pt-5 sm:pt-8 px-4 sm:px-10 lg:px-12 domino-item-down domino-d-1 domino-active"
            >
              <div className="w-full flex items-center justify-between gap-3">
                <button
                  onClick={() => switchTab("home")}
                  className="flex items-center gap-2 text-white group cursor-pointer border-none bg-transparent"
                >
                  <span className="w-8 h-8 rounded-lg bg-white/20 backdrop-blur-md flex items-center justify-center text-white text-sm font-black border border-white/30 group-hover:scale-105 transition-transform">
                    B
                  </span>
                  <span className="text-xl sm:text-2xl font-bold tracking-tight text-white font-sans">
                    {profile?.display_name || "Bam Zapico"}
                  </span>
                </button>

                {/* Floating Pill Nav on White Side (md+) */}
                <nav className="hidden md:flex items-center bg-white px-5 lg:px-7 py-2.5 lg:py-3 rounded-full shadow-lg space-x-5 lg:space-x-7 text-[11px] font-bold tracking-[0.16em] text-slate-700">
                  <button
                    onClick={() => switchTab("work")}
                    className="nav-btn hover:text-orange-600 transition-colors uppercase cursor-pointer border-none bg-transparent"
                  >
                    WORK
                  </button>
                  <button
                    onClick={scrollToAboutEditorial}
                    className="nav-btn hover:text-orange-600 transition-colors uppercase cursor-pointer border-none bg-transparent"
                  >
                    ABOUT
                  </button>
                  <button
                    onClick={() => switchTab("services")}
                    className="nav-btn hover:text-orange-600 transition-colors uppercase cursor-pointer border-none bg-transparent"
                  >
                    SERVICES
                  </button>
                  <button
                    onClick={() => switchTab("contact")}
                    className="nav-btn hover:text-orange-600 transition-colors uppercase cursor-pointer border-none bg-transparent"
                  >
                    CONTACT
                  </button>
                  <a
                    href={socials?.github || "https://github.com/bam841"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-slate-800 hover:bg-slate-200 transition-colors"
                    title="GitHub Profile"
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
                    </svg>
                  </a>
                </nav>

                {/* Mobile Action Bar (GitHub + Menu Toggle) */}
                <div className="flex md:hidden items-center gap-2">
                  <a
                    href={socials?.github || "https://github.com/bam841"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 rounded-full bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center text-white hover:bg-white/25 transition"
                    aria-label="GitHub Profile"
                  >
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
                    </svg>
                  </a>
                  <button
                    type="button"
                    aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
                    aria-expanded={mobileMenuOpen}
                    onClick={() => setMobileMenuOpen((v) => !v)}
                    className="w-10 h-10 rounded-full bg-white text-slate-900 shadow-lg flex items-center justify-center border-none cursor-pointer transition active:scale-95"
                  >
                    {mobileMenuOpen ? (
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round">
                        <line x1="18" y1="6" x2="6" y2="18" />
                        <line x1="6" y1="6" x2="18" y2="18" />
                      </svg>
                    ) : (
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round">
                        <line x1="4" y1="7" x2="20" y2="7" />
                        <line x1="4" y1="12" x2="20" y2="12" />
                        <line x1="4" y1="17" x2="20" y2="17" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              {/* Mobile Floating Dropdown Menu inside Hero */}
              {mobileMenuOpen && (
                <nav
                  aria-label="Mobile navigation"
                  className="md:hidden mt-3 p-3 rounded-2xl bg-white/95 backdrop-blur-lg shadow-2xl border border-white/60 grid grid-cols-2 gap-2"
                >
                  <button
                    onClick={() => switchTab("work")}
                    className="px-4 py-3 rounded-xl bg-slate-50 hover:bg-orange-50 text-slate-800 text-xs font-extrabold uppercase tracking-widest text-left border border-slate-200/80 cursor-pointer"
                  >
                    Work
                  </button>
                  <button
                    onClick={scrollToAboutEditorial}
                    className="px-4 py-3 rounded-xl bg-slate-50 hover:bg-orange-50 text-slate-800 text-xs font-extrabold uppercase tracking-widest text-left border border-slate-200/80 cursor-pointer"
                  >
                    About
                  </button>
                  <button
                    onClick={() => switchTab("services")}
                    className="px-4 py-3 rounded-xl bg-slate-50 hover:bg-orange-50 text-slate-800 text-xs font-extrabold uppercase tracking-widest text-left border border-slate-200/80 cursor-pointer"
                  >
                    Services
                  </button>
                  <button
                    onClick={scrollToAboutMonitor}
                    className="px-4 py-3 rounded-xl bg-slate-50 hover:bg-orange-50 text-slate-800 text-xs font-extrabold uppercase tracking-widest text-left border border-slate-200/80 cursor-pointer"
                  >
                    Resume CV
                  </button>
                  <button
                    onClick={() => switchTab("contact")}
                    className="col-span-2 px-4 py-3 rounded-xl bg-orange-600 text-white text-xs font-extrabold uppercase tracking-widest text-center border-none cursor-pointer shadow-sm"
                  >
                    Get in Touch →
                  </button>
                </nav>
              )}
            </header>

            {/* Split Canvas Background Layer */}
            <div className="absolute inset-0 z-0 flex pointer-events-none">
              <div className="w-full md:w-1/2 h-full"></div>
              <div className="hidden md:block w-1/2 h-full bg-white relative rounded-tl-[48px] pointer-events-auto shadow-[-20px_0_40px_rgba(0,0,0,0.06)]"></div>
            </div>

            {/* Central Hero Cutout Portrait */}
            <div
              data-purpose="hero-portrait-center"
              className="hidden md:flex absolute bottom-0 left-1/2 -translate-x-1/2 z-20 flex-col items-center justify-end pointer-events-none select-none md:h-[490px] lg:h-[630px] xl:h-[720px] max-h-[82vh]"
            >
              <div className="absolute bottom-12 left-1/2 -translate-x-1/2 w-[300px] lg:w-[440px] xl:w-[480px] h-[340px] lg:h-[500px] xl:h-[540px] rounded-full bg-gradient-to-t from-orange-500/25 via-orange-400/10 to-transparent blur-3xl pointer-events-none aura-bloom domino-d-pic domino-active"></div>

              <div className="relative h-full flex items-end justify-center picture-pop-in domino-d-pic domino-active">
                <img
                  alt={`${profile?.name || "Bam"} portrait`}
                  className="h-full w-auto max-w-none object-contain object-bottom drop-shadow-[0_28px_55px_rgba(0,0,0,0.28)] select-none pointer-events-none transition-transform duration-500 hover:scale-[1.01] portrait-cutout"
                  src={profile?.hero_image || "/static/img/newprofile_centered.png"}
                  onError={(e) => {
                    e.target.src = profile?.github_avatar || "/static/img/JohnAbrahm.jpg";
                  }}
                />

                {/* Floating Identity Pill */}
                <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-white/95 backdrop-blur-md border border-slate-200/90 px-4 py-1.5 rounded-full shadow-lg flex items-center gap-2 whitespace-nowrap z-30 pointer-events-auto hover:scale-105 transition-transform pill-pop-in domino-d-pill domino-active">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span className="text-[11px] font-black uppercase tracking-wider text-slate-800">
                    {profile?.display_name || "Bam Zapico"}
                  </span>
                  <span className="text-[10px] font-bold text-orange-600 uppercase tracking-wider hidden lg:inline">
                    • Full-Stack
                  </span>
                </div>
              </div>
            </div>

            {/* Hero Content Container */}
            <div className="relative z-20 w-full max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 h-full items-center px-5 sm:px-10 lg:px-12 pb-10 sm:pb-12 pt-4 sm:pt-6 pointer-events-none my-auto">
              
              {/* Left Column (Orange Background) */}
              <div
                data-purpose="hero-left-copy"
                className="md:col-span-5 flex flex-col justify-center items-start pt-4 md:pt-10 pointer-events-auto"
              >
                <h1 className="font-bebas text-white text-[72px] sm:text-[104px] md:text-[104px] lg:text-[134px] xl:text-[150px] tracking-tight mb-2 select-none drop-shadow-sm leading-none domino-item domino-d-2 domino-active">
                  {profile?.headline || "CREATE"}
                </h1>
                <p className="text-white/95 text-base md:text-[17px] font-medium leading-relaxed max-w-xs mb-6 sm:mb-8 domino-item domino-d-3 domino-active">
                  Designs that inspire.<br />Ideas that connect.
                </p>

                <div className="flex flex-wrap items-center gap-3 mb-8 sm:mb-12 domino-item domino-d-4 domino-active">
                  <button
                    onClick={() => switchTab("work")}
                    className="inline-flex items-center gap-2 bg-white/95 hover:bg-white text-slate-900 font-bold text-xs uppercase tracking-wider px-6 sm:px-7 py-3.5 rounded-full glow-button transition-all duration-300 hover:scale-105 active:scale-95 group cursor-pointer border-none"
                  >
                    <span>View Work</span>
                    <svg className="w-3.5 h-3.5 stroke-current stroke-2 fill-none transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" viewBox="0 0 24 24">
                      <line x1="7" x2="17" y1="17" y2="7"></line>
                      <polyline points="7 7 17 7 17 17"></polyline>
                    </svg>
                  </button>

                  <button
                    onClick={scrollToAboutMonitor}
                    className="inline-flex md:hidden items-center gap-2 bg-black/20 hover:bg-black/30 backdrop-blur-md text-white font-bold text-xs uppercase tracking-wider px-5 py-3.5 rounded-full border border-white/25 transition cursor-pointer"
                  >
                    <span>Resume</span>
                    <span>↓</span>
                  </button>
                </div>

                {/* Social Badges */}
                <div className="flex flex-col gap-2.5 domino-item domino-d-5 domino-active">
                  <div className="flex items-center -space-x-2">
                    <div className="w-8 h-8 rounded-full border-2 border-[#E64A00] bg-orange-800 text-white flex items-center justify-center text-xs font-bold shadow-sm">Py</div>
                    <div className="w-8 h-8 rounded-full border-2 border-[#E64A00] bg-orange-700 text-white flex items-center justify-center text-xs font-bold shadow-sm">JS</div>
                    <div className="w-8 h-8 rounded-full border-2 border-[#E64A00] bg-amber-700 text-white flex items-center justify-center text-xs font-bold shadow-sm">C++</div>
                    <div className="w-8 h-8 rounded-full border-2 border-[#E64A00] bg-orange-600 text-white flex items-center justify-center text-xs font-bold shadow-sm">SQL</div>
                    <div className="w-8 h-8 rounded-full border-2 border-[#E64A00] bg-orange-950/80 text-white flex items-center justify-center text-[10px] font-bold backdrop-blur-sm">+4</div>
                  </div>
                  <span className="text-white/90 text-[11px] font-medium tracking-tight max-w-xs">
                    {profile?.trust_line || "Trusted by collaborators, clients, and fellow engineers."}
                  </span>
                </div>
              </div>

              {/* Center Spacer */}
              <div className="hidden md:block md:col-span-2"></div>

              {/* Right Column (Pure White Side on md+, High-Contrast Mobile Stack on <md) */}
              <div
                data-purpose="hero-right-details"
                className="md:col-span-5 flex flex-col justify-between items-start md:items-end h-full pt-8 md:pt-14 pb-4 pointer-events-auto w-full md:w-auto md:ml-auto text-left"
              >
                
                {/* Availability Badge */}
                <div className="w-full md:max-w-[260px] lg:max-w-[320px] xl:max-w-[340px] mb-4 md:mb-10 bg-black/15 md:bg-transparent backdrop-blur-sm md:backdrop-blur-none border border-white/20 md:border-none rounded-2xl md:rounded-none px-4 py-3 md:p-0 domino-item domino-d-6 domino-active">
                  <div className="flex items-center gap-2 text-xs font-bold tracking-wider uppercase text-white md:text-orange-600 mb-1">
                    <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 md:bg-emerald-500 animate-pulse shrink-0"></span>
                    <span>Available For Projects & Roles</span>
                  </div>
                  <span className="text-[11px] font-semibold text-white/80 md:text-slate-400 uppercase tracking-widest block">
                    {profile?.location || "National University • Philippines"}
                  </span>
                </div>

                {/* Mobile Hero Portrait */}
                <div
                  data-purpose="hero-portrait-mobile"
                  className="flex md:hidden w-full my-4 flex-col items-center justify-center relative select-none picture-pop-in domino-d-pic domino-active"
                >
                  <div className="relative w-full max-w-[260px] sm:max-w-[300px] h-[290px] sm:h-[340px] flex items-end justify-center">
                    <div className="absolute inset-0 rounded-3xl bg-gradient-to-t from-orange-200/50 to-transparent blur-xl pointer-events-none aura-bloom domino-d-pic domino-active"></div>
                    <img
                      alt={`${profile?.name} portrait`}
                      className="h-full w-auto object-contain object-bottom drop-shadow-[0_15px_30px_rgba(0,0,0,0.2)] portrait-cutout"
                      src={profile?.hero_image || "/static/img/newprofile_centered.png"}
                      onError={(e) => { e.target.src = profile?.github_avatar || "/static/img/JohnAbrahm.jpg"; }}
                    />
                    <div className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-white/95 backdrop-blur-md border border-slate-200/90 px-3.5 py-1 rounded-full shadow-md flex items-center gap-1.5 whitespace-nowrap pill-pop-in domino-d-pill domino-active">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                      <span className="text-[10px] font-black uppercase tracking-wider text-slate-800">{profile?.display_name}</span>
                    </div>
                  </div>
                </div>

                {/* Testimonial Card */}
                {testimonial && (
                  <div className="w-full md:max-w-[270px] lg:max-w-[340px] xl:max-w-[360px] rounded-2xl sm:rounded-3xl bg-white border border-slate-200/90 shadow-xl hover:shadow-2xl hover:border-orange-200 p-4 sm:p-5 relative z-20 text-left transition-all duration-300 domino-item domino-d-7 domino-active">
                    <div className="flex items-start gap-3">
                      <div className="text-orange-600 font-serif text-3xl font-black leading-none shrink-0 select-none">“</div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm sm:text-base font-bold text-slate-800 leading-snug tracking-tight mb-3">
                          {testimonial.quote}
                        </p>
                        <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-slate-100">
                          <div className="min-w-0">
                            <span className="text-xs font-black uppercase tracking-wider text-slate-900 block truncate">
                              {testimonial.author}
                            </span>
                            <span className="text-[11px] text-slate-500 font-medium block truncate">
                              {testimonial.role}
                            </span>
                          </div>
                          <img
                            alt="Endorsement"
                            className="w-7 h-7 rounded-full object-cover ring-2 ring-orange-500/20 shrink-0"
                            src={testimonial.avatar || profile?.github_avatar}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

              </div>
            </div>

            {/* Floating scroll prompt to Workstation */}
            <div
              onClick={scrollToAboutMonitor}
              className="absolute bottom-4 right-8 sm:right-12 lg:right-16 z-30 hidden md:flex items-center gap-2 pointer-events-auto cursor-pointer group bg-white/85 hover:bg-white backdrop-blur-md px-4 py-2 rounded-full border border-slate-200/80 shadow-sm transition-all duration-300 domino-item domino-d-scroll domino-active"
            >
              <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-600 group-hover:text-orange-600 transition-colors">
                Explore Workstation
              </span>
              <div className="w-4 h-4 rounded-full bg-orange-600 text-white flex items-center justify-center text-[10px]">
                ↓
              </div>
            </div>
          </div>

          {/* ============================================================== */}
          {/* LIVE GITHUB ACTIVITY DECK (REAL CONTRIBUTIONS & COMMITS)       */}
          {/* ============================================================== */}
          <GitHubActivityDeck githubUrl={socials?.github} />

          {/* ============================================================== */}
          {/* SECTION B: EDITORIAL "ABOUT ME" PAPER SECTION (FIGMA DESIGN)   */}
          {/* ============================================================== */}
          <EditorialAboutSection portfolio={portfolio} />

          {/* ============================================================== */}
          {/* SECTION C: INTERACTIVE 3D MONITOR RESUME / CV VIEWER           */}
          {/* ============================================================== */}
          <ResumeWorkstationSection
            portfolio={portfolio}
            onContactClick={() => switchTab("contact")}
          />

        </div>
      )}

      {/* ============================================================== */}
      {/* TAB VIEW 2: WORK / FEATURED PROJECTS                          */}
      {/* ============================================================== */}
      {activeTab === "work" && (
        <div className="tab-pane active bg-white px-4 sm:px-10 lg:px-16 py-10 sm:py-16 md:py-24 min-h-screen">
          <div className="max-w-6xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 sm:mb-12 pb-6 border-b border-slate-100 gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-orange-600">Selected Portfolio</span>
                <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 tracking-tight mt-1">Featured Projects</h2>
              </div>
              <p className="text-slate-500 text-sm max-w-sm">
                Curated web applications, enterprise database systems, and dynamic UI experiences.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-8 sm:gap-12">
              {projects?.map((proj) => (
                <article key={proj.id} className="group rounded-2xl sm:rounded-3xl bg-slate-900 text-white overflow-hidden shadow-xl hover:shadow-2xl transition duration-300 border border-slate-800">
                  <div className="relative overflow-hidden aspect-[16/10] sm:aspect-[16/9] bg-slate-950">
                    <img
                      alt={proj.title}
                      className="w-full h-full object-cover object-center group-hover:scale-[1.02] transition duration-500"
                      src={proj.image}
                    />
                    <div className="absolute top-3 left-3 sm:top-4 sm:left-4 flex flex-wrap gap-2">
                      <span className="bg-black/70 backdrop-blur-md text-orange-400 text-[10px] sm:text-[11px] font-bold px-2.5 sm:px-3 py-1 rounded-full uppercase tracking-wider border border-orange-500/20">
                        {proj.category}
                      </span>
                      <span className="bg-black/70 backdrop-blur-md text-slate-200 text-[10px] sm:text-[11px] font-medium px-2.5 sm:px-3 py-1 rounded-full">
                        {proj.year}
                      </span>
                    </div>
                  </div>
                  <div className="p-5 sm:p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5 sm:gap-6 bg-gradient-to-b from-slate-900 to-[#121620]">
                    <div>
                      <h3 className="text-xl sm:text-2xl font-bold text-white mb-2">{proj.title}</h3>
                      <p className="text-slate-400 text-sm max-w-xl">{proj.description}</p>
                      <div className="flex flex-wrap gap-2 mt-4">
                        {proj.tags?.map((tag, i) => (
                          <span key={i} className="text-[11px] font-semibold text-slate-300 px-2.5 py-1 rounded bg-white/5 border border-white/10">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0 w-full md:w-auto">
                      <a
                        href={proj.github_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full md:w-auto justify-center inline-flex items-center gap-2 bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold uppercase tracking-wider px-5 py-3 rounded-full transition shadow"
                      >
                        <span>View Code</span>
                        <span>↗</span>
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <div className="mt-10 sm:mt-14 p-6 sm:p-8 rounded-2xl sm:rounded-3xl bg-orange-50 border border-orange-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
              <div>
                <h4 className="text-lg sm:text-xl font-bold text-slate-900">Have an interesting project or opportunity?</h4>
                <p className="text-sm text-slate-600">Let's connect and build something innovative together.</p>
              </div>
              <button
                onClick={() => switchTab("contact")}
                className="w-full sm:w-auto bg-orange-600 text-white text-xs font-bold uppercase tracking-wider px-6 py-3.5 rounded-full hover:bg-orange-700 transition shadow cursor-pointer border-none shrink-0"
              >
                Initiate Project
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB VIEW 3: ABOUT (EDITORIAL PAPER-TEAR EXPERIENCE)            */}
      {/* ============================================================== */}
      {activeTab === "about" && (
        <div className="tab-pane active">
          <EditorialAboutSection portfolio={portfolio} />
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB VIEW 4: SERVICES                                           */}
      {/* ============================================================== */}
      {activeTab === "services" && (
        <div className="tab-pane active bg-white px-4 sm:px-10 lg:px-16 py-10 sm:py-16 md:py-24 min-h-screen">
          <div className="max-w-5xl mx-auto">
            <div className="mb-8 sm:mb-12 pb-6 border-b border-slate-100">
              <span className="text-xs font-bold uppercase tracking-widest text-orange-600">Core Capabilities</span>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 tracking-tight mt-1">Services & Architecture</h2>
              <p className="text-slate-500 text-sm mt-2 max-w-lg">
                Specialized in building full-stack applications with high aesthetic finish, robust API systems, and rock-solid databases.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
              {competencies?.map((c, idx) => (
                <div key={idx} className="p-6 sm:p-8 rounded-2xl sm:rounded-3xl bg-slate-50 border border-slate-200 hover:border-orange-300 transition-all shadow-sm hover:shadow-lg flex flex-col justify-between">
                  <div>
                    <div className="w-12 h-12 rounded-2xl bg-orange-600 text-white flex items-center justify-center font-black text-xl mb-5 sm:mb-6 shadow-md shadow-orange-600/20">
                      0{idx + 1}
                    </div>
                    <h3 className="text-lg sm:text-xl font-bold text-slate-900 mb-3">{c.title}</h3>
                    <p className="text-slate-600 text-sm leading-relaxed mb-6">{c.description}</p>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-4 border-t border-slate-200">
                    {c.tags?.map((t, i) => (
                      <span key={i} className="text-[10px] font-bold uppercase px-2.5 py-1 rounded bg-white text-slate-700 border border-slate-200">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-10 sm:mt-14 p-6 sm:p-8 rounded-2xl sm:rounded-3xl bg-slate-900 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
              <div>
                <h4 className="text-xl sm:text-2xl font-bold">Ready to build something extraordinary?</h4>
                <p className="text-sm text-slate-400 mt-1">Let’s discuss your technical specifications and project requirements.</p>
              </div>
              <button
                onClick={() => switchTab("contact")}
                className="w-full sm:w-auto bg-orange-600 text-white text-xs font-bold uppercase tracking-wider px-6 py-3.5 rounded-full hover:bg-orange-500 transition shadow cursor-pointer border-none shrink-0"
              >
                Start a Conversation
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* TAB VIEW 5: CONTACT                                            */}
      {/* ============================================================== */}
      {activeTab === "contact" && (
        <div className="tab-pane active bg-white px-4 sm:px-10 lg:px-16 py-10 sm:py-16 md:py-24 min-h-screen">
          <div className="max-w-4xl mx-auto">
            <div className="mb-8 sm:mb-10 pb-6 border-b border-slate-100">
              <span className="text-xs font-bold uppercase tracking-widest text-orange-600">Get in Touch</span>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 tracking-tight mt-1">Start a Conversation</h2>
              <p className="text-slate-500 text-sm mt-2">
                Have a question or an opportunity? Reach out directly using the form below or connect through GitHub.
              </p>
            </div>

            {contactSubmitted && (
              <div className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold flex items-center gap-3">
                <span className="text-emerald-500 text-lg">✓</span>
                <span>Thank you! Your message has been received. I'll get back to you shortly.</span>
              </div>
            )}

            <form onSubmit={handleContactSubmit} className="space-y-5 sm:space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">Your Name *</label>
                  <input
                    required
                    type="text"
                    placeholder="e.g. Alex Santos"
                    className="w-full text-base sm:text-sm bg-slate-50 rounded-xl border border-slate-200 focus:border-orange-500 focus:ring-orange-500 px-4 py-3 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">Email Address *</label>
                  <input
                    required
                    type="email"
                    placeholder="alex@company.com"
                    className="w-full text-base sm:text-sm bg-slate-50 rounded-xl border border-slate-200 focus:border-orange-500 focus:ring-orange-500 px-4 py-3 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">Scope / Project Type</label>
                <select className="w-full text-base sm:text-sm bg-slate-50 rounded-xl border border-slate-200 focus:border-orange-500 focus:ring-orange-500 px-4 py-3 outline-none">
                  <option value="Freelance Web Project">Freelance Web Project</option>
                  <option value="Full-Time Engineering Role">Full-Time Software Engineering Opportunity</option>
                  <option value="Consulting / Collaboration">Consulting / Collaboration</option>
                  <option value="Other Inquiry">Other Inquiry</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">Project Brief or Message *</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Tell me about your product, project objectives, or timeframe..."
                  className="w-full text-base sm:text-sm bg-slate-50 rounded-xl border border-slate-200 focus:border-orange-500 focus:ring-orange-500 px-4 py-3 outline-none"
                ></textarea>
              </div>

              <button
                type="submit"
                className="w-full py-4 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition duration-200 shadow-md cursor-pointer border-none"
              >
                Send Project Inquiry
              </button>
            </form>

            <div className="mt-10 sm:mt-12 pt-8 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-4 text-center sm:text-left">
              <div>Location: {profile?.location || "National University • Philippines"}</div>
              <div className="flex gap-4">
                <a href={socials?.github} target="_blank" rel="noopener noreferrer" className="hover:text-orange-600 transition font-bold">
                  GitHub Profile
                </a>
                <a href={socials?.repo} target="_blank" rel="noopener noreferrer" className="hover:text-orange-600 transition font-bold">
                  Repository
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* FOOTER                                                         */}
      {/* ============================================================== */}
      <footer className="no-print w-full bg-[#08090b] text-slate-500 py-8 px-5 sm:px-10 border-t border-white/5 text-xs">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="flex items-center gap-2 text-white">
            <span className="w-6 h-6 rounded bg-orange-600 flex items-center justify-center text-white text-xs font-bold">B</span>
            <span className="font-bold text-sm tracking-tight">{profile?.display_name || "Bam Zapico"}</span>
          </div>
          <div>© {new Date().getFullYear()} {profile?.name || "John Abrahm Zapico"}. All rights reserved.</div>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <button onClick={() => switchTab("home")} className="hover:text-white transition cursor-pointer border-none bg-transparent py-1">Home</button>
            <button onClick={() => switchTab("work")} className="hover:text-white transition cursor-pointer border-none bg-transparent py-1">Work</button>
            <button onClick={() => switchTab("about")} className="hover:text-white transition cursor-pointer border-none bg-transparent py-1">About</button>
            <button onClick={() => switchTab("contact")} className="hover:text-white transition cursor-pointer border-none bg-transparent py-1">Contact</button>
          </div>
        </div>
      </footer>

    </div>
  );
}
