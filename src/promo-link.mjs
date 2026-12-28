import { ANDROID_PACKAGE, androidIntent } from "./open-link.mjs";
import { detectPlatform, stores } from "./site.mjs";

export const validPromotionCode = (code) => typeof code === "string" && /^[A-Za-z0-9]{1,64}$/.test(code);

// The shared link and Apple use I. Google Play saved the checkout code with a digit 1.
const sharedCode = "BLUEWINGSME";
export const playCustomCode = "BLUEW1NGSME";
export const isBluewingsOffer = code => [sharedCode, playCustomCode].includes(code.toUpperCase());
const linkCode = code => isBluewingsOffer(code) ? sharedCode : code;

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
    if (isBluewingsOffer(code)) return stores.android.url;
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
  if (platform === "android" && isBluewingsOffer(code)) return `${downloadPath}android/`;
  return `${downloadPath}${platform === null ? "" : `${platform}/`}?code=${linkCode(code)}`;
}

export function promotionAndroidIntent(code, fallback) {
  if (!validPromotionCode(code) || typeof fallback !== "string") return null;
  if (isBluewingsOffer(code)) return androidIntent("/premium");
  return `intent://app/premium?code=${code}#Intent;scheme=bluephoto;package=${ANDROID_PACKAGE};` +
    `S.browser_fallback_url=${encodeURIComponent(fallback)};end`;
}

export function planPromotion({ code, userAgent = "", platform = "", maxTouchPoints = 0 }) {
  if (!validPromotionCode(code)) return { action: "none" };
  const os = detectPlatform({ userAgent, platform, maxTouchPoints });
  if (os !== "ios" && isBluewingsOffer(code)) return { action: "play-code", onAndroid: os === "android" };
  if (os === "android") return { action: "android-intent" };
  if (os === "ios") return /KAKAOTALK/i.test(userAgent)
    ? { action: "kakao-external" }
    : { action: "ios-scheme" };
  return { action: "none" };
}
