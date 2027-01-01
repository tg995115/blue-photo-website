import test from "node:test";
import assert from "node:assert/strict";
import { mountPromotionPage } from "../src/promo.mjs";
import { mountPromoGuide } from "../src/promo-guide.mjs";
import { parsePromotionCode, planPromotion, promotionAppLink, promotionAndroidIntent,
  promotionInstallURL, promotionDownloadURL } from "../src/promo-link.mjs";
import { slogans } from "../src/slogans.mjs";
import { mountDownloadPage } from "../src/download.mjs";
import { copy, stores } from "../src/site.mjs";

const ios = { userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 27_0) Safari/605.1", language: "ko-KR" };
const android = { userAgent: "Mozilla/5.0 (Linux; Android 16) Chrome/140.0 Mobile Safari/537.36" };

function page({ search = "?code=EXAMPLE", navigator = ios, pathname = "/promo/", background, messages = {} } = {}) {
  const events = { document: new Map(), window: new Map() };
  const visits = [], timers = [], backgrounds = [], cleared = [], tracks = [], install = {};
  const status = { textContent: "" }, icon = {}, heading = {};
  const input = { value: "", listeners: new Map(), addEventListener: (event, handler) => input.listeners.set(event, handler) };
  const form = { addEventListener: (_, handler) => { form.submit = handler; } };
  const copy = {}, feedback = {}, playCode = {}, hint = {}, open = { hidden: true }, redeem = { hidden: true };
  const guide = { hidden: true, querySelector: key =>
    ({ "[data-play-code]": playCode, "[data-play-hint]": hint, "[data-copy]": copy,
       "[data-copy-status]": feedback, "[data-open-premium]": open, "[data-store-platform=android]": install })[key] };
  const translated = { dataset: { ko: "한국어", en: "English" }, textContent: "" };
  const main = { dataset: { opening: "opening", invalidCode: "invalid", phoneRequired: "phone",
    downloadPath: pathname.startsWith("/en/") ? "/en/download/" : "/download/", ...messages },
    querySelector: selector => ({ "[data-promotion-form]": form, "[data-promotion-code]": input,
      "[data-play-offer]": guide, "[data-apple-redeem]": redeem, h1: heading, "[data-promotion-status]": status })[selector] };
  const document = { hidden: false, documentElement: {},
    querySelector: selector => selector === "[data-promotion]" ? main : icon,
    querySelectorAll: () => [translated],
    addEventListener: (event, handler) => events.document.set(event, handler) };
  let href = `https://app.bluewings.photo${pathname}${search}`;
  const location = { search, pathname, replace: value => visits.push(value),
    get href() { return href; }, set href(value) { href = value; visits.push(value); } };
  const window = { location, addEventListener: (event, handler) => events.window.set(event, handler),
    clearTimeout: timer => cleared.push(timer),
    setTimeout: (handler, delay) => { timers.push({ handler, delay }); return timers.length; } };
  mountPromotionPage({ document, window, navigator,
    track: (platform, source, navigate) => { tracks.push({ platform, source }); navigate(); },
    background: background ?? (args => backgrounds.push(args)) });
  return { events, visits, timers, backgrounds, status, document, translated, icon, window, input, form, cleared,
    guide, copy, open, feedback, heading, redeem, playCode, hint, tracks, install };
}

test("legacy links accept one bounded plain code and an optional preview flag", () => {
  for (const search of ["?code=A", `?code=${"Z".repeat(64)}`, "?code=Example09&preview=1", "?preview=1&code=Example09"])
    assert.ok(parsePromotionCode(search), search);
  for (const bad of [null, "", "?code=", `?code=${"A".repeat(65)}`, "?code=한글", "?code=A_A", "?code=A-A",
    "?code=A&code=B", "?code=A&preview=0", "?code=A&preview=1&preview=1", "?code=A&next=https://evil.example",
    "?code=%41", "?%63ode=A", "?code=A+B", "?code=A#x", "?code=A&", "?code=A\n"])
    assert.equal(parsePromotionCode(bad), null, String(bad));
});

