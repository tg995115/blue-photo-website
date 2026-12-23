import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import {
  androidIntent,
  appLink,
  kakaoOpenExternal,
  pageLanguage,
  parseMemoryId,
  parseOpenPath,
  planOpen,
} from "../src/open-link.mjs";
import { buildRows, glowFor } from "../src/open-background.mjs";
import { slogans } from "../src/slogans.mjs";
import { stores } from "../src/site.mjs";

const ANDROID_CHROME =
  "Mozilla/5.0 (Linux; Android 16; Pixel 10 Pro) AppleWebKit/537.36 Chrome/140.0 Mobile Safari/537.36";
const IPHONE_SAFARI =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 27_0 like Mac OS X) AppleWebKit/605.1.15 Version/27.0 Mobile/15E148 Safari/604.1";
const IPHONE_KAKAO = `${IPHONE_SAFARI} KAKAOTALK 11.0.0`;
const ANDROID_KAKAO = `${ANDROID_CHROME} KAKAOTALK/11.0.0`;
const DESKTOP = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/140.0 Safari/537.36";

test("only a well-formed Memory card id is accepted from the address", () => {
  assert.equal(parseMemoryId("?m=memory_1110_2019"), "memory_1110_2019");
  assert.equal(parseMemoryId("?m=memory_0229_2024&utm=x"), "memory_0229_2024");
  for (const bad of ["", "?m=", "?m=memory_1302_2019", "?m=memory_1100_2019", "?m=memory_1110_19",
    "?m=MEMORY_1110_2019", "?m=memory_1110_2019%00", "?m=https://evil.example", "?m=memory_1110_2019/../x",
    "?m=memory_1110_2019&m=other", "?x=memory_1110_2019"]) {
    // A repeated parameter resolves to its first value, which is validated like any other.
    if (bad === "?m=memory_1110_2019&m=other") assert.equal(parseMemoryId(bad), "memory_1110_2019");
    else assert.equal(parseMemoryId(bad), null, bad);
  }
});

test("a replay shared after match week opens its permanent card on both platforms", () => {
  const id = "replay_20161203_0123456789abcdef";
  const path = parseOpenPath("?m=" + id);
  assert.equal(appLink(path), "bluephoto://app/collections/memory/" + id);
  assert.ok(androidIntent(path).startsWith("intent://app/collections/memory/" + id + "#Intent;"));
  for (const suffix of ["/foo", "%00", "%23Intent", "a", "&q=photo"]) {
    assert.equal(parseOpenPath("?m=" + id + suffix), null);
  }
  assert.equal(parseMemoryId("?m=" + id.slice(0, -1)), null);
});

test("app links and intents carry only the validated id and the fixed store destination", () => {
  assert.equal(appLink(parseOpenPath("?m=memory_1110_2019")), "bluephoto://app/collections/memory/memory_1110_2019");
  const intent = androidIntent(parseOpenPath("?m=memory_1110_2019"));
  assert.ok(intent.startsWith("intent://app/collections/memory/memory_1110_2019#Intent;scheme=bluephoto;package=photo.bluewings.suwon;"));
  assert.ok(intent.endsWith(`S.browser_fallback_url=${encodeURIComponent(stores.android.url)};end`));
  assert.equal(kakaoOpenExternal("https://app.bluewings.photo/open/?m=memory_1110_2019"),
    "kakaotalk://web/openExternal?url=https%3A%2F%2Fapp.bluewings.photo%2Fopen%2F%3Fm%3Dmemory_1110_2019");
});

test("arrival plan: Android opens the intent, iOS tries the scheme then the App Store, KakaoTalk escapes first", () => {
  const path = parseOpenPath("?m=memory_1110_2019");
  assert.deepEqual(planOpen({ path, userAgent: ANDROID_CHROME }), { action: "android-intent" });
  assert.deepEqual(planOpen({ path, userAgent: ANDROID_KAKAO }), { action: "android-intent" });
  assert.deepEqual(planOpen({ path, userAgent: IPHONE_SAFARI }), { action: "ios-scheme", fallback: stores.ios.url });
  assert.deepEqual(planOpen({ path, userAgent: IPHONE_KAKAO }), { action: "kakao-external" });
  assert.deepEqual(planOpen({ path, userAgent: "Mozilla/5.0 (Macintosh)", platform: "MacIntel", maxTouchPoints: 5 }),
    { action: "ios-scheme", fallback: stores.ios.url }, "iPadOS reports itself as a Mac with touch");
});

