// The address of the live site, and what a page says when somebody shares its link. Used by scripts/build-pages.mjs and by
// every walkaround/build-*.mjs. When the site moves to another host or domain, change SITE, then build all pages again.
import { darkPage, darkStyleAttrs } from './dark-css.mjs';
export const SITE = 'https://bahtapae.github.io/aviation-academy/', NAME = 'Aviation Academy';
const esc = (s) => String(s).replace(/&(?!\w+;|#)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// url: the page's own path; pic: the picture in assets/share/ (made by walkaround/capture-share.cjs)
export const shareTags = (url, title, desc, pic, alt) => `<link rel="canonical" href="${SITE}${url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${NAME}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${SITE}${url}">
<meta property="og:image" content="${SITE}assets/share/${pic}.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(alt)}">
<meta name="twitter:card" content="summary_large_image">`;
// a finished lesson page: its share lines go right after its description, with the title and description it already has, then the
// switch for the dark look (assets/theme.js) and the dark colors of its own styles
export function withShare(html, dir, pic) {
  const d = /<meta name="description" content="([^"]*)">\n/.exec(html), t = /<title>([^<]*)<\/title>/.exec(html);
  if (!d || !t) throw new Error(`${dir}: no title or description`);
  return withDark(html.replace(d[0], () => `${d[0]}${shareTags(`${dir}/`, t[1], d[1], pic, t[1])}\n<script src="../assets/theme.js"></script>\n`));
}
// the page's <style> blocks, and the colors its script writes into style="…"
const withDark = (html) => html.split(/(<script\b[\s\S]*?<\/script>)/).map((s, i) => (i % 2 ? darkStyleAttrs(s) : darkStyleAttrs(darkPage(s)))).join('');