test("scheme, package-pinned intent and the existing download page preserve the code", () => {
  assert.equal(promotionAppLink("Example09"), "bluephoto://app/premium?code=Example09");
  const apple = new URL(promotionInstallURL("Example09", "ios"));
  assert.equal(apple.origin + apple.pathname, "https://apps.apple.com/redeem");
  assert.deepEqual([...apple.searchParams], [["ctx", "offercodes"], ["id", "6801591787"], ["code", "Example09"]]);
  const download = promotionDownloadURL("Example09", "/download/");
  assert.equal(download, "/download/?code=Example09");
  assert.equal(promotionDownloadURL("Example09", "/project/en/download/", "ios"), "/project/en/download/ios/?code=Example09");
  for (const path of ["https://evil.example/download/", "//evil.example/download/", "/../download/", "/download/?next=evil"])
    assert.equal(promotionDownloadURL("Example09", path), null);
  const intent = promotionAndroidIntent("Example09", `https://app.bluewings.photo${download}`);
  assert.ok(intent.startsWith("intent://app/premium?code=Example09#Intent;scheme=bluephoto;package=photo.bluewings.suwon;"));
  const fallback = new URL(decodeURIComponent(intent.split("S.browser_fallback_url=")[1].split(";end")[0]));
  assert.equal(fallback.origin + fallback.pathname, "https://app.bluewings.photo/download/");
  assert.equal(fallback.searchParams.get("code"), "Example09");
  for (const invalid of [null, undefined, "", "A&next=evil", "A/../B"])
    for (const builder of [promotionAppLink, promotionAndroidIntent, value => promotionInstallURL(value, "ios")])
      assert.equal(builder(invalid), null);
});

test("platform plans reuse existing iPad detection and Kakao external-browser behavior", () => {
  assert.equal(planPromotion({ code: "A", ...android }).action, "android-intent");
  assert.equal(planPromotion({ code: "A", ...ios }).action, "ios-scheme");
  assert.equal(planPromotion({ code: "A", platform: "MacIntel", maxTouchPoints: 5 }).action, "ios-scheme");
  assert.equal(planPromotion({ code: "A", userAgent: `${ios.userAgent} KAKAOTALK` }).action, "kakao-external");
  for (const userAgent of ["Windows NT 10.0", "facebookexternalhit/1.1", "kakaotalk-scrap/1.0 bot"])
    assert.deepEqual(planPromotion({ code: "A", userAgent }), { action: "none" });
});

test("iOS tries the app, then the existing download page only while the page stays visible", () => {
  const context = page();
  assert.deepEqual(context.visits, ["bluephoto://app/premium?code=EXAMPLE"]);
  assert.equal(context.status.textContent, "opening");
  assert.equal(context.timers[0].delay, 1800);
  context.timers[0].handler();
  assert.equal(context.visits[1], "/download/?code=EXAMPLE");
  for (const event of ["visibilitychange", "pagehide", "blur"]) {
    const hidden = page();
    (event === "visibilitychange" ? hidden.events.document : hidden.events.window).get(event)();
    hidden.timers[0].handler();
    assert.equal(hidden.visits.length, 1, event);
  }
  const hidden = page();
  hidden.document.hidden = true;
  hidden.timers[0].handler();
  assert.equal(hidden.visits.length, 1);
});

test("Android uses the intent's download fallback; Kakao hands the same validated page to the browser", () => {
  const play = page({ navigator: android });
  assert.deepEqual(play.visits, [promotionAndroidIntent("EXAMPLE", "https://app.bluewings.photo/download/?code=EXAMPLE")]);
  assert.equal(play.timers.length, 0);
  const kakao = page({ navigator: { ...ios, userAgent: `${ios.userAgent} KAKAOTALK` } });
  assert.equal(kakao.visits[0], "kakaotalk://web/openExternal?url=" + encodeURIComponent("https://app.bluewings.photo/promo/?code=EXAMPLE"));
});

test("the Play custom code stays on the guide and only campaign tags reach the store", async () => {
  let copied;
  const search = "?code=BlueWingsMe";
  const guide = page({ search, navigator: { ...android, clipboard: { writeText: text => { copied = text; } } } });
  assert.deepEqual(guide.visits, []);
  assert.equal(guide.guide.hidden, false);
  assert.equal(guide.playCode.textContent, "BLUEW1NGSME");
  assert.match(guide.hint.textContent, /1/);
  assert.equal(guide.form.hidden, true);
  assert.equal(guide.open.hidden, false);
  assert.equal(guide.open.href, "intent://app/premium#Intent;scheme=bluephoto;package=photo.bluewings.suwon;" +
    "S.browser_fallback_url=" + encodeURIComponent(guide.install.href) + ";end");
  await guide.copy.onclick();
  assert.equal(copied, "BLUEW1NGSME");
  const fallback = download({ search, navigator: android });
  assert.deepEqual(fallback.visits, [guide.install.href]);
  assert.equal(fallback.anchors[1].href, guide.install.href);
  const noClipboard = page({ search, navigator: { ...android, language: "en" } });
  await noClipboard.copy.onclick();
  assert.match(noClipboard.feedback.textContent, /select and copy/);
  const apple = page({ search });
  assert.equal(apple.guide.hidden, true);
  assert.deepEqual(apple.visits, ["https://apps.apple.com/redeem?ctx=offercodes&id=6801591787&code=BLUEWINGSME"]);
  assert.equal(apple.form.hidden, true);
  assert.equal(apple.timers.length, 0);
  assert.match(download({ search, navigator: ios }).visits[0], /apps\.apple\.com\/redeem\?.*code=BLUEWINGSME$/);
});

