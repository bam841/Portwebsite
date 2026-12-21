import React, { useState, useRef, useEffect, useId } from "react";
import WorkIndexCodeFolio from "./WorkIndexCodeFolio";
import StudentJourneyAlbum from "./StudentJourneyAlbum";

const EDITORIAL_TABS = [
  {
    id: "about",
    num: "01",
    label: "About me",
    issueTag: "01  /  PROFILE",
    colophon: "01 — ABOUT ME",
  },
  {
    id: "works",
    num: "02",
    label: "My Personal Works",
    issueTag: "02  /  SELECTED WORK",
    colophon: "02 — MY PERSONAL WORKS",
  },
  {
    id: "credentials",
    num: "03",
    label: "My Credentials",
    issueTag: "03  /  BACKGROUND",
    colophon: "03 — MY CREDENTIALS",
  },
  {
    id: "certifications",
    num: "04",
    label: "Skills and Certifications",
    issueTag: "04  /  TOOLKIT",
    colophon: "04 — SKILLS AND CERTIFICATIONS",
  },
];

// Three slightly varied organic jagged center-seam tear paths (normalized 0..1 coordinates)
const JAGGED_SEAM_VARIANTS = [
  [
    [0.505, 0.0],
    [0.486, 0.045],
    [0.514, 0.095],
    [0.478, 0.15],
    [0.518, 0.21],
    [0.492, 0.265],
    [0.525, 0.325],
    [0.482, 0.385],
    [0.512, 0.445],
    [0.474, 0.51],
    [0.522, 0.575],
    [0.488, 0.635],
    [0.519, 0.695],
    [0.479, 0.76],
    [0.516, 0.825],
    [0.486, 0.89],
    [0.514, 0.945],
    [0.494, 1.0],
  ],
  [
    [0.492, 0.0],
    [0.518, 0.055],
    [0.484, 0.11],
    [0.522, 0.175],
    [0.479, 0.235],
    [0.514, 0.295],
    [0.486, 0.36],
    [0.526, 0.425],
    [0.482, 0.49],
    [0.518, 0.555],
    [0.476, 0.62],
    [0.515, 0.685],
    [0.487, 0.75],
    [0.524, 0.815],
    [0.481, 0.88],
    [0.512, 0.94],
    [0.498, 1.0],
  ],
  [
    [0.512, 0.0],
    [0.482, 0.06],
    [0.52, 0.125],
    [0.489, 0.185],
    [0.515, 0.25],
    [0.476, 0.315],
    [0.518, 0.38],
    [0.488, 0.445],
    [0.524, 0.515],
    [0.479, 0.58],
    [0.514, 0.645],
    [0.485, 0.715],
    [0.521, 0.785],
    [0.483, 0.85],
    [0.517, 0.92],
    [0.49, 1.0],
  ],
];

function buildClipPaths(points) {
  const seamDown = points.map(([x, y]) => `L ${x} ${y}`).join(" ");
  const seamUp = [...points]
    .reverse()
    .map(([x, y]) => `L ${x} ${y}`)
    .join(" ");

  const leftPath = `M 0 0 L ${points[0][0]} 0 ${seamDown} L 0 1 Z`;
  const rightPath = `M ${points[0][0]} 0 L 1 0 L 1 1 L ${points[points.length - 1][0]} 1 ${seamUp} Z`;
  const strokePolyline = points
    .map(([x, y], idx) => `${idx === 0 ? "M" : "L"} ${(x * 1000).toFixed(1)} ${(y * 1000).toFixed(1)}`)
    .join(" ");

  return { leftPath, rightPath, strokePolyline };
}

