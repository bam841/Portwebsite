const fallbackData = require('../src/github_contributions_fallback.json');

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const username = (req.query && req.query.username) || 'bam841';
  try {
    const response = await fetch(
      `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}`,
      { headers: { 'User-Agent': 'BamPortfolio/2.0 (Vercel-Serverless)' } }
    );
    if (response.ok) {
      const payload = await response.json();
      if (payload && Array.isArray(payload.contributions)) {
        return res.status(200).json({
          ...payload,
          username,
          source: 'live',
          cached_at: new Date().toISOString(),
        });
      }
    }
  } catch (err) {
    // Fall through to bundled fallback
  }

  res.status(200).json({ ...fallbackData, source: 'bundled_fallback' });
};