test("Bluewings.me shares trial details but only offers the relevant store controls", () => {
  for (const lang of ["ko", "en"]) {
    const search = "?code=BLUEWINGSME&preview=1";
    const apple = page({ search, navigator: { ...ios, language: lang } });
    const play = page({ search, navigator: { ...android, language: lang } });
    const t = copy[lang];
    assert.equal(apple.document.title, t.bluewingsOfferTitle);
    assert.equal(play.document.title, apple.document.title);
    assert.equal(apple.heading.textContent, play.heading.textContent);
    assert.equal(play.status.textContent, [t.bluewingsOfferLimit, t.bluewingsOfferTerms].join("\n"));
    assert.equal(apple.status.textContent, play.status.textContent);
    assert.equal(apple.guide.hidden, true);
    assert.equal(play.guide.hidden, false);
    assert.deepEqual(apple.visits, []);
    assert.deepEqual(play.visits, []);
    assert.equal(play.redeem.hidden, true);
    assert.equal(apple.redeem.hidden, false);
    apple.redeem.onclick();
    assert.deepEqual(apple.visits, [promotionInstallURL("BLUEWINGSME", "ios")]);
  }
});

test("Bluewings.me directs desktop and preview crawlers to a phone without showing a store code", () => {
  for (const userAgent of ["Windows NT", "Mozilla/5.0 (Macintosh)", "Android preview bot"]) {
    for (const language of ["ko", "en"]) {
      const t = copy[language];
      const desktop = page({ search: "?code=BLUEWINGSME", navigator: { userAgent, language } });
      assert.equal(desktop.status.textContent, [t.bluewingsOfferLimit, t.bluewingsOfferTerms, t.bluewingsOfferMobile].join("\n"));
      assert.equal(desktop.guide.hidden, true);
      assert.equal(desktop.redeem.hidden, true);
      assert.equal(desktop.form.hidden, true);
      assert.equal(desktop.copy.onclick, undefined);
      assert.deepEqual(desktop.visits, []);
      assert.equal(desktop.timers.length, 0);
    }
  }
});

test("the numeric Play alias uses the shared Apple code on iOS and only copies the digit on Android", async () => {
  const search = "?code=BLUEW1NGSME";
  let copied;
  const guide = page({ search, navigator: { ...android, clipboard: { writeText: text => { copied = text; } } } });
  assert.deepEqual(guide.visits, []);
  await guide.copy.onclick();
  assert.equal(copied, "BLUEW1NGSME");
  assert.equal(guide.open.href, page({ search: "?code=BLUEWINGSME", navigator: android }).open.href);
  assert.deepEqual(download({ search, navigator: android }).visits, [promotionInstallURL("BLUEWINGSME", "android")]);
  const apple = page({ search });
  const redemption = promotionInstallURL("BLUEWINGSME", "ios");
  assert.deepEqual(apple.visits, [redemption]);
  assert.equal(download({ search, navigator: ios }).visits[0], redemption);
  const manual = page({ search: "" });
  manual.input.value = "bluew1ngsme";
  manual.form.submit({ preventDefault() {} });
  assert.deepEqual(manual.visits, [redemption]);
});

test("Bluewings.me opens Apple directly on iPad and keeps Kakao's external browser handoff", () => {
  const search = "?code=BLUEWINGSME";
  const ipad = page({ search, navigator: { userAgent: "Macintosh", platform: "MacIntel", maxTouchPoints: 5 } });
  const redemption = promotionInstallURL("BLUEWINGSME", "ios");
  assert.deepEqual(ipad.visits, [redemption]);
  const kakao = page({ search, navigator: { ...ios, userAgent: ios.userAgent + " KAKAOTALK" } });
  assert.deepEqual(kakao.visits, ["kakaotalk://web/openExternal?url=" +
    encodeURIComponent("https://app.bluewings.photo/promo/" + search)]);
  kakao.redeem.onclick();
  assert.equal(kakao.visits.at(-1), redemption);
});

test("JSD shows the opening notice only on Android before 2 PM in Korea", t => {
  t.mock.method(Date, "now", () => Date.parse("2026-12-29T04:59:59Z"));
  for (const language of ["ko", "en"]) for (const search of ["?code=JSDCOMEBACK2027", "?code=JSDC0MEBACK2027"]) {
    const play = page({ search, navigator: { ...android, language } });
    assert.equal(play.status.textContent, copy[language].playJsdStart);
    assert.equal(play.guide.hidden, true);
    assert.equal(play.copy.onclick, undefined);
    assert.deepEqual(play.visits, []);
    assert.deepEqual(page({ search }).visits, [promotionInstallURL("JSDCOMEBACK2027", "ios")]);
    assert.equal(page({ search: "?code=BLUEWINGSME", navigator: android }).playCode.textContent, "BLUEW1NGSME");
  }
});

