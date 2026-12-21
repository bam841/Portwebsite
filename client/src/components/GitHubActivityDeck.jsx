import React, { useState, useEffect, useMemo, useCallback } from "react";
import fallbackData from "../github_contributions_fallback.json";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function extractUsername(githubUrl) {
  if (!githubUrl) return "bam841";
  try {
    const cleaned = githubUrl.replace(/\/+$/, "");
    const parts = cleaned.split("/");
    return parts[parts.length - 1] || "bam841";
  } catch {
    return "bam841";
  }
}

function formatDateLabel(isoDate) {
  if (!isoDate) return "";
  const d = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatRelativeTime(isoTimestamp) {
  if (!isoTimestamp) return "";
  const then = new Date(isoTimestamp);
  if (Number.isNaN(then.getTime())) return "";
  const diffSec = Math.floor((Date.now() - then.getTime()) / 1000);
  if (diffSec < 60) return "just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  if (diffDays < 30) return `${diffDays}d ago`;
  return then.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function GitHubActivityDeck({ githubUrl }) {
  const username = useMemo(() => extractUsername(githubUrl), [githubUrl]);

  const [contribData, setContribData] = useState(fallbackData);
  const [dataSource, setDataSource] = useState("loading"); // 'loading' | 'live' | 'cached' | 'fallback'
  const [selectedYear, setSelectedYear] = useState("last");

  const [commits, setCommits] = useState([]);
  const [commitsLoading, setCommitsLoading] = useState(true);
  const [commitsError, setCommitsError] = useState(false);

  const [tooltip, setTooltip] = useState(null); // { text, x, y }
  const [selectedDayText, setSelectedDayText] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadGitHubContributions = useCallback(
    async (forceRefresh = false) => {
      try {
        // 1. Direct live CORS fetch from GitHub Contributions API (works even in standalone `npm start`)
        const directRes = await fetch(
          `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}`
        );
        if (directRes.ok) {
          const payload = await directRes.json();
          if (payload && Array.isArray(payload.contributions) && payload.contributions.length > 0) {
            setContribData(payload);
            setDataSource("live");
            return;
          }
        }
      } catch {
        // Fall through to backend API
      }

      try {
        // 2. Backend / Serverless cached API fallback
        const apiRes = await fetch(
          `/api/github-contributions?username=${encodeURIComponent(username)}${
            forceRefresh ? "&refresh=1" : ""
          }`
        );
        if (apiRes.ok) {
          const payload = await apiRes.json();
          if (payload && Array.isArray(payload.contributions) && payload.contributions.length > 0) {
            setContribData(payload);
            setDataSource(payload.source === "live" ? "live" : "cached");
            return;
          }
        }
      } catch {
        // Fall through to bundled fallback
      }

      setContribData(fallbackData);
      setDataSource("fallback");
    },
    [username]
  );

  const loadRecentCommits = useCallback(async () => {
    setCommitsLoading(true);
    setCommitsError(false);

    const collected = [];
    const seenShas = new Set();

    const addCommit = (item) => {
      if (!item || !item.sha || seenShas.has(item.sha)) return;
      seenShas.add(item.sha);
      collected.push(item);
    };

    try {
      // Step 1: Public push events (fast, single request)
      const eventsRes = await fetch(
        `https://api.github.com/users/${encodeURIComponent(username)}/events/public?per_page=30`,
        { headers: { Accept: "application/vnd.github+json" } }
      );
      if (eventsRes.ok) {
        const events = await eventsRes.json();
        if (Array.isArray(events)) {
          for (const ev of events) {
            if (ev.type === "PushEvent" && Array.isArray(ev.payload?.commits)) {
              const repoName = ev.repo?.name || `${username}/repo`;
              const pushDate = ev.created_at;
              // Reverse so latest commit in push appears first
              for (const c of [...ev.payload.commits].reverse()) {
                addCommit({
                  sha: c.sha,
                  shortSha: c.sha.slice(0, 7),
                  message: (c.message || "").split("\n")[0].trim(),
                  repo: repoName,
                  date: pushDate,
                  url: `https://github.com/${repoName}/commit/${c.sha}`,
                });
              }
            }
          }
        }
      }

      // Step 2: If fewer than 5 commits found from recent public events, fetch commits from recently pushed repos
      if (collected.length < 5) {
        const reposRes = await fetch(
          `https://api.github.com/users/${encodeURIComponent(
            username
          )}/repos?sort=pushed&direction=desc&per_page=4`,
          { headers: { Accept: "application/vnd.github+json" } }
        );
        if (reposRes.ok) {
          const repos = await reposRes.json();
          if (Array.isArray(repos) && repos.length > 0) {
            const commitRequests = repos.slice(0, 4).map(async (repo) => {
              try {
                const cRes = await fetch(
                  `https://api.github.com/repos/${repo.full_name}/commits?per_page=4`,
                  { headers: { Accept: "application/vnd.github+json" } }
                );
                if (!cRes.ok) return [];
                const repoCommits = await cRes.json();
                if (!Array.isArray(repoCommits)) return [];
                return repoCommits.map((rc) => ({
                  sha: rc.sha,
                  shortSha: (rc.sha || "").slice(0, 7),
                  message: (rc.commit?.message || "").split("\n")[0].trim(),
                  repo: repo.full_name,
                  date: rc.commit?.author?.date || rc.commit?.committer?.date || repo.pushed_at,
                  url: rc.html_url || `https://github.com/${repo.full_name}/commit/${rc.sha}`,
                }));
              } catch {
                return [];
              }
            });

            const results = await Promise.all(commitRequests);
            results.flat().forEach(addCommit);
          }
        }
      }

      collected.sort((a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime());
      setCommits(collected.slice(0, 5));
    } catch {
      setCommitsError(true);
    } finally {
      setCommitsLoading(false);
    }
  }, [username]);

  useEffect(() => {
    loadGitHubContributions(false);
    loadRecentCommits();
  }, [loadGitHubContributions, loadRecentCommits]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await Promise.all([loadGitHubContributions(true), loadRecentCommits()]);
    setIsRefreshing(false);
  };

  // Available calendar years sorted descending (e.g. ["2026", "2025", "2024"])
  const availableYears = useMemo(() => {
    const totals = contribData?.total || {};
    const yrs = Object.keys(totals)
      .filter((k) => /^\d{4}$/.test(k))
      .sort((a, b) => Number(b) - Number(a))
      .slice(0, 3);
    return yrs.length > 0 ? yrs : ["2026", "2025", "2024"];
  }, [contribData]);

  // Filter daily contributions for selected view ("last" = rolling 52 weeks / 365 days, or specific year)
  const { visibleDays, displayCount, periodLabel, leadingSpacers, monthMarkers } = useMemo(() => {
    const allDays = [...(contribData?.contributions || [])].sort((a, b) =>
      (a.date || "").localeCompare(b.date || "")
    );

    let filtered = [];
    let label = "the last year";

    if (selectedYear === "last") {
      // Rolling last 365 days ending at today (or latest available date in dataset)
      const todayIso = new Date().toISOString().slice(0, 10);
      const upToToday = allDays.filter((d) => d.date && d.date <= todayIso);
      const sourceSlice = upToToday.length >= 30 ? upToToday : allDays;
      filtered = sourceSlice.slice(-365);
      label = "the last year";
    } else {
      filtered = allDays.filter((d) => d.date && d.date.startsWith(`${selectedYear}-`));
      label = selectedYear;
    }

    const computedSum = filtered.reduce((acc, d) => acc + (Number(d.count) || 0), 0);
    const totalFromApi =
      selectedYear === "last"
        ? computedSum || contribData?.total?.[availableYears[0]] || 0
        : typeof contribData?.total?.[selectedYear] === "number"
        ? contribData.total[selectedYear]
        : computedSum;

    let spacers = 0;
    if (filtered.length > 0 && filtered[0].date) {
      const firstDate = new Date(`${filtered[0].date}T00:00:00`);
      if (!Number.isNaN(firstDate.getTime())) {
        spacers = firstDate.getDay(); // 0 (Sun) .. 6 (Sat)
      }
    }

    // Build month labels aligned to actual week columns (13px per column: 10px cell + 3px gap)
    const markers = [];
    let prevMonth = -1;
    let lastMarkerCol = -4;
    filtered.forEach((day, idx) => {
      const gridIdx = idx + spacers;
      const colIdx = Math.floor(gridIdx / 7);
      if (day.date && gridIdx % 7 === 0) {
        const dt = new Date(`${day.date}T00:00:00`);
        const m = dt.getMonth();
        if (!Number.isNaN(m) && m !== prevMonth && colIdx - lastMarkerCol >= 3) {
          markers.push({ month: MONTHS[m], leftPx: colIdx * 13 });
          prevMonth = m;
          lastMarkerCol = colIdx;
        }
      }
    });

    return {
      visibleDays: filtered,
      displayCount: totalFromApi,
      periodLabel: label,
      leadingSpacers: spacers,
      monthMarkers: markers,
    };
  }, [contribData, selectedYear, availableYears]);

  const formatDaySummary = (day) => {
    const dateStr = formatDateLabel(day.date);
    const count = Number(day.count) || 0;
    return count === 0
      ? `No contributions on ${dateStr}`
      : `${count} contribution${count === 1 ? "" : "s"} on ${dateStr}`;
  };

  const handleCellEnter = (e, day) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const text = formatDaySummary(day);
    const pad = 110;
    const rawX = rect.left + rect.width / 2;
    const clampedX =
      typeof window !== "undefined"
        ? Math.min(window.innerWidth - pad, Math.max(pad, rawX))
        : rawX;
    setTooltip({
      text,
      x: clampedX,
      y: Math.max(44, rect.top - 8),
    });
  };

  const handleCellTap = (day) => {
    setSelectedDayText(formatDaySummary(day));
  };

  const handleCellLeave = () => {
    setTooltip(null);
  };

  const statusBadgeText =
    dataSource === "live"
      ? "Live GitHub Feed"
      : dataSource === "loading"
      ? "Syncing GitHub..."
      : dataSource === "cached"
      ? "GitHub Feed (Cached)"
      : "GitHub Snapshot";

  return (
    <div
      data-purpose="github-contributions-deck"
      className="no-print w-full max-w-5xl mx-auto px-3 sm:px-6 lg:px-8 mt-6 sm:mt-4 md:-mt-12 mb-10 sm:mb-12 relative z-30 domino-item domino-d-deck"
    >
      <div className="gh-heatmap-card rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-white/10 shadow-2xl relative overflow-hidden transition-all duration-300">
        {/* Top Console Header */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 pb-3 border-b border-white/10 mb-3">
          <div className="flex items-center gap-2.5 sm:gap-3 flex-wrap">
            <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/30 px-2.5 sm:px-3 py-1 rounded-full">
              <span
                className={`w-2 h-2 rounded-full ${
                  dataSource === "live"
                    ? "bg-emerald-400 animate-pulse"
                    : dataSource === "loading"
                    ? "bg-amber-400 animate-ping"
                    : "bg-slate-400"
                }`}
              ></span>
              <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400">
                {statusBadgeText}
              </span>
            </div>
            <h3 className="text-sm sm:text-base font-extrabold text-white tracking-tight">
              {displayCount.toLocaleString()} contributions in {periodLabel}
            </h3>
          </div>

          <div className="flex items-center justify-between md:justify-end gap-2 w-full md:w-auto flex-wrap">
            <a
              href={githubUrl || `https://github.com/${username}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[11px] font-mono text-slate-400 hover:text-orange-400 transition-colors flex items-center gap-1.5 mr-1"
              title="View GitHub Profile"
            >
              <span>@{username}</span>
            </a>

            <div className="flex items-center gap-1.5">
              <div className="flex items-center gap-0.5 sm:gap-1 bg-white/5 p-0.5 rounded-lg border border-white/10 text-[10px]">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedYear("last");
                    setSelectedDayText(null);
                  }}
                  className={`px-2 sm:px-2.5 py-1.5 sm:py-1 rounded-md transition cursor-pointer border-none ${
                    selectedYear === "last"
                      ? "bg-orange-600 text-white font-bold"
                      : "text-slate-400 hover:text-white bg-transparent"
                  }`}
                >
                  Last Yr
                </button>
                {availableYears.map((yr) => (
                  <button
                    key={yr}
                    type="button"
                    onClick={() => {
                      setSelectedYear(yr);
                      setSelectedDayText(null);
                    }}
                    className={`px-2 sm:px-2.5 py-1.5 sm:py-1 rounded-md transition cursor-pointer border-none ${
                      selectedYear === yr
                        ? "bg-orange-600 text-white font-bold"
                        : "text-slate-400 hover:text-white bg-transparent"
                    }`}
                  >
                    {yr}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleRefresh}
                disabled={isRefreshing}
                title="Refresh live GitHub data"
                aria-label="Refresh live GitHub data"
                className="w-8 h-8 sm:w-7 sm:h-7 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white flex items-center justify-center text-xs transition cursor-pointer disabled:opacity-50 shrink-0"
              >
                <span className={isRefreshing ? "animate-spin inline-block" : ""}>↻</span>
              </button>
            </div>
          </div>
        </div>

        {/* Real Calendar Matrix Heatmap */}
        <div className="flex md:hidden items-center justify-between text-[10px] font-mono text-slate-500 mb-1">
          <span>Tap a square to inspect</span>
          <span>Swipe →</span>
        </div>
        <div
          className="overflow-x-auto screen-scrollbar py-2 touch-pan-x"
          style={{ WebkitOverflowScrolling: "touch" }}
          onScroll={handleCellLeave}
        >
          <div className="inline-block min-w-[700px]">
            {/* Month Labels */}
            <div className="gh-month-labels relative h-4 ml-8">
              {monthMarkers.map((m, idx) => (
                <span
                  key={`${m.month}-${idx}`}
                  style={{ position: "absolute", left: `${m.leftPx}px` }}
                >
                  {m.month}
                </span>
              ))}
            </div>

            {/* Matrix with Day Labels on Left */}
            <div className="flex items-start gap-2">
              <div className="gh-weekday-labels">
                <span></span>
                <span>Mon</span>
                <span></span>
                <span>Wed</span>
                <span></span>
                <span>Fri</span>
                <span></span>
              </div>

              <div className="gh-grid-matrix">
                {Array.from({ length: leadingSpacers }).map((_, i) => (
                  <div key={`spacer-${i}`} className="w-[10px] h-[10px]" />
                ))}
                {visibleDays.map((day) => {
                  const lvl = typeof day.level === "number" ? Math.min(4, Math.max(0, day.level)) : 0;
                  return (
                    <div
                      key={day.date}
                      className={`gh-cell gh-lvl-${lvl}`}
                      onMouseEnter={(e) => handleCellEnter(e, day)}
                      onMouseLeave={handleCellLeave}
                      onClick={() => handleCellTap(day)}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Legend Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[10px] text-slate-400 pt-2.5 border-t border-white/10 mt-1">
          <span className="font-mono text-slate-400 sm:text-slate-500">
            {selectedDayText
              ? selectedDayText
              : visibleDays.length > 0
              ? `${formatDateLabel(visibleDays[0].date)} — ${formatDateLabel(
                  visibleDays[visibleDays.length - 1].date
                )}`
              : "No activity recorded for this range"}
          </span>
          <div className="flex items-center gap-1.5 self-end sm:self-auto">
            <span>Less</span>
            <div className="gh-cell gh-lvl-0"></div>
            <div className="gh-cell gh-lvl-1"></div>
            <div className="gh-cell gh-lvl-2"></div>
            <div className="gh-cell gh-lvl-3"></div>
            <div className="gh-cell gh-lvl-4"></div>
            <span>More</span>
          </div>
        </div>

        {/* ============================================================== */}
        {/* LIVE RECENT COMMITS FEED (REAL GITHUB COMMITS)                 */}
        {/* ============================================================== */}
        <div className="mt-4 pt-3.5 border-t border-white/10">
          <div className="flex items-center justify-between gap-2 mb-2.5 flex-wrap">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-black uppercase tracking-[0.14em] text-orange-400">
                Recent Commits
              </span>
              {!commitsLoading && commits.length > 0 && (
                <span className="text-[10px] font-mono text-slate-500">
                  • Latest {commits.length} public commits
                </span>
              )}
            </div>
            <a
              href={`https://github.com/${username}?tab=repositories`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[10px] font-mono text-slate-400 hover:text-orange-400 transition-colors"
            >
              All repositories ↗
            </a>
          </div>

          {commitsLoading ? (
            <div className="space-y-2">
              {[0, 1, 2].map((n) => (
                <div
                  key={n}
                  className="h-8 rounded-lg bg-white/[0.03] border border-white/5 animate-pulse"
                />
              ))}
            </div>
          ) : commits.length > 0 ? (
            <ul className="space-y-1.5">
              {commits.map((commit) => (
                <li key={commit.sha}>
                  <a
                    href={commit.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-start sm:items-center justify-between gap-2.5 sm:gap-3 px-3 py-2.5 sm:py-2 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.06] hover:border-orange-500/30 transition-all"
                  >
                    <div className="flex items-start sm:items-center gap-2.5 min-w-0 flex-1">
                      <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-orange-500/15 text-orange-400 border border-orange-500/20 shrink-0 mt-0.5 sm:mt-0">
                        {commit.shortSha}
                      </span>
                      <div className="min-w-0 flex-1">
                        <span className="text-xs text-slate-200 group-hover:text-white font-medium block truncate">
                          {commit.message || "Update repository"}
                        </span>
                        <span className="sm:hidden text-[10px] font-mono text-slate-500 block truncate mt-0.5">
                          {commit.repo.replace(`${username}/`, "")}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 sm:gap-2.5 shrink-0 text-[10px] font-mono pt-0.5 sm:pt-0">
                      <span className="hidden sm:inline-block px-2 py-0.5 rounded bg-white/5 text-slate-400">
                        {commit.repo.replace(`${username}/`, "")}
                      </span>
                      <span className="text-slate-500 group-hover:text-slate-300">
                        {formatRelativeTime(commit.date)}
                      </span>
                      <span className="text-slate-500 group-hover:text-orange-400">↗</span>
                    </div>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <div className="text-xs text-slate-500 font-mono py-2">
              {commitsError
                ? "GitHub API rate limit reached or offline — click ↻ to retry."
                : "No public commits found yet."}
            </div>
          )}
        </div>
      </div>

      {/* Floating Contribution Hover Tooltip */}
      {tooltip && (
        <div
          className="gh-tooltip"
          style={{
            left: `${tooltip.x}px`,
            top: `${tooltip.y}px`,
          }}
        >
          {tooltip.text}
        </div>
      )}
    </div>
  );
}