function EditorialSheet({
  pageId,
  portfolio,
  liveRepoMap,
  onSelectPage,
  isClone = false,
  animateEntrance = false,
}) {
  const { profile, projects, pinned_projects, experience, skills, editorial, recognition, certifications, resume } = portfolio || {};
  const ink = (delayClass) => (animateEntrance ? `paper-ink-reveal ${delayClass}` : "");
  const photoReveal = animateEntrance ? "paper-photo-reveal" : "";
  const pinnedList = (pinned_projects && pinned_projects.length > 0 ? pinned_projects : projects) || [];
  const currentTab = EDITORIAL_TABS.find((t) => t.id === pageId) || EDITORIAL_TABS[0];

  const issueLabel = editorial?.issue_label || "INDEPENDENT PORTFOLIO";
  const nameplate = editorial?.nameplate || profile?.display_name || "Bam Zapico";
  const editionLabel = editorial?.edition_label || "THE PERSONAL EDITION";
  const editionTagline = editorial?.edition_tagline || "A little more than the work.";
  const portraitImage = editorial?.portrait_image || profile?.about_image || "/static/img/JohnAbrahm.jpg";

  const studentData = editorial?.student || {};
  const studentCoursework = resume?.coursework || [
    "Data Structures & Algorithms",
    "Object-Oriented Programming (Java & C++)",
    "Relational Database Systems (PostgreSQL / MariaDB)",
    "Software Engineering & Web Systems",
    "Human-Computer Interaction & UI Design",
  ];
  const studentStats = studentData.stats || [
    { value: "4 Years", label: "Undergraduate CS" },
    { value: "BS CS", label: "National University" },
    { value: "Capstone", label: "Systems Showcase" },
    { value: "Lifelong", label: "Continuous Learner" },
  ];
  const studentHighlights = studentData.highlights || [
    {
      num: "01",
      title: "Foundations & First Principles",
      tag: "C++ · JAVA · DSA",
      body: "Built a strong computer science core through Data Structures, Algorithms, and Object-Oriented Programming—learning to reason about complexity, clean abstractions, and how systems work under the hood.",
    },
    {
      num: "02",
      title: "Labs, Databases & Team Collaboration",
      tag: "POSTGRESQL · GIT · CAPSTONE",
      body: "Led academic builds and capstone projects across student engineering teams, practicing normalized relational schema design in PostgreSQL and MariaDB alongside Git/GitHub code reviews and modular documentation.",
    },
    {
      num: "03",
      title: "Blending Theory with Interface Craft",
      tag: "HCI · UI DESIGN · WEB SYSTEMS",
      body: "Paired Human-Computer Interaction and Web Systems coursework with late-night front-end experimentation—turning class assignments into responsive, expressive digital products.",
    },
    {
      num: "04",
      title: "Still a Student at Heart",
      tag: "AI/NLP · WEB3 · DATACAMP",
      body: "Carried that campus curiosity beyond graduation—exploring deep learning, FinBERT/RoBERTa NLP models, Web3 workshops, DataCamp certifications, and building open tools like OmniDev-CLI for fellow students.",
    },
  ];

  const scrollToStudentSection = () => {
    if (isClone) return;
    const el = document.getElementById("about-as-a-student");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const freelanceExp = experience?.find((e) => e.role?.toLowerCase().includes("developer")) || experience?.[1] || experience?.[0];
  const educationExp = experience?.find((e) => e.role?.toLowerCase().includes("bs") || e.company?.toLowerCase().includes("university")) || experience?.[0];
  const topRecognition = recognition?.[0];

  const langList = skills?.languages?.map((s) => s.name).join(", ") || "Python, JavaScript (ES6+), Java, C++, PHP, SQL";
  const frontendList = skills?.frontend?.map((s) => s.name).join(", ") || "HTML5, CSS3, Tailwind CSS, UI Animations, Responsive Design";
  const backendList = skills?.backend?.map((s) => s.name).join(", ") || "Python / Flask, REST APIs, PostgreSQL, MariaDB, SQLite, Git";

  return (
    <div
      className={`editorial-paper-surface w-full ${
        isClone ? "min-h-full" : "min-h-screen"
      } px-4 sm:px-10 lg:px-16 xl:px-20 pt-5 sm:pt-9 pb-6 sm:pb-8 flex flex-col justify-between text-[#1C1B18]`}
    >
      {/* ====================================================== */}
      {/* TOP: PORTFOLIO MASTHEAD + 4-BUTTON NAVIGATION STRIP    */}
      {/* ====================================================== */}
      <div>
        <div className={`flex flex-col gap-[10px] sm:gap-[13px] ${ink("paper-ink-d-1")}`}>
          <div className="flex items-center justify-between gap-x-3 gap-y-1 flex-wrap">
            <span className="font-editorial-mono font-medium text-[10px] sm:text-[13px] leading-[16px] sm:leading-[18px] tracking-[0.09em] text-[#1C1B18] uppercase">
              {issueLabel}
            </span>
            <span className="font-editorial-mono font-medium text-[10px] sm:text-[13px] leading-[16px] sm:leading-[18px] tracking-[0.09em] text-[#923D32] uppercase">
              {currentTab.issueTag}
            </span>
          </div>

          <div className="w-full h-px bg-[#B8B0A4]" />

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 md:gap-4">
            <h2 className="font-editorial font-black text-[42px] sm:text-[74px] md:text-[96px] lg:text-[120px] xl:text-[136px] leading-[0.96] tracking-[-0.045em] text-[#1C1B18] m-0 select-none">
              {nameplate}
            </h2>
            <div className="flex flex-col md:items-end pb-1 md:pb-[16px] gap-[4px] sm:gap-[6px]">
              <span className="font-editorial-mono font-medium text-[10px] sm:text-[12px] leading-[16px] sm:leading-[17px] tracking-[0.06em] text-[#504C45] uppercase">
                {editionLabel}
              </span>
              <span className="font-editorial-serif italic font-normal text-[15px] sm:text-[18px] leading-[22px] sm:leading-[24px] text-[#504C45]">
                {editionTagline}
              </span>
            </div>
          </div>

          <div className="w-full h-[2px] bg-[#1C1B18]" />
        </div>

        {/* 4-Button Editorial Navigation Strip */}
        <nav
          aria-label="Editorial portfolio sections"
          className={`grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-[10px] pt-[14px] sm:pt-[16px] pb-[3px] ${ink("paper-ink-d-2")}`}
        >
          {EDITORIAL_TABS.map((tab) => {
            const isActive = tab.id === pageId;
            // Matches Figma Page 01 where button 02 has the terracotta highlight accent
            const isTerracottaFeatured = pageId === "about" && tab.id === "works";

            let containerClasses =
              "bg-[#EEE9DE] border-[#B8B0A4] text-[#1C1B18] hover:bg-[#E5DCCB] hover:border-[#1C1B18]";
            let indexClasses = "text-[#923D32]";
            let labelClasses = "text-[#1C1B18]";
            let arrowClasses = "text-[#1C1B18]";

            if (isActive) {
              containerClasses = "bg-[#1C1B18] border-[#1C1B18] text-[#F5F2EC]";
              indexClasses = "text-[#F4DBCC]";
              labelClasses = "text-[#F5F2EC]";
              arrowClasses = "text-[#F5F2EC]";
            } else if (isTerracottaFeatured) {
              containerClasses =
                "bg-[#923D32] border-[#923D32] text-[#F5F2EC] hover:bg-[#7e3329]";
              indexClasses = "text-[#F4DBCC]";
              labelClasses = "text-[#F5F2EC]";
              arrowClasses = "text-[#F5F2EC]";
            }

            return (
              <button
                key={tab.id}
                type="button"
                disabled={isClone}
                onClick={() => !isClone && onSelectPage(tab.id)}
                className={`w-full min-h-[44px] flex items-center gap-1.5 sm:gap-[8px] px-2.5 sm:px-[14px] py-2.5 sm:py-[13px] border text-left transition-all duration-200 cursor-pointer group ${containerClasses}`}
                aria-current={isActive ? "page" : undefined}
              >
                <span className={`font-editorial-mono font-medium text-[10px] sm:text-[11px] leading-[16px] tracking-[0.04em] shrink-0 ${indexClasses}`}>
                  {tab.num}
                </span>
                <span className={`font-editorial font-semibold text-[12px] sm:text-[15px] leading-[17px] sm:leading-[20px] flex-1 truncate ${labelClasses}`}>
                  {tab.label}
                </span>
                <span
                  className={`font-editorial font-black text-[14px] sm:text-[16px] leading-[18px] sm:leading-[20px] shrink-0 transition-transform duration-200 ${
                    !isActive ? "group-hover:translate-x-0.5 group-hover:-translate-y-0.5" : ""
                  } ${arrowClasses}`}
                >
                  {isActive ? "•" : "↗"}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* ====================================================== */}
      {/* MIDDLE: MAIN TWO-COLUMN EDITORIAL BODY (FILLS HEIGHT)  */}
      {/* ====================================================== */}
      <div className="flex-1 flex flex-col lg:flex-row items-stretch lg:items-center gap-7 sm:gap-8 lg:gap-14 xl:gap-20 py-6 sm:py-9">
        {/* PAGE 01: ABOUT ME */}
        {pageId === "about" && (
          <>
            {/* Portrait Column */}
            <div className="w-full lg:w-[40%] xl:w-[42%] lg:max-w-[580px] lg:shrink-0 flex flex-col gap-[10px]">
              <div className={`w-full h-[320px] sm:h-[440px] lg:h-[58vh] lg:min-h-[460px] lg:max-h-[620px] bg-[#F3EBDB] border border-[#B8B0A4] overflow-hidden relative ${photoReveal}`}>
                <img
                  src={portraitImage}
                  alt={`${profile?.name || "Bam Zapico"} portrait`}
                  className="w-full h-full object-cover object-top"
                  onError={(e) => {
                    e.target.src = profile?.github_avatar || "/static/img/JohnAbrahm.jpg";
                  }}
                />
              </div>
              <div className={`flex items-center justify-between gap-2 flex-wrap ${ink("paper-ink-d-4")}`}>
                <span className="font-editorial-mono font-medium text-[10px] sm:text-[11px] leading-[16px] tracking-[0.07em] text-[#504C45] uppercase">
                  {editorial?.portrait_caption_left || "FIG. 01  /  SELF-PORTRAIT"}
                </span>
                <span className="font-editorial-mono font-medium text-[10px] sm:text-[11px] leading-[16px] tracking-[0.05em] text-[#923D32] uppercase">
                  {editorial?.portrait_caption_right || "BAM ZAPICO"}
                </span>
              </div>
            </div>

            {/* Biography Column */}
            <div className="flex-1 flex flex-col justify-between lg:min-h-[58vh] lg:max-h-[620px] lg:pt-[12px]">
              <div>
                <div className={`flex items-center gap-[11px] ${ink("paper-ink-d-3")}`}>
                  <span className="inline-block w-[21px] h-px bg-[#923D32]" />
                  <span className="font-editorial-mono font-medium text-[11px] sm:text-[12px] leading-[17px] tracking-[0.09em] text-[#923D32] uppercase">
                    {editorial?.about_marker || "A NOTE FROM ME"}
                  </span>
                </div>

                <div className={`pt-[10px] sm:pt-[14px] pb-[14px] sm:pb-[18px] ${ink("paper-ink-d-3")}`}>
                  <h3 className="font-editorial font-black text-[40px] sm:text-[66px] lg:text-[85px] leading-[1.05] tracking-[-0.045em] text-[#1C1B18] m-0">
                    About me
                  </h3>
                </div>

                <div className={`flex flex-col gap-[16px] sm:gap-[20px] ${ink("paper-ink-d-4")}`}>
                  <p className="font-editorial-serif font-normal text-[19px] sm:text-[26px] lg:text-[29px] leading-[1.3] sm:leading-[1.28] tracking-[-0.02em] text-[#1C1B18] m-0">
                    {editorial?.about_lead ||
                      "I’m a developer & designer who cares as much about how things work as how they look."}
                  </p>
                  {(editorial?.about_paragraphs || [profile?.bio]).map((para, idx) => (
                    <p
                      key={idx}
                      className="font-editorial-serif font-normal text-[15.5px] sm:text-[19px] leading-[1.55] sm:leading-[1.52] text-[#504C45] m-0"
                    >
                      {para}
                    </p>
                  ))}
                </div>
              </div>

              <div className={`pt-[20px] sm:pt-[23px] flex flex-col gap-[12px] mt-5 sm:mt-6 ${ink("paper-ink-d-5")}`}>
                <div className="w-full h-px bg-[#B8B0A4]" />
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="font-editorial-mono font-medium text-[10px] sm:text-[11px] leading-[16px] tracking-[0.06em] text-[#923D32] uppercase">
                    {editorial?.about_endnote_left || "FIELD NOTES  /  01"}
                  </span>
                  {!isClone ? (
                    <button
                      type="button"
                      onClick={scrollToStudentSection}
                      className="inline-flex items-center gap-1.5 font-editorial-mono font-medium text-[10px] sm:text-[11px] leading-[16px] tracking-[0.06em] text-[#1C1B18] hover:text-[#923D32] uppercase bg-transparent border-none p-0 cursor-pointer transition group"
                    >
                      <span>Read: As a Student</span>
                      <span className="transition-transform duration-200 group-hover:translate-y-0.5">↓</span>
                    </button>
                  ) : (
                    <span className="font-editorial-mono font-medium text-[10px] sm:text-[11px] leading-[16px] tracking-[0.06em] text-[#504C45] uppercase">
                      {editorial?.about_endnote_right || "A SHORT INTRODUCTION"}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </>
        )}

        {/* PAGE 02: MY PERSONAL WORKS */}
        {pageId === "works" && (
          <>
            {/* Interactive Java Code-Editor Folio Cover ("Work index" Pop-Out) */}
            <div className="w-full lg:w-[40%] xl:w-[42%] lg:max-w-[580px] lg:shrink-0 flex flex-col gap-[10px]">
              <WorkIndexCodeFolio isClone={isClone} />
              <div className="flex items-center justify-between gap-2">
                <span className="font-editorial-mono font-medium text-[11px] leading-[16px] tracking-[0.07em] text-[#504C45] uppercase">
                  FIG. 02  /  PROJECT ARCHIVE
                </span>
                <span className="font-editorial-mono font-medium text-[11px] leading-[16px] tracking-[0.05em] text-[#923D32] uppercase">
                  FIELD NOTES
                </span>
              </div>
            </div>

            {/* Section Text — All 6 Pinned GitHub Repositories */}
            <div className="flex-1 flex flex-col justify-center">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-[11px]">
                  <span className="inline-block w-[21px] h-px bg-[#923D32]" />
                  <span className="font-editorial-mono font-medium text-[12px] leading-[17px] tracking-[0.09em] text-[#923D32] uppercase">
                    PINNED GITHUB REPOSITORIES
                  </span>
                </div>
                {!isClone && (
                  <a
                    href={portfolio?.socials?.github || "https://github.com/bam841"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-editorial-mono text-[11px] tracking-[0.06em] text-[#504C45] hover:text-[#923D32] transition uppercase"
                  >
                    github.com/bam841 ↗
                  </a>
                )}
              </div>

              <div className="pt-[12px] pb-[10px]">
                <h3 className="font-editorial font-black text-[34px] sm:text-[52px] lg:text-[62px] leading-[1.06] tracking-[-0.05em] text-[#1C1B18] m-0">
                  My Personal Works
                </h3>
              </div>

              <p className="font-editorial-serif font-normal text-[16.5px] sm:text-[22px] leading-[1.32] sm:leading-[1.28] tracking-[-0.01em] text-[#1C1B18] m-0">
                Pinned repositories from my GitHub—spanning Web3 governance, AI developer tools, and machine learning.
              </p>

              <div className="pt-[16px] grid grid-cols-1 md:grid-cols-2 gap-x-7">
                {pinnedList.map((proj, idx) => {
                  const liveMeta = liveRepoMap?.[proj.repo || proj.title];
                  const stars =
                    typeof liveMeta?.stargazers_count === "number"
                      ? liveMeta.stargazers_count
                      : proj.stars || 0;
                  const lang = liveMeta?.language || proj.language;
                  const demoUrl = liveMeta?.homepage || proj.demo_url;
                  const indexLabel = String(idx + 1).padStart(2, "0");

                  return (
                    <div
                      key={proj.id || idx}
                      className="border-t border-[#B8B0A4] py-[12px] flex items-start gap-[12px]"
                    >
                      <span className="font-editorial-mono font-medium text-[11px] leading-[22px] tracking-[0.06em] text-[#923D32] w-[20px] shrink-0">
                        {indexLabel}
                      </span>
                      <div className="flex-1 min-w-0 flex flex-col gap-[4px]">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="font-editorial font-black text-[15px] sm:text-[16px] leading-[20px] tracking-[-0.02em] text-[#1C1B18] m-0 break-words">
                            {proj.title}
                          </h4>
                          <div className="flex items-center gap-2 shrink-0 pt-0.5">
                            {demoUrl && demoUrl !== "#" && !isClone && (
                              <a
                                href={demoUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-editorial-mono text-[10px] tracking-[0.05em] text-[#1C1B18] hover:text-[#923D32] hover:underline uppercase"
                              >
                                Live ↗
                              </a>
                            )}
                            {proj.github_url && !isClone && (
                              <a
                                href={proj.github_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-editorial-mono text-[10px] tracking-[0.05em] text-[#923D32] hover:underline uppercase"
                              >
                                Repo ↗
                              </a>
                            )}
                          </div>
                        </div>

                        <p className="font-editorial-serif font-normal text-[13.5px] sm:text-[14px] leading-[19px] text-[#504C45] m-0 line-clamp-2">
                          {proj.description}
                        </p>

                        <div className="flex items-center flex-wrap gap-2 pt-1">
                          {lang && (
                            <span className="inline-flex items-center gap-1.5 font-editorial-mono text-[10px] tracking-[0.03em] text-[#1C1B18]">
                              <span
                                className="w-2 h-2 rounded-full inline-block"
                                style={{ backgroundColor: proj.language_color || "#923D32" }}
                              />
                              <span>{lang}</span>
                            </span>
                          )}
                          {stars > 0 && (
                            <span className="font-editorial-mono text-[10px] text-[#504C45]">
                              ★ {stars}
                            </span>
                          )}
                          <span className="font-editorial-mono text-[9.5px] tracking-[0.05em] uppercase px-1.5 py-0.5 bg-[#EEE9DE] border border-[#B8B0A4]/70 text-[#504C45]">
                            Pinned
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="w-full h-px bg-[#B8B0A4]" />
            </div>
          </>
        )}

        {/* PAGE 03: MY CREDENTIALS */}
        {pageId === "credentials" && (
          <>
            {/* Illustrated Folio Cover (Charcoal #25221D) */}
            <div className="w-full lg:w-[40%] xl:w-[42%] lg:max-w-[580px] lg:shrink-0 flex flex-col gap-[10px]">
              <div className="w-full h-[270px] sm:h-[420px] lg:h-[58vh] lg:min-h-[460px] lg:max-h-[620px] bg-[#25221D] p-5 sm:p-[26px] pb-5 sm:pb-[24px] flex flex-col justify-between text-[#F5F2EC]">
                <div className="flex flex-col gap-[10px] sm:gap-[12px]">
                  <div className="flex items-center justify-between font-editorial-mono font-medium text-[10px] sm:text-[11px] leading-[16px] tracking-[0.07em] uppercase">
                    <span>THE PERSONAL EDITION</span>
                    <span>NO. 03</span>
                  </div>
                  <div className="w-full h-px bg-[#686057]" />
                </div>

                <div className="flex flex-col select-none">
                  <span className="font-editorial font-black text-[92px] sm:text-[152px] lg:text-[184px] leading-[0.85] tracking-[-0.08em]">
                    03
                  </span>
                  <span className="font-editorial font-black text-[28px] sm:text-[42px] lg:text-[48px] leading-[1.15] tracking-[-0.04em] mt-2">
                    Career record
                  </span>
                </div>

                <div className="flex flex-col gap-[10px] sm:gap-[12px]">
                  <div className="w-full h-px bg-[#686057]" />
                  <div className="flex items-center justify-between font-editorial-mono font-medium text-[10px] sm:text-[11px] leading-[16px] tracking-[0.06em] uppercase">
                    <span>INDEPENDENT PORTFOLIO</span>
                    <span>VOL. 01</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="font-editorial-mono font-medium text-[10px] sm:text-[11px] leading-[16px] tracking-[0.07em] text-[#504C45] uppercase">
                  FIG. 03  /  CREDENTIALS INDEX
                </span>
                <span className="font-editorial-mono font-medium text-[10px] sm:text-[11px] leading-[16px] tracking-[0.05em] text-[#923D32] uppercase">
                  FIELD NOTES
                </span>
              </div>
            </div>

            {/* Section Text */}
            <div className="flex-1 flex flex-col justify-center">
              <div className="flex items-center gap-[11px]">
                <span className="inline-block w-[21px] h-px bg-[#923D32]" />
                <span className="font-editorial-mono font-medium text-[11px] sm:text-[12px] leading-[17px] tracking-[0.09em] text-[#923D32] uppercase">
                  BACKGROUND
                </span>
              </div>

              <div className="pt-[12px] sm:pt-[14px] pb-[10px] sm:pb-[13px]">
                <h3 className="font-editorial font-black text-[34px] sm:text-[56px] lg:text-[67px] leading-[1.08] tracking-[-0.05em] text-[#1C1B18] m-0">
                  My Credentials
                </h3>
              </div>

              <p className="font-editorial-serif font-normal text-[17px] sm:text-[25px] leading-[1.32] sm:leading-[1.28] tracking-[-0.01em] text-[#1C1B18] m-0">
                The experience and education behind the way I work.
              </p>

              <div className="pt-[20px] sm:pt-[24px] flex flex-col">
                {/* 01 Experience */}
                <div className="border-t border-[#B8B0A4] py-[14px] flex items-start gap-3 sm:gap-[16px]">
                  <span className="font-editorial-mono font-medium text-[11px] leading-[24px] sm:leading-[27px] tracking-[0.06em] text-[#923D32] w-[20px] sm:w-[24px] shrink-0">
                    01
                  </span>
                  <div className="flex-1 min-w-0 flex flex-col gap-[3px]">
                    <div className="flex items-baseline justify-between gap-2 flex-wrap">
                      <h4 className="font-editorial font-black text-[17px] sm:text-[19px] leading-[22px] sm:leading-[23px] tracking-[-0.02em] text-[#1C1B18] m-0">
                        Experience — {freelanceExp?.role || "Independent Full-Stack Developer"}
                      </h4>
                      <span className="font-editorial-mono text-[11px] tracking-[0.05em] text-[#923D32] uppercase">
                        {freelanceExp?.period || "2023 — Present"}
                      </span>
                    </div>
                    <p className="font-editorial-serif font-normal text-[15px] sm:text-[16px] leading-[22px] text-[#504C45] m-0">
                      {freelanceExp?.company ? `${freelanceExp.company}. ` : ""}
                      {freelanceExp?.description ||
                        "Designing and developing bespoke web solutions, portfolio showcases, and backend services with Python, JavaScript, and SQL."}
                    </p>
                  </div>
                </div>

                {/* 02 Education */}
                <div className="border-t border-[#B8B0A4] py-[14px] flex items-start gap-3 sm:gap-[16px]">
                  <span className="font-editorial-mono font-medium text-[11px] leading-[24px] sm:leading-[27px] tracking-[0.06em] text-[#923D32] w-[20px] sm:w-[24px] shrink-0">
                    02
                  </span>
                  <div className="flex-1 min-w-0 flex flex-col gap-[3px]">
                    <div className="flex items-baseline justify-between gap-2 flex-wrap">
                      <h4 className="font-editorial font-black text-[17px] sm:text-[19px] leading-[22px] sm:leading-[23px] tracking-[-0.02em] text-[#1C1B18] m-0">
                        Education — {educationExp?.role || "BS in Computer Science"}
                      </h4>
                      <span className="font-editorial-mono text-[11px] tracking-[0.05em] text-[#923D32] uppercase">
                        {educationExp?.period || "2020 — 2024"}
                      </span>
                    </div>
                    <p className="font-editorial-serif font-normal text-[15px] sm:text-[16px] leading-[22px] text-[#504C45] m-0">
                      {educationExp?.company || "National University (Philippines)"}. {educationExp?.description}
                    </p>
                  </div>
                </div>

                {/* 03 Recognition */}
                <div className="border-t border-b border-[#B8B0A4] py-[14px] flex items-start gap-3 sm:gap-[16px]">
                  <span className="font-editorial-mono font-medium text-[11px] leading-[24px] sm:leading-[27px] tracking-[0.06em] text-[#923D32] w-[20px] sm:w-[24px] shrink-0">
                    03
                  </span>
                  <div className="flex-1 min-w-0 flex flex-col gap-[3px]">
                    <div className="flex items-baseline justify-between gap-2 flex-wrap">
                      <h4 className="font-editorial font-black text-[17px] sm:text-[19px] leading-[22px] sm:leading-[23px] tracking-[-0.02em] text-[#1C1B18] m-0">
                        Recognition — {topRecognition?.title || "CS Systems & Capstone Showcase"}
                      </h4>
                      <span className="font-editorial-mono text-[11px] tracking-[0.05em] text-[#923D32] uppercase">
                        {topRecognition?.year || "2024"}
                      </span>
                    </div>
                    <p className="font-editorial-serif font-normal text-[15px] sm:text-[16px] leading-[22px] text-[#504C45] m-0">
                      {topRecognition?.organization ? `${topRecognition.organization}. ` : ""}
                      {topRecognition?.detail ||
                        "Recognized for full-stack architecture, relational database engineering, and polished UI craftsmanship."}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {/* PAGE 04: SKILLS AND CERTIFICATIONS */}
        {pageId === "certifications" && (
          <>
            {/* Illustrated Folio Cover (Warm Sand #E5DCCB) */}
            <div className="w-full lg:w-[40%] xl:w-[42%] lg:max-w-[580px] lg:shrink-0 flex flex-col gap-[10px]">
              <div className="w-full h-[270px] sm:h-[420px] lg:h-[58vh] lg:min-h-[460px] lg:max-h-[620px] bg-[#E5DCCB] p-5 sm:p-[26px] pb-5 sm:pb-[24px] flex flex-col justify-between text-[#251E18]">
                <div className="flex flex-col gap-[10px] sm:gap-[12px]">
                  <div className="flex items-center justify-between font-editorial-mono font-medium text-[10px] sm:text-[11px] leading-[16px] tracking-[0.07em] uppercase">
                    <span>THE PERSONAL EDITION</span>
                    <span>NO. 04</span>
                  </div>
                  <div className="w-full h-px bg-[#A39583]" />
                </div>

                <div className="flex flex-col select-none">
                  <span className="font-editorial font-black text-[92px] sm:text-[152px] lg:text-[184px] leading-[0.85] tracking-[-0.08em]">
                    04
                  </span>
                  <span className="font-editorial font-black text-[28px] sm:text-[42px] lg:text-[48px] leading-[1.15] tracking-[-0.04em] mt-2">
                    Practice notes
                  </span>
                </div>

                <div className="flex flex-col gap-[10px] sm:gap-[12px]">
                  <div className="w-full h-px bg-[#A39583]" />
                  <div className="flex items-center justify-between font-editorial-mono font-medium text-[10px] sm:text-[11px] leading-[16px] tracking-[0.06em] uppercase">
                    <span>INDEPENDENT PORTFOLIO</span>
                    <span>VOL. 01</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="font-editorial-mono font-medium text-[10px] sm:text-[11px] leading-[16px] tracking-[0.07em] text-[#504C45] uppercase">
                  FIG. 04  /  PRACTICE INDEX
                </span>
                <span className="font-editorial-mono font-medium text-[10px] sm:text-[11px] leading-[16px] tracking-[0.05em] text-[#923D32] uppercase">
                  FIELD NOTES
                </span>
              </div>
            </div>

            {/* Section Text */}
            <div className="flex-1 flex flex-col justify-center">
              <div className="flex items-center gap-[11px]">
                <span className="inline-block w-[21px] h-px bg-[#923D32]" />
                <span className="font-editorial-mono font-medium text-[11px] sm:text-[12px] leading-[17px] tracking-[0.09em] text-[#923D32] uppercase">
                  TOOLKIT
                </span>
              </div>

              <div className="pt-[12px] sm:pt-[14px] pb-[10px] sm:pb-[13px]">
                <h3 className="font-editorial font-black text-[34px] sm:text-[56px] lg:text-[69px] leading-[1.02] tracking-[-0.05em] text-[#1C1B18] m-0">
                  Skills and
                  <br />
                  Certifications
                </h3>
              </div>

              <p className="font-editorial-serif font-normal text-[17px] sm:text-[25px] leading-[1.32] sm:leading-[1.28] tracking-[-0.01em] text-[#1C1B18] m-0">
                The methods I work with, the tools I use, and what I’ve studied.
              </p>

              <div className="pt-[15px] flex flex-col">
                {/* 01 Design & Front-End Skills */}
                <div className="border-t border-[#B8B0A4] py-[11px] flex items-start gap-3 sm:gap-[16px]">
                  <span className="font-editorial-mono font-medium text-[11px] leading-[24px] sm:leading-[27px] tracking-[0.06em] text-[#923D32] w-[20px] sm:w-[24px] shrink-0">
                    01
                  </span>
                  <div className="flex-1 min-w-0 flex flex-col gap-[2px]">
                    <h4 className="font-editorial font-black text-[17px] sm:text-[19px] leading-[22px] sm:leading-[23px] tracking-[-0.02em] text-[#1C1B18] m-0">
                      Design &amp; UI Skills
                    </h4>
                    <p className="font-editorial-serif font-normal text-[15px] sm:text-[16px] leading-[22px] text-[#504C45] m-0">
                      {frontendList}
                    </p>
                  </div>
                </div>

                {/* 02 Tools & Languages */}
                <div className="border-t border-[#B8B0A4] py-[11px] flex items-start gap-3 sm:gap-[16px]">
                  <span className="font-editorial-mono font-medium text-[11px] leading-[24px] sm:leading-[27px] tracking-[0.06em] text-[#923D32] w-[20px] sm:w-[24px] shrink-0">
                    02
                  </span>
                  <div className="flex-1 min-w-0 flex flex-col gap-[2px]">
                    <h4 className="font-editorial font-black text-[17px] sm:text-[19px] leading-[22px] sm:leading-[23px] tracking-[-0.02em] text-[#1C1B18] m-0">
                      Languages &amp; Backend Tools
                    </h4>
                    <p className="font-editorial-serif font-normal text-[15px] sm:text-[16px] leading-[22px] text-[#504C45] m-0">
                      {langList} • {backendList}
                    </p>
                  </div>
                </div>

                {/* 03 Certifications */}
                <div className="border-t border-b border-[#B8B0A4] py-[13px] flex items-start gap-3 sm:gap-[16px]">
                  <span className="font-editorial-mono font-medium text-[11px] leading-[24px] sm:leading-[27px] tracking-[0.06em] text-[#923D32] w-[20px] sm:w-[24px] shrink-0">
                    03
                  </span>
                  <div className="flex-1 min-w-0 flex flex-col gap-[10px]">
                    <h4 className="font-editorial font-black text-[17px] sm:text-[19px] leading-[22px] sm:leading-[23px] tracking-[-0.02em] text-[#1C1B18] m-0">
                      Certifications
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {(certifications || []).map((cert, idx) => (
                        <div
                          key={idx}
                          className="p-3 bg-[#EEE9DE]/75 border border-[#B8B0A4] flex flex-col justify-between gap-2"
                        >
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <span className="font-editorial font-bold text-[14.5px] leading-[19px] text-[#1C1B18]">
                                {cert.title}
                              </span>
                              <span className="font-editorial-mono text-[10px] tracking-[0.05em] uppercase text-[#923D32] shrink-0">
                                {cert.date}
                              </span>
                            </div>
                            <div className="font-editorial-mono text-[11px] text-[#504C45] mt-0.5">
                              {cert.issuer}
                              {cert.skills?.length > 0 ? ` • ${cert.skills.join(", ")}` : ""}
                            </div>
                            {cert.credential_id && (
                              <div
                                className="font-editorial-mono text-[9.5px] text-[#504C45]/85 mt-1 truncate"
                                title={`Credential ID: ${cert.credential_id}`}
                              >
                                ID: {cert.credential_id}
                              </div>
                            )}
                          </div>

                          {cert.credential_url && !isClone && (
                            <div className="pt-1 border-t border-[#B8B0A4]/60">
                              <a
                                href={cert.credential_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 font-editorial-mono text-[10px] tracking-[0.06em] uppercase text-[#923D32] hover:text-[#1C1B18] hover:underline transition"
                              >
                                <span>Show credential</span>
                                <span>↗</span>
                              </a>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* ====================================================== */}
      {/* PAGE 01 SUBSECTION: ABOUT ME AS A STUDENT              */}
      {/* ====================================================== */}
      {pageId === "about" && (
        <div
          id={isClone ? undefined : "about-as-a-student"}
          className={`pt-4 sm:pt-8 pb-8 sm:pb-12 scroll-mt-6 ${ink("paper-ink-d-5")}`}
        >
          {/* Editorial Double-Rule Section Divider */}
          <div className="flex flex-col gap-[5px] mb-7 sm:mb-10">
            <div className="w-full h-[2px] bg-[#1C1B18]" />
            <div className="w-full h-px bg-[#B8B0A4]" />
          </div>

          <div className="flex flex-col lg:flex-row items-stretch gap-7 sm:gap-8 lg:gap-14 xl:gap-20">
            {/* Left Column: Academic Dossier Folio Card & Coursework Ledger */}
            <div className="w-full lg:w-[40%] xl:w-[42%] lg:max-w-[580px] lg:shrink-0 flex flex-col gap-[12px]">
              <div className="w-full flex-1 bg-[#EEE9DE] border border-[#B8B0A4] p-5 sm:p-7 flex flex-col justify-between gap-6">
                {/* Dossier Header */}
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2 font-editorial-mono font-medium text-[10px] sm:text-[11px] leading-[16px] tracking-[0.08em] uppercase">
                    <span className="text-[#923D32]">STUDENT DOSSIER</span>
                    <span className="text-[#504C45]">{studentData.period || "2020 — 2024"}</span>
                  </div>
                  <div className="w-full h-px bg-[#B8B0A4]" />
                </div>

                {/* Institution & Degree Block */}
                <div className="flex flex-col gap-5">
                  <div>
                    <span className="font-editorial-mono text-[10px] sm:text-[11px] tracking-[0.08em] uppercase text-[#504C45] block mb-1">
                      {studentData.campus || "Manila, Philippines"}
                    </span>
                    <h4 className="font-editorial font-black text-[30px] sm:text-[38px] leading-[1.02] tracking-[-0.04em] text-[#1C1B18] m-0">
                      {studentData.institution || "National University"}
                    </h4>
                    <p className="font-editorial-serif italic text-[16px] sm:text-[18px] leading-[1.35] text-[#923D32] mt-1.5 mb-0">
                      {studentData.degree || "BS in Computer Science"}
                    </p>
                  </div>

                  {/* 2x2 Student Metrics Grid */}
                  <div className="grid grid-cols-2 border-t border-l border-[#B8B0A4]">
                    {studentStats.map((stat, idx) => (
                      <div
                        key={idx}
                        className="border-r border-b border-[#B8B0A4] bg-[#F5F2EC]/70 px-3.5 py-3 flex flex-col gap-0.5"
                      >
                        <span className="font-editorial font-black text-[18px] sm:text-[21px] leading-[1.15] tracking-[-0.03em] text-[#1C1B18]">
                          {stat.value}
                        </span>
                        <span className="font-editorial-mono text-[9.5px] sm:text-[10px] tracking-[0.06em] uppercase text-[#504C45]">
                          {stat.label}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Pull Quote */}
                  <blockquote className="m-0 pl-3.5 border-l-2 border-[#923D32] font-editorial-serif italic text-[15px] sm:text-[16.5px] leading-[1.5] text-[#1C1B18]">
                    “{studentData.quote || "Coding started in the classroom as problem sets and labs, and quickly became my favorite way to build ideas from scratch."}”
                  </blockquote>
                </div>

                {/* Core Coursework Ledger */}
                <div className="flex flex-col gap-2.5 pt-2 border-t border-[#B8B0A4]">
                  <span className="font-editorial-mono font-medium text-[10px] sm:text-[11px] tracking-[0.08em] uppercase text-[#923D32]">
                    KEY COURSEWORK &amp; LABS
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {studentCoursework.map((course, idx) => (
                      <span
                        key={idx}
                        className="font-editorial-mono text-[10px] sm:text-[10.5px] leading-[15px] tracking-[0.02em] px-2.5 py-1 bg-[#F5F2EC] border border-[#B8B0A4] text-[#1C1B18]"
                      >
                        {course}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Figure Caption */}
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="font-editorial-mono font-medium text-[10px] sm:text-[11px] leading-[16px] tracking-[0.07em] text-[#504C45] uppercase">
                  FIG. 01B  /  ACADEMIC PROFILE
                </span>
                <span className="font-editorial-mono font-medium text-[10px] sm:text-[11px] leading-[16px] tracking-[0.05em] text-[#923D32] uppercase">
                  {studentData.endnote_left || "STUDENT RECORD  /  NU MANILA"}
                </span>
              </div>
            </div>

            {/* Right Column: Narrative & Numbered Student Journey Notes */}
            <div className="flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-[11px]">
                  <span className="inline-block w-[21px] h-px bg-[#923D32]" />
                  <span className="font-editorial-mono font-medium text-[11px] sm:text-[12px] leading-[17px] tracking-[0.09em] text-[#923D32] uppercase">
                    {studentData.marker || "CHAPTER 01.B  /  ACADEMIC YEARS"}
                  </span>
                </div>

                <div className="pt-[10px] sm:pt-[14px] pb-[12px] sm:pb-[16px]">
                  <h3 className="font-editorial font-black text-[34px] sm:text-[54px] lg:text-[64px] leading-[1.05] tracking-[-0.045em] text-[#1C1B18] m-0">
                    {studentData.title || "About me as a student"}
                  </h3>
                </div>

                <p className="font-editorial-serif font-normal text-[17.5px] sm:text-[23px] leading-[1.34] sm:leading-[1.3] tracking-[-0.015em] text-[#1C1B18] m-0">
                  {studentData.lead ||
                    "Four years of Computer Science at National University turned raw curiosity into engineering discipline—and shaped how I think, study, and build today."}
                </p>

                {/* Numbered Editorial Notes */}
                <div className="pt-[20px] sm:pt-[24px] flex flex-col">
                  {studentHighlights.map((item, idx) => (
                    <div
                      key={item.num || idx}
                      className={`border-t border-[#B8B0A4] ${
                        idx === studentHighlights.length - 1 ? "border-b" : ""
                      } py-[14px] flex items-start gap-3 sm:gap-[16px]`}
                    >
                      <span className="font-editorial-mono font-medium text-[11px] leading-[24px] tracking-[0.06em] text-[#923D32] w-[20px] sm:w-[24px] shrink-0">
                        {item.num || String(idx + 1).padStart(2, "0")}
                      </span>
                      <div className="flex-1 min-w-0 flex flex-col gap-[4px]">
                        <div className="flex items-baseline justify-between gap-2 flex-wrap">
                          <h4 className="font-editorial font-black text-[17px] sm:text-[19px] leading-[22px] sm:leading-[24px] tracking-[-0.02em] text-[#1C1B18] m-0">
                            {item.title}
                          </h4>
                          {item.tag && (
                            <span className="font-editorial-mono text-[10px] tracking-[0.06em] text-[#923D32] uppercase">
                              {item.tag}
                            </span>
                          )}
                        </div>
                        <p className="font-editorial-serif font-normal text-[15px] sm:text-[16px] leading-[1.52] text-[#504C45] m-0">
                          {item.body}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

                {/* Footer Links to Tear Over to Credentials / Certifications */}
              <div className="pt-[18px] sm:pt-[22px] flex items-center justify-between gap-3 flex-wrap">
                <span className="font-editorial-mono font-medium text-[10px] sm:text-[11px] leading-[16px] tracking-[0.06em] text-[#504C45] uppercase">
                  {studentData.endnote_right || "NU LIPA • CODECS • MANDATE402"}
                </span>
                {!isClone && (
                  <div className="flex items-center gap-3 sm:gap-4 flex-wrap">
                    <button
                      type="button"
                      onClick={() => onSelectPage("credentials")}
                      className="inline-flex items-center gap-1 font-editorial-mono font-medium text-[10.5px] sm:text-[11px] tracking-[0.06em] uppercase text-[#923D32] hover:text-[#1C1B18] bg-transparent border-none p-0 cursor-pointer transition"
                    >
                      <span>03 Credentials</span>
                      <span>↗</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectPage("certifications")}
                      className="inline-flex items-center gap-1 font-editorial-mono font-medium text-[10.5px] sm:text-[11px] tracking-[0.06em] uppercase text-[#923D32] hover:text-[#1C1B18] bg-transparent border-none p-0 cursor-pointer transition"
                    >
                      <span>04 Certifications</span>
                      <span>↗</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Interactive Student Journey Photo Album (CODECS Rep -> Mandate402 Win -> Team Stage) */}
          <StudentJourneyAlbum album={studentData.album} isClone={isClone} />
        </div>
      )}

      {/* ====================================================== */}
      {/* PORTFOLIO COLOPHON FOOTER                              */}
      {/* ====================================================== */}
      <div className={`flex flex-col gap-[12px] pt-2 ${ink("paper-ink-d-5")}`}>
        <div className="w-full h-px bg-[#1C1B18]" />
        <div className="flex items-center justify-between gap-x-3 gap-y-1 flex-wrap">
          <span className="font-editorial-mono font-medium text-[10px] sm:text-[11px] leading-[16px] tracking-[0.07em] text-[#504C45] uppercase">
            PERSONAL PORTFOLIO
          </span>
          <span className="font-editorial-mono font-medium text-[10px] sm:text-[11px] leading-[16px] tracking-[0.07em] text-[#504C45] uppercase">
            {currentTab.colophon}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function EditorialAboutSection({ portfolio }) {
  const [activePage, setActivePage] = useState("about");
  const [tearState, setTearState] = useState(null); // { outgoingPage, key, variant }
  const [liveRepoMap, setLiveRepoMap] = useState({});
  const [entrancePhase, setEntrancePhase] = useState(() => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return "settled";
    }
    return "waiting";
  });
  const sectionRef = useRef(null);
  const timerRef = useRef(null);
  const entranceTimerRef = useRef(null);
  const activePageRef = useRef(activePage);
  const tearStateRef = useRef(tearState);
  const uid = useId().replace(/:/g, "");

  activePageRef.current = activePage;
  tearStateRef.current = tearState;

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      setEntrancePhase("settled");
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setEntrancePhase((prev) => {
              if (prev !== "waiting") return prev;
              if (entranceTimerRef.current) clearTimeout(entranceTimerRef.current);
              entranceTimerRef.current = setTimeout(() => {
                setEntrancePhase("settled");
              }, 1450);
              return "entering";
            });
          } else if (
            entry.boundingClientRect.top > window.innerHeight * 0.85 &&
            activePageRef.current === "about" &&
            !tearStateRef.current
          ) {
            // Reset cleanly when scrolled completely back up above the section
            if (entranceTimerRef.current) clearTimeout(entranceTimerRef.current);
            setEntrancePhase("waiting");
          }
        });
      },
      {
        root: null,
        rootMargin: "0px 0px -24px 0px",
        threshold: 0.01,
      }
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
      if (entranceTimerRef.current) clearTimeout(entranceTimerRef.current);
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    const githubUrl = portfolio?.socials?.github || "https://github.com/bam841";
    const username = githubUrl.replace(/\/+$/, "").split("/").pop() || "bam841";

    fetch(`https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100`, {
      headers: { Accept: "application/vnd.github+json" },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((repos) => {
        if (cancelled || !Array.isArray(repos)) return;
        const map = {};
        repos.forEach((r) => {
          if (r && r.name) map[r.name] = r;
        });
        setLiveRepoMap(map);
      })
      .catch(() => {
        // Keep static portfolio.json metadata cleanly
      });

    return () => {
      cancelled = true;
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [portfolio?.socials?.github]);

  const handleSelectPage = (targetId) => {
    if (targetId === activePage) return;

    if (entranceTimerRef.current) clearTimeout(entranceTimerRef.current);
    setEntrancePhase("settled");

    if (sectionRef.current) {
      const rect = sectionRef.current.getBoundingClientRect();
      if (rect.top < -80) {
        sectionRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (timerRef.current) clearTimeout(timerRef.current);

    if (prefersReducedMotion) {
      setActivePage(targetId);
      setTearState(null);
      return;
    }

    const outgoing = activePage;
    setActivePage(targetId);
    setTearState((prev) => ({
      outgoingPage: outgoing,
      key: (prev?.key || 0) + 1,
      variant: ((prev?.variant ?? -1) + 1) % JAGGED_SEAM_VARIANTS.length,
    }));

    timerRef.current = setTimeout(() => {
      setTearState(null);
    }, 1220);
  };

  const activeVariant = tearState ? tearState.variant : 0;
  const { leftPath, rightPath, strokePolyline } = buildClipPaths(JAGGED_SEAM_VARIANTS[activeVariant]);
  const leftClipId = `paper-tear-left-${uid}`;
  const rightClipId = `paper-tear-right-${uid}`;
  const entranceClass =
    entrancePhase === "waiting"
      ? "paper-entrance-waiting"
      : entrancePhase === "entering"
      ? "paper-entrance-entering"
      : "";

  return (
    <section
      ref={sectionRef}
      id="section-about-editorial"
      className={`no-print paper-entrance-stage relative w-full min-h-screen bg-[#0b0c0e] overflow-hidden ${entranceClass}`}
    >
      {/* Hidden SVG ClipPath Definitions for Jagged Paper-Tear Halves */}
      <svg
        width="0"
        height="0"
        aria-hidden="true"
        className="absolute pointer-events-none"
      >
        <defs>
          <clipPath id={leftClipId} clipPathUnits="objectBoundingBox">
            <path d={leftPath} />
          </clipPath>
          <clipPath id={rightClipId} clipPathUnits="objectBoundingBox">
            <path d={rightPath} />
          </clipPath>
        </defs>
      </svg>

      {/* Stacked Paper Under-Sheets (only during paper arrival) */}
      {entrancePhase !== "settled" && (
        <>
          <div aria-hidden="true" className="paper-stack-sheet paper-stack-sheet-2 z-0" />
          <div aria-hidden="true" className="paper-stack-sheet paper-stack-sheet-1 z-0" />
        </>
      )}

      {/* Edge-to-Edge Full-Page Editorial Sheet Container */}
      <div className="paper-sheet-shell relative z-10 w-full min-h-screen overflow-hidden bg-[#F5F2EC]">
        {/* Soft studio light sheen sweeping down the paper as it settles */}
        {entrancePhase !== "settled" && (
          <div aria-hidden="true" className="paper-entrance-sheen" />
        )}

        {/* Base Layer: Newly Selected Destination Page */}
        <div
          key={`base-${activePage}-${tearState?.key || 0}`}
          className={`w-full min-h-screen ${tearState ? "paper-reveal-underlay" : ""}`}
        >
          <EditorialSheet
            pageId={activePage}
            portfolio={portfolio}
            liveRepoMap={liveRepoMap}
            onSelectPage={handleSelectPage}
            animateEntrance={entrancePhase !== "settled"}
          />
        </div>

        {/* Paper-Tear Overlay: Outgoing Page Split Down Jagged Center Seam */}
        {tearState && (
          <div
            key={`tear-overlay-${tearState.key}`}
            aria-hidden="true"
            className="absolute inset-0 z-30 pointer-events-none overflow-hidden"
          >
            {/* Left Torn Paper Fragment */}
            <div className="paper-tear-fragment paper-tear-left">
              <div
                className="w-full h-full"
                style={{
                  clipPath: `url(#${leftClipId})`,
                  WebkitClipPath: `url(#${leftClipId})`,
                }}
              >
                <EditorialSheet
                  pageId={tearState.outgoingPage}
                  portfolio={portfolio}
                  liveRepoMap={liveRepoMap}
                  onSelectPage={() => {}}
                  isClone
                />
              </div>
              {/* Torn paper fiber edge highlight along right side of left half */}
              <svg
                viewBox="0 0 1000 1000"
                preserveAspectRatio="none"
                className="absolute inset-0 w-full h-full pointer-events-none"
              >
                <path
                  d={strokePolyline}
                  fill="none"
                  stroke="rgba(248, 243, 231, 0.92)"
                  strokeWidth="3.2"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
            </div>

            {/* Right Torn Paper Fragment */}
            <div className="paper-tear-fragment paper-tear-right">
              <div
                className="w-full h-full"
                style={{
                  clipPath: `url(#${rightClipId})`,
                  WebkitClipPath: `url(#${rightClipId})`,
                }}
              >
                <EditorialSheet
                  pageId={tearState.outgoingPage}
                  portfolio={portfolio}
                  liveRepoMap={liveRepoMap}
                  onSelectPage={() => {}}
                  isClone
                />
              </div>
              {/* Torn paper fiber edge highlight along left side of right half */}
              <svg
                viewBox="0 0 1000 1000"
                preserveAspectRatio="none"
                className="absolute inset-0 w-full h-full pointer-events-none"
              >
                <path
                  d={strokePolyline}
                  fill="none"
                  stroke="rgba(248, 243, 231, 0.92)"
                  strokeWidth="3.2"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
            </div>

            {/* Stage 1 Scratch / Rip Seam Flash along the exact center jagged path */}
            <svg
              viewBox="0 0 1000 1000"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full pointer-events-none z-40"
            >
              <path
                d={strokePolyline}
                fill="none"
                stroke="rgba(28, 27, 24, 0.35)"
                strokeWidth="4"
                vectorEffect="non-scaling-stroke"
                className="paper-tear-seam-path"
              />
              <path
                d={strokePolyline}
                fill="none"
                stroke="#F8F3E7"
                strokeWidth="2"
                vectorEffect="non-scaling-stroke"
                className="paper-tear-seam-path"
              />
            </svg>
          </div>
        )}
      </div>
    </section>
  );
}