test("JSD uses digit 0 on Play and letter O for Apple redemption and Kakao on iOS", async t => {
  t.mock.method(Date, "now", () => Date.parse("2026-12-29T05:00:00Z"));
  const search = "?code=JSDCOMEBACK2027";
  const alias = "?code=JSDC0MEBACK2027";
  const target = "https://apps.apple.com/redeem?ctx=offercodes&id=6801591787&code=JSDCOMEBACK2027";
  for (const language of ["ko", "en"]) {
    let copied;
    for (const query of [search.toLowerCase(), alias]) {
      const play = page({ search: query, navigator: { ...android, language,
        clipboard: { writeText: text => { copied = text; } } } });
      assert.equal(play.guide.hidden, false);
      assert.equal(play.playCode.textContent, "JSDC0MEBACK2027");
      assert.equal(play.hint.textContent, copy[language].playJsdHint);
      await play.copy.onclick();
      assert.equal(copied, play.playCode.textContent);
      assert.equal(play.open.href, promotionAndroidIntent("JSDCOMEBACK2027"));
      assert.deepEqual(play.visits, []);
      assert.deepEqual(page({ search: query }).visits, [target]);
    }
    const kakao = page({ search: alias, navigator: { userAgent: "iPhone KAKAOTALK", language } });
    assert.deepEqual(kakao.visits, ["kakaotalk://web/openExternal?url=" +
      encodeURIComponent("https://app.bluewings.photo/promo/" + search)]);
    kakao.redeem.onclick();
    assert.equal(kakao.visits.at(-1), target);
    for (const userAgent of ["Windows NT", "kakaotalk-scrap/1.0 bot"]) {
      const desktop = page({ search, navigator: { userAgent, language } });
      assert.ok(desktop.status.textContent.includes(copy[language].bluewingsOfferMobile));
      assert.equal(desktop.guide.hidden, true);
      assert.deepEqual(desktop.visits, []);
    }
  }
  assert.deepEqual(page({ search }).visits, [target]);
  assert.deepEqual(page({ search, navigator: { platform: "MacIntel", maxTouchPoints: 5 } }).visits, [target]);
  assert.deepEqual(page({ search: search + "&preview=1" }).visits, []);
  assert.deepEqual(download({ search, navigator: android }).visits, [promotionInstallURL("JSDCOMEBACK2027", "android")]);
});

test("JSD closes at midnight after January 10 in Korea without closing Bluewings.me", t => {
  const search = "?code=JSDCOMEBACK2027";
  let now = Date.parse("2027-01-10T14:59:59Z");
  t.mock.method(Date, "now", () => now);
  const play = page({ search, navigator: android });
  assert.equal(play.guide.hidden, false);
  assert.equal(play.timers[0].delay, 1000);
  now += 1000;
  play.timers[0].handler();
  assert.equal(play.guide.hidden, true);
  for (const language of ["ko", "en"]) {
    for (const userAgent of [ios.userAgent, "iPhone KAKAOTALK", android.userAgent, "Windows NT"]) {
      const closed = page({ search, navigator: { userAgent, language } });
      assert.equal(closed.status.textContent, copy[language].promoClosed);
      assert.equal(closed.guide.hidden, true);
      assert.equal(closed.redeem.hidden, true);
      assert.equal(closed.copy.onclick, undefined);
      assert.deepEqual(closed.visits, []);
    }
  }
  assert.deepEqual(download({ search }).visits, []);
  assert.equal(page({ search: "?code=BLUEWINGSME", navigator: android }).playCode.textContent, "BLUEW1NGSME");
});

test("preview, malformed links, bots and desktops do not navigate or schedule fallbacks", () => {
  for (const options of [{ search: "?code=A&preview=1" }, { search: "?code=A&next=evil" },
    { search: "" }, { navigator: { userAgent: "Windows NT 10.0" } },
    { navigator: { userAgent: "iPhone bot" } }]) {
    const context = page(options);
    assert.deepEqual(context.visits, []);
    assert.equal(context.timers.length, 0);
  }
  assert.equal(page({ search: "" }).status.textContent, "invalid");
  assert.equal(page({ navigator: { userAgent: "Windows NT" } }).status.textContent, "phone");
});

test("the original background receives its unchanged slogans and icon; decoration failure does not block navigation", () => {
  const context = page({ pathname: "/en/promo/" });
  assert.equal(context.backgrounds[0].slogans, slogans);
  assert.equal(context.backgrounds[0].icon, context.icon);
  assert.equal(context.document.documentElement.lang, "en");
  assert.equal(context.translated.textContent, "English");
  const failure = page({ background: () => { throw new Error("decoration unavailable"); } });
  assert.deepEqual(failure.visits, ["bluephoto://app/premium?code=EXAMPLE"]);
});

