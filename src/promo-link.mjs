import { ANDROID_PACKAGE, androidIntent } from "./open-link.mjs";
import { detectPlatform, stores } from "./site.mjs";

export const validPromotionCode = (code) => typeof code === "string" && /^[A-Za-z0-9]{1,64}$/.test(code);

const offers = [
  // Play normalized I to 1 and O to 0. Keep the public spelling on Apple's redemption URLs.
  { code: "BLUEWINGSME", playCode: "BLUEW1NGSME", hint: "playOfferHint" },
  { code: "BLUEWINGS1995", playCode: "BLUEW1NGS1995", hint: "play1995Hint", appleHint: "apple1995Hint",
    startHint: "play1995Start", playStartsAt: Date.parse("2027-01-01T18:00:00+09:00"), endsAt: Date.parse("2027-03-01T00:00:00+09:00") },
  { code: "JSDCOMEBACK2027", playCode: "JSDC0MEBACK2027", hint: "playJsdHint", startHint: "playJsdStart",
    playStartsAt: Date.parse("2026-12-29T14:00:00+09:00"), endsAt: Date.parse("2027-01-11T00:00:00+09:00") },
];

export function customOffer(code) {
  const value = code?.toUpperCase();
  return offers.find(offer => offer.code === value || offer.playCode === value);
}

const linkCode = code => customOffer(code)?.code ?? code;

export function parsePromotionCode(search) {
  if (typeof search !== "string" || !/^\?(?:code=[A-Za-z0-9]{1,64}(?:&preview=1)?|preview=1&code=[A-Za-z0-9]{1,64})$/.test(search)) return null;
  return linkCode(new URLSearchParams(search).get("code"));
}

export function promotionAppLink(code) {
  return validPromotionCode(code) ? `bluephoto://app/premium?code=${linkCode(code)}` : null;
}

export function promotionInstallURL(code, platform) {
  if (!validPromotionCode(code)) return null;
  if (platform === "ios") {
    const url = new URL("https://apps.apple.com/redeem");
    url.search = new URLSearchParams({ ctx: "offercodes", id: "6801591787", code: linkCode(code) });
    return url.href;
  }
  if (platform === "android") {
    if (customOffer(code)) return stores.android.url;
    const url = new URL(stores.android.url);
    url.searchParams.set("referrer", new URLSearchParams({ promotion_code: code }).toString());
    return url.href;
  }
  return null;
}

export function promotionDownloadURL(code, downloadPath, platform = null) {
  if (!validPromotionCode(code) || typeof downloadPath !== "string" ||
    !/^\/(?:[A-Za-z0-9_-][A-Za-z0-9._-]*\/)*download\/$/.test(downloadPath) ||
    platform !== null && !Object.hasOwn(stores, platform)) return null;
  if (platform === "android" && customOffer(code)) return `${downloadPath}android/`;
  return `${downloadPath}${platform === null ? "" : `${platform}/`}?code=${linkCode(code)}`;
}

export function promotionAndroidIntent(code, fallback) {
  if (!validPromotionCode(code) || typeof fallback !== "string") return null;
  if (customOffer(code)) return androidIntent("/premium");
  return `intent://app/premium?code=${code}#Intent;scheme=bluephoto;package=${ANDROID_PACKAGE};` +
    `S.browser_fallback_url=${encodeURIComponent(fallback)};end`;
}

export function planPromotion({ code, userAgent = "", platform = "", maxTouchPoints = 0 }) {
  if (!validPromotionCode(code)) return { action: "none" };
  const os = detectPlatform({ userAgent, platform, maxTouchPoints });
  if (os === "android") return { action: customOffer(code) ? "play-code" : "android-intent" };
  if (os === "ios") return /KAKAOTALK/i.test(userAgent)
    ? { action: "kakao-external" }
    : { action: customOffer(code) ? "apple-redeem" : "ios-scheme" };
  return { action: "none" };
}
