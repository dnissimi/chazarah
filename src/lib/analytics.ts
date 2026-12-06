// Cloudflare Web Analytics beacon, added by hand on every page.
//
// Why by hand: the beacon Cloudflare Pages injects (and the zone's automatic
// setup) reports to https://cloudflareinsights.com/cdn-cgi/rum, which answered
// 404 / no CORS header for hazara.co.il, so no visit was ever recorded
// (checked 2026-12-06). The site's own /cdn-cgi/rum (served because the zone is
// proxied by Cloudflare) accepts the same report, so `send.to` points there.
// Both automatic injections are switched off so visits are not counted twice.
//
// Site: hazara.co.il in Cloudflare → Analytics & Logs → Web Analytics.
const RUM_TOKEN = '982565019b90422295325d4ee1e12453';

export const analyticsSnippet = `<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token":"${RUM_TOKEN}","send":{"to":"https://hazara.co.il/cdn-cgi/rum"}}'></script>`;