test("status language follows the shared link's browser language and the explicit English route", () => {
  const messages = { openingKo: "열기", openingEn: "Open", invalidCodeKo: "잘못됨", invalidCodeEn: "Invalid",
    phoneRequiredKo: "휴대폰", phoneRequiredEn: "Phone" };
  assert.equal(page({ navigator: { ...ios, language: "en-US" }, messages }).status.textContent, "Open");
  assert.equal(page({ pathname: "/en/promo/", messages }).status.textContent, "Open");
  assert.equal(page({ messages }).status.textContent, "열기");
  assert.equal(page({ search: "", pathname: "/en/promo/", messages }).status.textContent, "Invalid");
  assert.equal(page({ navigator: { userAgent: "Windows NT", language: "en" }, messages }).status.textContent, "Phone");
});

test("manual submit validates and opens the current code, replacing the prior timer", () => {
  const context = page();
  assert.equal(context.input.value, "EXAMPLE");
  context.input.value = "SECOND";
  let prevented = false;
  context.form.submit({ preventDefault: () => { prevented = true; } });
  assert.ok(prevented);
  assert.deepEqual(context.visits, ["bluephoto://app/premium?code=EXAMPLE", "bluephoto://app/premium?code=SECOND"]);
  assert.deepEqual(context.cleared, [1]);
  context.timers[0].handler();
  assert.equal(context.visits.length, 2, "a stale timer cannot send the original code");
  context.timers[1].handler();
  assert.equal(context.visits[2], "/download/?code=SECOND");
  context.input.value = "BAD CODE";
  context.form.submit({ preventDefault() {} });
  assert.equal(context.status.textContent, "invalid");
  assert.equal(context.visits.length, 3);
});

test("manual retry after departure resets the fallback and English download route", () => {
  const context = page({ pathname: "/en/promo/" });
  context.events.window.get("blur")();
  context.form.submit({ preventDefault() {} });
  context.timers[1].handler();
  assert.equal(context.visits.at(-1), "/en/download/?code=EXAMPLE");
});

test("focusing or editing the code cancels the old automatic download fallback", () => {
  for (const event of ["focus", "input"]) {
    const context = page();
    context.input.listeners.get(event)();
    assert.deepEqual(context.cleared, [1]);
    context.timers[0].handler();
    assert.deepEqual(context.visits, ["bluephoto://app/premium?code=EXAMPLE"]);
    context.input.value = "  SECOND\n";
    context.form.submit({ preventDefault() {} });
    assert.equal(context.input.value, "SECOND");
    context.timers[1].handler();
    assert.equal(context.visits.at(-1), "/download/?code=SECOND");
  }
});

test("explicit manual submission on desktop attempts the app and then the existing download chooser", () => {
  const context = page({ search: "?code=EXAMPLE&preview=1", navigator: { userAgent: "Windows NT 10.0" } });
  assert.deepEqual(context.visits, []);
  context.form.submit({ preventDefault() {} });
  assert.deepEqual(context.visits, ["bluephoto://app/premium?code=EXAMPLE"]);
  assert.equal(context.status.textContent, "opening");
  context.timers[0].handler();
  assert.equal(context.visits[1], "/download/?code=EXAMPLE");
});

function download({ search = "", requested = "auto", navigator = ios, lang = "ko" } = {}) {
  const visits = [], tracks = [];
  const anchors = Object.entries(stores).map(([key, store]) => ({ dataset: { storePlatform: key }, href: store.url }));
  const document = { documentElement: { lang }, querySelector: selector =>
    selector === "[data-download-platform]" ? { dataset: { downloadPlatform: requested,
      downloadPath: lang === "en" ? "/project/en/download/" : "/download/" } } : {},
    querySelectorAll: () => anchors };
  mountDownloadPage({ document, navigator, window: { location: { search, replace: url => visits.push(url) } },
    track: (platform, source, navigate) => { tracks.push({ platform, source }); navigate(); } });
  return { visits, tracks, anchors };
}

