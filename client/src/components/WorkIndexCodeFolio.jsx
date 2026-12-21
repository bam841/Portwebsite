import React, { useState, useEffect } from "react";

// Tokenized Java source lines so syntax highlighting stays crisp while typing character-by-character
const JAVA_CODE_LINES = [
  [
    { text: "public", cls: "text-[#E07A5F] font-semibold" },
    { text: " ", cls: "" },
    { text: "class", cls: "text-[#E07A5F] font-semibold" },
    { text: " ", cls: "" },
    { text: "Portfolio", cls: "text-[#F2CC8F] font-semibold" },
    { text: " {", cls: "text-[#B8B0A4]" },
  ],
  [
    { text: "  ", cls: "" },
    { text: "public", cls: "text-[#E07A5F] font-semibold" },
    { text: " ", cls: "" },
    { text: "static", cls: "text-[#E07A5F] font-semibold" },
    { text: " ", cls: "" },
    { text: "void", cls: "text-[#E07A5F] font-semibold" },
    { text: " ", cls: "" },
    { text: "main", cls: "text-[#8ECAE6] font-semibold" },
    { text: "(", cls: "text-[#B8B0A4]" },
    { text: "String", cls: "text-[#F2CC8F]" },
    { text: "[] ", cls: "text-[#B8B0A4]" },
    { text: "args", cls: "text-[#F4DBCC]" },
    { text: ") {", cls: "text-[#B8B0A4]" },
  ],
  [
    { text: "    ", cls: "" },
    { text: "System", cls: "text-[#F2CC8F]" },
    { text: ".", cls: "text-[#B8B0A4]" },
    { text: "out", cls: "text-[#F4DBCC]" },
    { text: ".", cls: "text-[#B8B0A4]" },
    { text: "println", cls: "text-[#8ECAE6] font-semibold" },
    { text: "(", cls: "text-[#B8B0A4]" },
    { text: '"Work index"', cls: "text-[#A7C957] font-semibold" },
    { text: ");", cls: "text-[#B8B0A4]" },
  ],
  [{ text: "  }", cls: "text-[#B8B0A4]" }],
  [{ text: "}", cls: "text-[#B8B0A4]" }],
];

const TOTAL_CHARS = JAVA_CODE_LINES.reduce(
  (sum, tokens) => sum + tokens.reduce((s, t) => s + t.text.length, 0),
  0
);

