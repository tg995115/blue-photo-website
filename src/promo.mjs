import { mountBackground } from "./open-background.mjs";
import { kakaoOpenExternal, pageLanguage } from "./open-link.mjs";
import { slogans } from "./slogans.mjs";
import { trackStoreExit } from "./analytics.mjs";
import { copy } from "./site.mjs";
import { customOffer, parsePromotionCode, planPromotion, promotionAppLink, promotionAndroidIntent,
  promotionDownloadURL, promotionInstallURL, validPromotionCode } from "./promo-link.mjs";

export function mountPromotionPage({ document, window, navigator, background = mountBackground, track = trackStoreExit }) {
  const page = document.querySelector("[data-promotion]");
  if (!page) return;
  const status = page.querySelector("[data-promotion-status]");
  const language = pageLanguage({ pathname: window.location.pathname, language: navigator.language });
  const message = key => page.dataset[`${key}${language === "en" ? "En" : "Ko"}`] ?? page.dataset[key];
  document.documentElement.lang = language;
  for (const node of document.querySelectorAll("[data-ko]")) {
    node.textContent = language === "ko" ? node.dataset.ko : node.dataset.en;
  }
  try {
    background({ document, window, slogans, icon: document.querySelector(".download-icon") });
  } catch {
    // Decoration must never prevent the app handoff.
  }

  const t = copy[language];
  const form = page.querySelector("[data-promotion-form]");
  const input = page.querySelector("[data-promotion-code]");
  let timer = null;
  let attempt = 0;
  let left = false;
  const cancelTimer = () => {
    if (timer !== null) window.clearTimeout(timer);
    timer = null;
  };
  const leaving = () => { left = true; cancelTimer(); };
  document.addEventListener("visibilitychange", leaving);
  window.addEventListener("pagehide", leaving);
  window.addEventListener("blur", leaving);

  const open = (code, preview = false, manual = false) => {
    cancelTimer();
    const generation = ++attempt;
    left = false;
    if (!validPromotionCode(code)) {
      status.textContent = message("invalidCode");
      return;
    }
    let arrival = planPromotion({ code, userAgent: navigator.userAgent, platform: navigator.platform,
      maxTouchPoints: navigator.maxTouchPoints });
    const offer = customOffer(code);
    if (offer) {
      form.hidden = true;
      document.title = page.querySelector("h1").textContent = t.bluewingsOfferTitle;
      if (offer.endsAt) {
        const close = () => {
          status.textContent = t.promoClosed;
          page.querySelector("[data-play-offer]").hidden = true;
          page.querySelector("[data-apple-redeem]").hidden = true;
        };
        const remaining = offer.endsAt - Date.now();
        if (remaining <= 0) return close();
        if (remaining <= 2_147_483_647) window.setTimeout(close, remaining);
      }
      status.textContent = [t.bluewingsOfferLimit, t.bluewingsOfferTerms].join("\n");
      if (arrival.action === "none") {
        status.textContent += "\n" + t.bluewingsOfferMobile;
        return;
      }
      // Apple checks eligibility here, including people who already subscribe.
      if (arrival.action === "apple-redeem" || arrival.action === "kakao-external") {
        const button = page.querySelector("[data-apple-redeem]");
        const openAppStore = () => track("ios", "promo", () =>
          window.location.replace(promotionInstallURL(code, "ios")));
        button.onclick = openAppStore;
        button.hidden = false;
        if (arrival.action === "apple-redeem") {
          if (!preview) openAppStore();
          return;
        }
      }
    }
    if (arrival.action === "play-code") {
      if (offer.playStartsAt && Date.now() < offer.playStartsAt) {
        status.textContent = t[offer.startHint];
        return;
      }
      const guide = page.querySelector("[data-play-offer]");
      guide.querySelector("[data-play-code]").textContent = offer.playCode;
      guide.querySelector("[data-play-hint]").textContent = t[offer.hint];
      guide.hidden = false;
      guide.querySelector("[data-copy]").onclick = async () => {
        const feedback = guide.querySelector("[data-copy-status]");
        try {
          await navigator.clipboard.writeText(offer.playCode);
          feedback.textContent = t.promoCopied;
        } catch {
          feedback.textContent = t.promoCopyFailed;
        }
      };
      const link = guide.querySelector("[data-open-premium]");
      link.href = promotionAndroidIntent(offer.playCode);
      guide.querySelector("[data-store-platform=android]").href = promotionInstallURL(code, "android");
      link.hidden = false;
      return;
    }
    if (manual && arrival.action === "none") arrival = { action: "app-scheme" };
    if (!offer) status.textContent = message(arrival.action === "none" ? "phoneRequired" : "opening");
    if (preview) return;
    const download = promotionDownloadURL(code, page.dataset.downloadPath);
    if (download === null) return;
    if (arrival.action === "android-intent") {
      window.location.replace(promotionAndroidIntent(code, new URL(download, window.location.href).href));
    } else if (arrival.action === "kakao-external") {
      const external = new URL(window.location.href);
      external.search = new URLSearchParams({ code: offer?.code ?? code });
      external.hash = "";
      window.location.replace(kakaoOpenExternal(external.href));
    } else if (arrival.action === "ios-scheme" || arrival.action === "app-scheme") {
      window.location.href = promotionAppLink(code);
      timer = window.setTimeout(() => {
        timer = null;
        if (generation === attempt && !left && !document.hidden) window.location.replace(download);
      }, 1800);
    }
  };
  form?.addEventListener("submit", event => {
    event.preventDefault();
    const code = input?.value.trim() ?? "";
    if (input) input.value = code;
    open(code, false, true);
  });
  const editing = () => { cancelTimer(); attempt += 1; };
  input?.addEventListener("focus", editing);
  input?.addEventListener("input", editing);
  const code = parsePromotionCode(window.location.search);
  if (input && code !== null) input.value = code;
  open(code, new URLSearchParams(window.location.search).get("preview") === "1");
}

if (typeof document !== "undefined" && typeof window !== "undefined")
  mountPromotionPage({ document, window, navigator });