test("download forwards validated codes to official fixed stores and keeps manual badge hrefs internal", () => {
  for (const [requested, navigator] of [["ios", ios], ["android", android]]) {
    const context = download({ search: "?code=EXAMPLE", requested, navigator });
    assert.deepEqual(context.visits, [promotionInstallURL("EXAMPLE", requested)]);
    assert.deepEqual(context.tracks, [{ platform: requested, source: "download_auto" }]);
    assert.equal(context.anchors[0].href, "/download/ios/?code=EXAMPLE");
    assert.equal(context.anchors[1].href, "/download/android/?code=EXAMPLE");
    assert.equal(context.anchors[2].href, stores.windows.url);
  }
  const google = new URL(promotionInstallURL("EXAMPLE", "android"));
  assert.equal(google.origin + google.pathname, "https://play.google.com/store/apps/details");
  assert.equal(google.searchParams.get("id"), "photo.bluewings.suwon");
  assert.equal(google.searchParams.get("referrer"), "promotion_code=EXAMPLE");
  const chooser = download({ search: "?code=EXAMPLE&preview=1", lang: "en" });
  assert.deepEqual(chooser.visits, []);
  assert.equal(chooser.anchors[1].href, "/project/en/download/android/?code=EXAMPLE");
});

test("ordinary or malformed-code downloads keep their fixed-store behavior, including preview and crawler guards", () => {
  for (const search of ["", "?code=BAD+CODE", "?code=A&code=B", "?url=https://evil.example"])
    assert.deepEqual(download({ search, navigator: android }).visits, [stores.android.url]);
  for (const requested of Object.keys(stores))
    assert.deepEqual(download({ requested }).visits, [stores[requested].url]);
  assert.deepEqual(download({ search: "?preview=1", requested: "ios" }).visits, []);
  assert.deepEqual(download({ requested: "ios", navigator: { userAgent: "Googlebot" } }).visits, []);
  assert.deepEqual(download({ requested: "__proto__" }).visits, []);
});

function promoGuide(userAgent, search = "?code=JSDCOMEBACK2027", lang = "ko") {
  const visits = [], copied = [], tracks = [];
  const location = new URL("https://app.bluewings.photo/promo/guide/" + search);
  location.assign = url => visits.push(url);
  const buttons = ["ios", "android"].map(id => ({ getAttribute: () => id, setAttribute() {} }));
  const nodes = {
    ".device-switch": { querySelectorAll: () => buttons },
    ".language-link": new URL("https://app.bluewings.photo/en/promo/guide/"),
    "[data-apple-offer]": { hidden: true }, "[data-play-offer]": { hidden: true },
  };
  const find = id => nodes[id] ??= {};
  mountPromoGuide({
    track: (platform, source, navigate) => { tracks.push({ platform, source }); navigate(); },
    document: { documentElement: { lang }, querySelector: find, getElementById: id => find("#" + id) },
    window: { location, setTimeout() {}, clearTimeout() {}, addEventListener() {} },
    navigator: { userAgent, clipboard: { writeText: async text => copied.push(text) } },
  });
  return { visits, copied, buttons, find, tracks };
}

test("the shared guide waits for a tap and keeps the public code across device and language changes", async t => {
  t.mock.method(Date, "now", () => Date.parse("2027-01-10T14:59:59Z"));
  const { visits, copied, buttons, find } = promoGuide(android.userAgent, "?code=JSDC0MEBACK2027");
  assert.deepEqual(visits, []);
  assert.equal(find("#ios").hidden, true);
  assert.equal(find("#android").hidden, false);
  assert.match(find("[data-guide-status]").textContent, /2027년 1월 10일/);
  await find("[data-copy]").onclick();
  assert.deepEqual(copied, ["JSDC0MEBACK2027"]);
  assert.equal(find("[data-premium]").hidden, false);
  buttons[0].onclick();
  assert.equal(find("#ios").hidden, false);
  assert.equal(find("#android").hidden, true);
  assert.equal(find(".language-link").href, "https://app.bluewings.photo/en/promo/guide/?code=JSDCOMEBACK2027#device-ios");
  find("[data-redeem]").onclick();
  assert.deepEqual(visits, [promotionInstallURL("JSDCOMEBACK2027", "ios")]);

  const kakao = promoGuide(ios.userAgent + " KAKAOTALK");
  assert.deepEqual(kakao.visits, []);
  kakao.find("[data-redeem]").onclick();
  assert.deepEqual(kakao.tracks, []);
  assert.equal(new URL(kakao.visits[0]).searchParams.get("url"), "https://app.bluewings.photo/promo/?code=JSDCOMEBACK2027");
});

test("guide withholds campaign actions before Play opens, after closing and for unknown codes", t => {
  let now = Date.parse("2026-12-29T04:59:59Z");
  t.mock.method(Date, "now", () => now);
  const waiting = promoGuide(android.userAgent, undefined, "en");
  assert.equal(waiting.find("[data-play-offer]").hidden, true);
  assert.equal(waiting.find("[data-premium]").hidden, true);
  assert.equal(waiting.find("[data-hint]").textContent, copy.en.playJsdStart);
  assert.equal(waiting.find("[data-apple-offer]").hidden, false);
  now = Date.parse("2027-01-10T15:00:00Z");
  const closed = promoGuide(ios.userAgent);
  assert.equal(closed.find("[data-guide-status]").textContent, copy.ko.promoClosed);
  for (const key of [".device-switch", "#ios", "#android"]) assert.equal(closed.find(key).hidden, true);
  for (const search of ["", "?code=UNKNOWN", "?code=BLUEWINGSME&code=JSDCOMEBACK2027"]) {
    const invalid = promoGuide(android.userAgent, search);
    assert.equal(invalid.find("[data-apple-offer]").hidden, true);
    assert.equal(invalid.find("[data-play-offer]").hidden, true);
    assert.equal(invalid.find(".language-link").search, "");
  }
});