test("crawlers, desktop browsers and malformed links never navigate on their own", () => {
  const path = parseOpenPath("?m=memory_1110_2019");
  assert.deepEqual(planOpen({ path, userAgent: DESKTOP }), { action: "none" });
  assert.deepEqual(planOpen({ path, userAgent: "kakaotalk-scrap/1.0 bot" }), { action: "none" });
  assert.deepEqual(planOpen({ path, userAgent: "facebookexternalhit/1.1" }), { action: "none" });
  assert.deepEqual(planOpen({ path: null, userAgent: ANDROID_CHROME }), { action: "none" });
  assert.deepEqual(planOpen({ path: null, userAgent: IPHONE_SAFARI }), { action: "none" });
});

test("the built page is static, bilingual, not indexed and keeps both buttons", async () => {
  const html = await readFile(new URL("../dist/open/index.html", import.meta.url), "utf8");
  assert.match(html, /name="robots" content="noindex"/);
  assert.match(html, /data-open-app/);
  assert.match(html, /data-store/);
  assert.match(html, /src="\/assets\/open\.js"/);
  assert.match(html, /data-ko="앱에서 열기" data-en="Open in app"/);
  const script = await readFile(new URL("../dist/assets/open.js", import.meta.url), "utf8");
  assert.ok(script.length > 200);
  assert.ok(!/gtag|dataLayer/.test(script), "the open script itself sends no events");
});

test("the shared link's preview is small: a short title and description, no image", async () => {
  for (const path of ["open", "en/open"]) {
    const html = await readFile(new URL(`../dist/${path}/index.html`, import.meta.url), "utf8");
    assert.ok(!/og:image|twitter:image/.test(html), path);
    const title = html.match(/<meta property="og:title" content="([^"]*)"/)?.[1];
    const description = html.match(/<meta property="og:description" content="([^"]*)"/)?.[1];
    assert.ok(title && title.length < 30, `${path}: ${title}`);
    assert.ok(description && description.length < 80, `${path}: ${description}`);
  }
  const ko = await readFile(new URL("../dist/open/index.html", import.meta.url), "utf8");
  assert.match(ko, /og:title" content="Blue Photo 앱으로 이동"/);
  assert.match(ko, /og:description" content="앱이 있으면 바로 열리고, 없으면 스토어로 이동합니다\."/);
  assert.ok(!/<header|<footer|skip-link/.test(ko), "a redirect page has no site navigation");
});

test("the page tells a visitor whose older app opened without the card to update", async () => {
  for (const [path, phrase] of [["open", "최신 버전으로 업데이트"], ["en/open", "Update Blue Photo to the latest version"]]) {
    const html = await readFile(new URL(`../dist/${path}/index.html`, import.meta.url), "utf8");
    assert.ok(html.includes(phrase), path);
    assert.match(html, /data-store/, "the store button stays, labelled for both getting and updating");
  }
});

test("the English route is always English and the shared link follows the browser language", () => {
  assert.equal(pageLanguage({ pathname: "/en/open/", language: "ko-KR" }), "en");
  assert.equal(pageLanguage({ pathname: "/en/open", language: "" }), "en");
  assert.equal(pageLanguage({ pathname: "/open/", language: "ko-KR" }), "ko");
  assert.equal(pageLanguage({ pathname: "/open/", language: "en-US" }), "en");
  assert.equal(pageLanguage({ pathname: "/open/", language: "" }), "ko");
  assert.equal(pageLanguage({ pathname: "/english/open/", language: "ko" }), "ko", "only the /en/ prefix counts");
});

test("the supporter slogans are the confirmed short shouts, nothing else", () => {
  assert.deepEqual(slogans, ["우리에겐 승리뿐이다", "나의 수원", "수원 언제나 우린 너와 함께해", "수원 블루윙", "힘을 내라, 수원"]);
  for (const slogan of slogans) {
    assert.ok(slogan.length >= 3 && slogan.length <= 20, slogan);
    assert.match(slogan, /^[가-힣 ,]+$/, "plain Korean words and a comma only: no markup, digits or other punctuation");
  }
  for (const excluded of ["이겨라 블루윙", "수원 삼성", "수원 골", "2, 3, 4 수원", "트리콜로", "프렌테", "KEEP THE FAITH"]) {
    assert.ok(!slogans.includes(excluded) && !slogans.some((slogan) => slogan.includes("프렌테")), excluded);
  }
});

