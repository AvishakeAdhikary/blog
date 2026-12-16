// Console messages caused by the Giscus comments widget that the blog cannot change:
// - Chromium: giscus.app answers with `Permissions-Policy: interest-cohort=()`, a feature
//   Chromium no longer recognises, and warns about the header.
// - Firefox: the widget creates its frame with allow="clipboard-write" (Chromium needs it to
//   copy from the widget), which Firefox does not support, and warns.
// Each is matched exactly and ignored only when the widget is on the page: any other
// warning, or these on a page without comments, still fails.
const NOISE = [
  /^Error with Permissions-Policy header: Unrecognized feature: 'interest-cohort'\.$/,
  /^\[JavaScript Warning: "Permissions Policy: Skipping unsupported feature name “clipboard-write”\." \{file: "http:\/\/localhost:\d+\/[^"]*_next\/static\/chunks\/[\w-]+\.js" line: \d+\}\]$/,
];

/** `problems` minus the known Giscus warnings, if the page has the widget. */
export async function withoutGiscusNoise(page, problems) {
  if (!(await page.locator("giscus-widget").count())) return problems;
  return problems.filter((p) => !NOISE.some((re) => re.test(p.replace(/^warning: /, ""))));
}

/** For tests/lowspec.mjs's ignoreConsole: these pages may load the widget. */
export const GISCUS_NOISE = NOISE;