test("청백적 handles both spellings and opens Play at 6 PM KST without delaying Apple", async t => {
  let now = Date.parse("2027-01-01T08:59:59.999Z");
  t.mock.method(Date, "now", () => now);
  const target = "https://apps.apple.com/redeem?ctx=offercodes&id=6801591787&code=BLUEWINGS1995";
  for (const language of ["ko", "en"]) {
    const search = "?code=bluewings1995";
    const waiting = promoGuide(android.userAgent, search, language);
    assert.equal(waiting.find("[data-hint]").textContent, copy[language].play1995Start);
    assert.equal(waiting.find("[data-play-offer]").hidden, true);
    assert.equal(waiting.find("[data-premium]").hidden, true);
    assert.equal(waiting.find("[data-apple-hint]").textContent, copy[language].appleCommunityHint);
    assert.equal(page({ search, navigator: { ...android, language } }).status.textContent, copy[language].play1995Start);
    assert.deepEqual(page({ search }).visits, [target]);
  }
  now += 1;
  for (const search of ["?code=bluewings1995", "?code=BLUEW1NGS1995"]) {
    const guide = promoGuide(android.userAgent, search);
    assert.deepEqual(guide.visits, []);
    assert.match(guide.find("[data-guide-status]").textContent, /2027년 2월 28일/);
    assert.equal(guide.find("[data-play-offer]").hidden, false);
    assert.equal(guide.find("[data-hint]").textContent, copy.ko.play1995Hint);
    await guide.find("[data-copy]").onclick();
    assert.deepEqual(guide.copied, ["BLUEW1NGS1995"]);
    assert.equal(page({ search, navigator: android }).playCode.textContent, "BLUEW1NGS1995");
    assert.equal(guide.find("[data-apple-code]").textContent, "BLUEWINGS1995");
    guide.find("[data-redeem]").onclick();
    assert.deepEqual(guide.visits, [target]);
    assert.deepEqual(download({ search, navigator: android }).visits, [promotionInstallURL("BLUEWINGS1995", "android")]);
  }
});

test("Instagram opens the Apple offer immediately and copies the exact Play code from 9 PM KST", async t => {
  let now = Date.parse("2027-01-01T11:59:59.999Z");
  t.mock.method(Date, "now", () => now);
  const search = "?code=Bluephoto2027&utm_source=ig&utm_content=link_in_bio&fbclid=click-id&igsh=abc%3D";
  const target = "https://apps.apple.com/redeem?ctx=offercodes&id=6801591787&code=BLUEPHOTO2027";
  for (const lang of ["ko", "en"]) {
    const guide = promoGuide(ios.userAgent + " Instagram", search, lang);
    assert.deepEqual(guide.visits, []);
    assert.equal(guide.find("[data-apple-hint]").textContent, copy[lang].appleCommunityHint);
    assert.equal(guide.find("[data-apple-code]").textContent, "BLUEPHOTO2027");
    assert.equal(guide.find(".language-link").search, "?code=BLUEPHOTO2027");
    guide.find("[data-redeem]").onclick();
    assert.deepEqual(guide.visits, [target]);
    const waiting = promoGuide(android.userAgent + " Instagram", search, lang);
    assert.equal(waiting.find("[data-hint]").textContent, copy[lang].playInstagramStart);
    assert.equal(waiting.find("[data-play-offer]").hidden, true);
    assert.equal(waiting.find("[data-premium]").hidden, true);
  }
  now++;
  for (const query of [search, "?code=BLUEPH0T02027"]) {
    const guide = promoGuide(android.userAgent + " Instagram", query);
    assert.equal(guide.find("#android").hidden, false);
    assert.equal(guide.find("[data-play-offer]").hidden, false);
    assert.equal(guide.find("[data-hint]").textContent, copy.ko.playInstagramHint);
    await guide.find("[data-copy]").onclick();
    assert.deepEqual(guide.copied, ["BLUEPH0T02027"]);
    assert.equal(page({ search: query, navigator: android }).playCode.textContent, "BLUEPH0T02027");
    assert.deepEqual(page({ search: query }).visits, [target]);
    assert.doesNotMatch(guide.find("[data-store-platform=android]").href, /fbclid|igsh|click-id|link_in_bio/);
  }
  for (const extra of ["&code=OTHER", "&fbclid=second", "&next=evil", "&igshid=bad%26key"])
    assert.equal(parsePromotionCode(search + extra), null);
  assert.equal(parsePromotionCode("?code=UNKNOWN&fbclid=abc"), null);
});