test("the slogans live only in the background: the body carries no slogan line and the script has the list", async () => {
  for (const path of ["open", "en/open"]) {
    const html = await readFile(new URL(`../dist/${path}/index.html`, import.meta.url), "utf8");
    assert.ok(!/data-slogan|open-slogan/.test(html), path);
    assert.ok(slogans.every((slogan) => !html.includes(slogan)), "no slogan text in the page body");
  }
  const script = await readFile(new URL("../dist/assets/open.js", import.meta.url), "utf8");
  // The bundler writes non-ASCII characters as \uXXXX escapes, which the browser reads back as the same text.
  const escaped = (text) => [...text].map((c) => (c.charCodeAt(0) > 127 ? `\\u${c.charCodeAt(0).toString(16).toUpperCase().padStart(4, "0")}` : c)).join("");
  assert.ok(slogans.every((slogan) => script.includes(escaped(slogan))));
});

test("background rows repeat the slogans, rotate between rows and always cover the width", () => {
  const rows = buildRows(slogans, 9, 6);
  assert.equal(rows.length, 9);
  for (const row of rows) {
    assert.equal(row.length, 6);
    assert.ok(row.every((word) => slogans.includes(word)));
  }
  assert.notEqual(rows[0][0], rows[1][0], "neighbouring rows start with different shouts");
  assert.deepEqual(rows[0], rows[slogans.length], "rotation repeats after one full cycle");
  const widest = Math.max(...rows.map((row) => row.join("").length));
  assert.ok(widest >= 30, "a half row is long enough to span a phone screen at the largest size");
});

test("pointer glow is smooth, bounded and zero when there is no pointer or it is far away", () => {
  assert.equal(glowFor(100, null, 200), 0);
  assert.equal(glowFor(100, 100, 200), 1);
  assert.equal(glowFor(100, 400, 200), 0);
  assert.equal(glowFor(100, 300, 200), 0, "exactly at the radius is dark");
  let last = 1;
  for (let distance = 0; distance <= 200; distance += 10) {
    const value = glowFor(100, 100 + distance, 200);
    assert.ok(value >= 0 && value <= 1 && value <= last, `monotonic at ${distance}`);
    last = value;
  }
  assert.equal(glowFor(100, 100, 0), 0, "a zero radius never glows");
});

test("the stylesheet keeps the background decorative, drifting, and still for reduced motion", async () => {
  const css = await readFile(new URL("../dist/assets/site.css", import.meta.url), "utf8");
  assert.match(css, /\.open-bg\s*\{[^}]*pointer-events:\s*none/);
  assert.match(css, /@keyframes open-drift/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)\s*\{[^@]*\.open-bg-row\s*\{[^}]*animation:\s*none/);
  assert.match(css, /\[data-open-page\] > \.button:not\(\.primary\)\s*\{[^}]*background:\s*#fff/, "buttons stay legible over the rows");
});

test("a failure in the decorative background cannot stop the app from opening", async () => {
  const source = await readFile(new URL("../src/open.mjs", import.meta.url), "utf8");
  const mount = source.indexOf("mountBackground({");
  const plan = source.indexOf("const plan = planOpen(");
  assert.ok(mount > 0 && plan > mount, "the background is set up before the redirect is planned");
  const between = source.slice(source.lastIndexOf("try {", mount), plan);
  assert.match(between, /try \{[\s\S]*mountBackground\(\{[\s\S]*\} catch \{/, "wrapped so any error is swallowed");
});


test("photo and global search links preserve only the exact public destination", () => {
  const id = "photo_" + "a".repeat(32);
  assert.equal(appLink(parseOpenPath("?p=" + id)), "bluephoto://app/photos/" + id);
  const query = "염기훈 & 성남";
  const path = parseOpenPath("?" + new URLSearchParams({ q: query }));
  assert.equal(appLink(path), "bluephoto://app/search?q=" + encodeURIComponent(query));
  assert.ok(androidIntent(path).startsWith("intent://app" + path + "#Intent;"));
  for (const bad of ["?p=other", "?q=x", "?q=a%00b", "?q=성남&kind=PLAYER",
    "?p=" + id + "&q=성남", "?q=서울&q=성남", "?q=" + "a".repeat(121)]) {
    assert.equal(parseOpenPath(bad), null);
  }
});