export default function WorkIndexCodeFolio({ isClone = false }) {
  const [typedCount, setTypedCount] = useState(isClone ? TOTAL_CHARS : 0);
  const [phase, setPhase] = useState(isClone ? "output" : "typing"); // 'typing' | 'running' | 'output'
  const [runSeed, setRunSeed] = useState(0);

  useEffect(() => {
    if (isClone) {
      setTypedCount(TOTAL_CHARS);
      setPhase("output");
      return;
    }

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      setTypedCount(TOTAL_CHARS);
      setPhase("output");
      return;
    }

    setTypedCount(0);
    setPhase("typing");

    let cancelled = false;
    let current = 0;
    let timeoutId = null;

    const startDelay = runSeed === 0 ? 520 : 120;

    const step = () => {
      if (cancelled) return;
      current += 1;
      setTypedCount(current);

      if (current < TOTAL_CHARS) {
        // Slightly snappier typing feel (18–26ms per char)
        timeoutId = setTimeout(step, 20);
      } else {
        setPhase("running");
        timeoutId = setTimeout(() => {
          if (!cancelled) setPhase("output");
        }, 380);
      }
    };

    timeoutId = setTimeout(step, startDelay);

    return () => {
      cancelled = true;
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [isClone, runSeed]);

  const handleReplay = () => {
    if (isClone) return;
    setRunSeed((n) => n + 1);
  };

  // Compute which lines/tokens are visible for `typedCount`
  let remaining = typedCount;
  let activeCursorLine = JAVA_CODE_LINES.length - 1;
  let foundCursor = false;

  const renderedLines = JAVA_CODE_LINES.map((tokens, lineIdx) => {
    const lineTextLen = tokens.reduce((s, t) => s + t.text.length, 0);
    let lineRemaining = Math.max(0, Math.min(remaining, lineTextLen));
    const showLine = remaining > 0 || (lineIdx === 0 && typedCount === 0);

    if (!foundCursor && remaining <= lineTextLen) {
      activeCursorLine = lineIdx;
      foundCursor = true;
    }

    remaining = Math.max(0, remaining - lineTextLen);

    const visibleTokens = [];
    for (let i = 0; i < tokens.length && lineRemaining > 0; i++) {
      const tk = tokens[i];
      const slice = tk.text.slice(0, lineRemaining);
      lineRemaining -= slice.length;
      if (slice.length > 0) {
        visibleTokens.push({ text: slice, cls: tk.cls });
      }
    }

    return { lineIdx, showLine, visibleTokens };
  });

  return (
    <div className="w-full min-h-[350px] h-auto sm:h-[470px] lg:h-[58vh] lg:min-h-[470px] lg:max-h-[620px] bg-[#181614] border border-[#2F2A25] flex flex-col justify-between text-[#F5F2EC] relative overflow-hidden shadow-[0_22px_45px_-16px_rgba(28,27,24,0.45)]">
      {/* Subtle Top Editor Chrome / Title Bar */}
      <div className="flex items-center justify-between px-3 sm:px-4 py-2.5 sm:py-3 bg-[#12100E] border-b border-white/10 shrink-0 gap-2">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="w-2.5 h-2.5 rounded-full bg-[#C85A4A]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#E0A96D]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#6E9C74]" />
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2 px-2 sm:px-2.5 py-0.5 rounded bg-[#1F1C19] border border-white/10 min-w-0">
            <span className="w-1.5 h-1.5 rounded-full bg-[#E07A5F] shrink-0" />
            <span className="font-editorial-mono text-[10.5px] sm:text-[11px] tracking-[0.04em] text-[#F5F2EC] truncate">
              WorkIndex.java
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <span className="hidden sm:inline-block font-editorial-mono text-[10px] tracking-[0.08em] text-[#9A9185] uppercase">
            NO. 02
          </span>
          {!isClone && (
            <button
              type="button"
              onClick={handleReplay}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 sm:py-1 rounded bg-[#923D32] hover:bg-[#a9483b] text-[#F5F2EC] font-editorial-mono text-[10px] tracking-[0.06em] uppercase transition cursor-pointer border-none"
              title="Run WorkIndex.java animation again"
            >
              <span>▶</span>
              <span>Run</span>
            </button>
          )}
        </div>
      </div>

      {/* Code Editor Body */}
      <div className="px-3 sm:px-5 pt-3.5 sm:pt-4 pb-2 font-editorial-mono text-[11px] sm:text-[13px] leading-[1.68] sm:leading-[1.72] overflow-x-auto shrink-0">
        {renderedLines.map(({ lineIdx, showLine, visibleTokens }) => (
          <div
            key={lineIdx}
            className={`flex items-start min-h-[20px] sm:min-h-[22px] ${
              phase === "typing" && activeCursorLine === lineIdx ? "bg-white/[0.03] -mx-3 sm:-mx-5 px-3 sm:px-5" : ""
            }`}
          >
            <span className="w-5 sm:w-6 shrink-0 select-none text-right pr-2.5 sm:pr-3 text-[#655D54] text-[10px] sm:text-[11px]">
              {lineIdx + 1}
            </span>
            <pre className="m-0 whitespace-pre font-editorial-mono text-[10.5px] sm:text-[12.5px]">
              {showLine &&
                visibleTokens.map((tk, idx) => (
                  <span key={idx} className={tk.cls}>
                    {tk.text}
                  </span>
                ))}
              {phase === "typing" && activeCursorLine === lineIdx && (
                <span className="inline-block w-[6px] sm:w-[7px] h-[13px] sm:h-[14px] bg-[#E07A5F] align-middle ml-0.5 editor-cursor-blink" />
              )}
            </pre>
          </div>
        ))}
      </div>

      {/* Terminal Console & Pop-Out "02 Work index" Output Stage */}
      <div className="flex-1 flex flex-col justify-between bg-[#12100E] border-t border-white/10 px-3 sm:px-5 pt-3 pb-3.5 sm:pb-4 mt-2">
        {/* Console Status Line */}
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/5">
          <div className="flex items-center gap-2 font-editorial-mono text-[9.5px] sm:text-[10px] tracking-[0.07em] uppercase">
            <span
              className={`w-2 h-2 rounded-full shrink-0 ${
                phase === "output"
                  ? "bg-emerald-400"
                  : phase === "running"
                  ? "bg-amber-400 animate-ping"
                  : "bg-[#923D32] animate-pulse"
              }`}
            />
            <span className="text-[#A89F94]">
              {phase === "typing" && "EDITOR  /  TYPING..."}
              {phase === "running" && "$ java Portfolio"}
              {phase === "output" && "STDOUT  /  EXIT 0"}
            </span>
          </div>
          <span className="font-editorial-mono text-[9.5px] sm:text-[10px] tracking-[0.06em] text-[#6E655B] uppercase shrink-0">
            JAVA 21
          </span>
        </div>

        {/* Pop-Out Output Area */}
        <div className="flex-1 flex items-center justify-center py-3">
          {phase !== "output" ? (
            <div className="w-full font-editorial-mono text-[10.5px] sm:text-[11px] text-[#8B8277] flex items-center gap-2">
              <span className="text-[#923D32]">$</span>
              <span className="truncate">
                {phase === "typing"
                  ? "waiting for main(String[] args)..."
                  : "compiling Portfolio.java → printing stdout..."}
              </span>
              <span className="inline-block w-1.5 h-3.5 bg-[#923D32] editor-cursor-blink shrink-0" />
            </div>
          ) : (
            <div
              key={`pop-${runSeed}`}
              className={`${
                isClone ? "" : "work-index-pop-out"
              } w-full bg-[#923D32] px-4 sm:px-5 py-3.5 sm:py-5 flex flex-col justify-between text-[#F5F2EC] relative`}
            >
              <div className="flex items-center justify-between font-editorial-mono text-[9.5px] sm:text-[10px] tracking-[0.08em] text-[#F4DBCC] uppercase pb-2 border-b border-[#B87668]/70">
                <span>THE PERSONAL EDITION</span>
                <span>STDOUT</span>
              </div>

              <div className="flex items-baseline gap-2.5 sm:gap-4 pt-2 pb-1 select-none flex-wrap">
                <span
                  className={`${
                    isClone ? "" : "work-index-word-pop"
                  } font-editorial font-black text-[46px] sm:text-[74px] lg:text-[84px] leading-[0.86] tracking-[-0.08em]`}
                  style={!isClone ? { animationDelay: "0.06s" } : undefined}
                >
                  02
                </span>
                <div className="flex items-baseline gap-1.5 sm:gap-2 flex-wrap">
                  <span
                    className={`${
                      isClone ? "" : "work-index-word-pop"
                    } font-editorial font-black text-[24px] sm:text-[34px] lg:text-[38px] leading-[1.02] tracking-[-0.04em]`}
                    style={!isClone ? { animationDelay: "0.16s" } : undefined}
                  >
                    Work
                  </span>
                  <span
                    className={`${
                      isClone ? "" : "work-index-word-pop"
                    } font-editorial font-black text-[24px] sm:text-[34px] lg:text-[38px] leading-[1.02] tracking-[-0.04em] text-[#F4DBCC]`}
                    style={!isClone ? { animationDelay: "0.28s" } : undefined}
                  >
                    index
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between font-editorial-mono text-[9.5px] sm:text-[10px] tracking-[0.06em] text-[#F5F2EC]/85 uppercase pt-2 border-t border-[#B87668]/70">
                <span>INDEPENDENT PORTFOLIO</span>
                <span>VOL. 01</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