for (const search of ["?code=bluewings1995", "?code=Bluephoto2027"]) {
  test(`${search} guide, direct links and downloads close at midnight on March 1 KST`, t => {
    let now = Date.parse("2027-02-28T14:59:59.999Z");
    t.mock.method(Date, "now", () => now);
    assert.equal(page({ search, navigator: android }).guide.hidden, false);
    now += 1;
    for (const navigator of [ios, android]) {
      const guide = promoGuide(navigator.userAgent, search);
      assert.equal(guide.find("[data-guide-status]").textContent, copy.ko.promoClosed);
      assert.equal(guide.find(".device-switch").hidden, true);
      assert.deepEqual(page({ search, navigator }).visits, []);
      assert.deepEqual(download({ search, navigator }).visits, []);
    }
  });
}

test("community installation buttons, Android fallback and download routes agree on the Play referrer", t => {
  t.mock.method(Date, "now", () => Date.parse("2027-01-02T00:00:00Z"));
  for (const [code, alias, source, id] of [
    ["JSDCOMEBACK2027", "JSDC0MEBACK2027", "jsd", "bp27_jsd"],
    ["BLUEWINGSME", "BLUEW1NGSME", "subeulmi", "bp27_sbm"],
    ["BLUEWINGS1995", "BLUEW1NGS1995", "cheongbaekjeok", "bp27_cbj"],
    ["BLUEPHOTO2027", "BLUEPH0T02027", "junki_instagram", "bp27_ig"],
  ]) {
    const search = "?code=" + alias.toLowerCase();
    const direct = page({ search, navigator: android });
    const guide = promoGuide(android.userAgent, "?code=" + code);
    const play = new URL(direct.install.href);
    const referral = new URLSearchParams(play.searchParams.get("referrer"));
    assert.deepEqual(Object.fromEntries(referral), {
      utm_source: source, utm_medium: "referral", utm_campaign: "premium_2027_" + source, utm_id: id,
    });
    play.searchParams.delete("referrer");
    assert.equal(play.href, stores.android.url);
    assert.equal(guide.find("[data-store-platform=android]").href, direct.install.href);
    assert.equal(guide.find("[data-premium]").href, direct.open.href);
    assert.equal(decodeURIComponent(direct.open.href.split("browser_fallback_url=")[1].split(";")[0]), direct.install.href);
    const chooser = download({ search, navigator: android });
    const manual = download({ search, requested: "android" });
    assert.deepEqual(chooser.visits, [direct.install.href]);
    assert.equal(chooser.anchors[1].href, direct.install.href);
    assert.equal(manual.anchors[1].href, direct.install.href);
  }
});

test("Apple offer handoffs count one store exit, including after the Kakao browser handoff", t => {
  t.mock.method(Date, "now", () => Date.parse("2027-01-02T00:00:00Z"));
  const search = "?code=JSDCOMEBACK2027";
  const exit = [{ platform: "ios", source: "promo" }];
  assert.deepEqual(page({ search }).tracks, exit);
  assert.deepEqual(page({ search: search + "&preview=1" }).tracks, []);
  const preview = promoGuide(ios.userAgent, search + "&preview=1");
  assert.equal(preview.find(".language-link").search, search + "&preview=1");
  const kakao = page({ search, navigator: { userAgent: "iPhone KAKAOTALK" } });
  assert.deepEqual(kakao.tracks, []);
  const guide = promoGuide(ios.userAgent, search);
  assert.deepEqual(guide.tracks, []);
  guide.find("[data-redeem]").onclick();
  assert.deepEqual(guide.tracks, exit);
  assert.equal(guide.visits[0], "https://apps.apple.com/redeem?ctx=offercodes&id=6801591787&code=JSDCOMEBACK2027");
});

test("community links tolerate common UTM tags without accepting ambiguous or arbitrary redirects", () => {
  assert.equal(parsePromotionCode("?utm_source=chat&code=JSDC0MEBACK2027&utm_campaign=example&preview=1"), "JSDCOMEBACK2027");
  for (const search of ["?code=EXAMPLE&utm_medium=other", "?code=BLUEWINGSME&utm_source=a&utm_source=b",
    "?code=BLUEWINGSME&utm_source=x&next=evil", "?code=BLUEWINGSME&utm_source=x&code=JSDCOMEBACK2027",
    "?utm_source=chat", "?code=BLUEWINGSME&utm_id=bad%26key", "?preview=1"]) {
    assert.equal(parsePromotionCode(search), null);
  }
});
