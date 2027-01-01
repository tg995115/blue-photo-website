import { copy, detectPlatform } from "./site.mjs";
import { trackStoreExit } from "./analytics.mjs";
import { customOffer, parsePromotionCode, promotionAndroidIntent, promotionInstallURL } from "./promo-link.mjs";
import { kakaoOpenExternal } from "./open-link.mjs";

export function mountPromoGuide({ document, window, navigator, track = trackStoreExit }) {
  const el = selector => document.querySelector(selector);
  const lang = document.documentElement.lang;
  const t = copy[lang];
  const { location } = window;
  const offer = customOffer(parsePromotionCode(location.search));
  const language = el(".language-link");
  const devices = el(".device-switch");
  const buttons = devices.querySelectorAll("button");
  const platform = detectPlatform(navigator);
  function select(device) {
    for (const button of buttons) {
      const id = button.getAttribute("aria-controls");
      button.setAttribute("aria-pressed", String(id === device));
      document.getElementById(id).hidden = id !== device;
    }
    language.hash = `device-${device}`;
  }
  for (const button of buttons) button.onclick = () => select(button.getAttribute("aria-controls"));
  devices.hidden = false;
  const requested = location.hash.match(/^#device-(ios|android)$/);
  select(requested?.[1] ?? (platform === "android" ? "android" : "ios"));

  const status = el("[data-guide-status]");
  if (!offer) {
    if (location.search) status.textContent = t.promoMissingBody;
    return;
  }
  const linkParams = new URLSearchParams({ code: offer.code });
  if (new URLSearchParams(location.search).get("preview") === "1") linkParams.set("preview", "1");
  language.search = linkParams.toString();
  el("[data-apple-code]").textContent = offer.code;
  if (offer.appleHint) el("[data-apple-hint]").textContent = t[offer.appleHint];
  el("[data-manual]").open = false;
  el("[data-redeem]").onclick = () => {
    const external = platform === "ios" && /KAKAOTALK/i.test(navigator.userAgent);
    if (external) {
      location.assign(kakaoOpenExternal(new URL(`../?code=${offer.code}`, location.href).href));
      return;
    }
    track("ios", "promo", () => location.assign(promotionInstallURL(offer.code, "ios")));
  };
  el("[data-play-code]").textContent = offer.playCode;
  el("[data-premium]").href = promotionAndroidIntent(offer.code);
  el("[data-store-platform=android]").href = promotionInstallURL(offer.code, "android");
  el("[data-copy]").onclick = async () => {
    const feedback = el("[data-copy-status]");
    try {
      await navigator.clipboard.writeText(offer.playCode);
      feedback.textContent = t.promoCopied;
    } catch {
      feedback.textContent = t.promoCopyFailed;
    }
  };

  let timer;
  function refresh() {
    window.clearTimeout(timer);
    const now = Date.now();
    const waiting = Boolean(offer.playStartsAt && now < offer.playStartsAt);
    if (offer.endsAt && now >= offer.endsAt) {
      status.textContent = t.promoClosed;
      devices.hidden = el("#ios").hidden = el("#android").hidden = true;
      return;
    }
    const date = offer.endsAt && new Intl.DateTimeFormat(lang, {
      dateStyle: "long", timeZone: "Asia/Seoul",
    }).format(offer.endsAt - 1);
    status.textContent = !date ? t.bluewingsOfferLimit : lang === "ko"
      ? `${date}까지 (한국 시간) · 수량 한정` : `Through ${date} (KST) · Limited availability`;
    el("[data-apple-offer]").hidden = false;
    el("[data-play-offer]").hidden = waiting;
    el("[data-premium]").hidden = waiting || platform !== "android";
    el("[data-hint]").textContent = t[waiting ? offer.startHint : offer.hint];
    const next = waiting ? offer.playStartsAt : offer.endsAt;
    if (next) timer = window.setTimeout(refresh, Math.min(next - now, 2_147_483_647));
  }
  refresh();
  window.addEventListener("pageshow", refresh);
}

if (typeof document !== "undefined") mountPromoGuide({ document, window, navigator });
