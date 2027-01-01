import { ANDROID_PACKAGE, androidIntent, playStoreURL } from "./open-link.mjs";
import { detectPlatform, stores } from "./site.mjs";

export const validPromotionCode = (code) => typeof code === "string" && /^[A-Za-z0-9]{1,64}$/.test(code);

const offers = [
  // Play normalized I to 1 and O to 0. Keep the public spelling on Apple's redemption URLs.
  { code: "BLUEWINGSME", playCode: "BLUEW1NGSME", source: "subeulmi", campaignId: "bp27_sbm", hint: "playOfferHint" },
  { code: "BLUEWINGS1995", playCode: "BLUEW1NGS1995", source: "cheongbaekjeok", campaignId: "bp27_cbj", hint: "play1995Hint", appleHint: "appleCommunityHint",
    startHint: "play1995Start", playStartsAt: Date.parse("2027-01-01T18:00:00+09:00"), endsAt: Date.parse("2027-03-01T00:00:00+09:00") },
  { code: "BLUEPHOTO2027", playCode: "BLUEPH0T02027", source: "junki_instagram", campaignId: "bp27_ig", hint: "playInstagramHint", appleHint: "appleCommunityHint",
    startHint: "playInstagramStart", playStartsAt: Date.parse("2027-01-01T21:00:00+09:00"), endsAt: Date.parse("2027-03-01T00:00:00+09:00") },
  { code: "JSDCOMEBACK2027", playCode: "JSDC0MEBACK2027", source: "jsd", campaignId: "bp27_jsd", hint: "playJsdHint", startHint: "playJsdStart",
    playStartsAt: Date.parse("2026-12-29T14:00:00+09:00"), endsAt: Date.parse("2027-01-11T00:00:00+09:00") },
];

export function customOffer(code) {
  const value = code?.toUpperCase();
  return offers.find(offer => offer.code === value || offer.playCode === value);
}

// Both stores' spellings map to the same public campaign. Never copy query values into analytics.
export function promotionCampaign(code) {
  const offer = customOffer(code);
  if (!offer) return null;
  return {
    utm_source: offer.source,
    utm_medium: "referral",
    utm_campaign: `premium_2027_${offer.source}`,
    utm_id: offer.campaignId,
  };
}

const linkCode = code => customOffer(code)?.code ?? code;

export function parsePromotionCode(search) {
  if (typeof search !== "string" || !search.startsWith("?")) return null;
  const seen = new Set();
  let code = null;
  let tagged = false;
  for (const part of search.slice(1).split("&")) {
    const key = part.split("=", 1)[0];
    if (seen.has(key)) return null;
    seen.add(key);
    if (/^code=[A-Za-z0-9]{1,64}$/.test(part)) code = part.slice(5);
    else if (part === "preview=1") continue;
    // Allow tagged community links, but the reviewed code alone determines attribution.
    else if (/^utm_(source|medium|campaign|id|content|term)=[A-Za-z0-9._~-]{1,100}$/.test(part)) tagged = true;
    // Ignore Instagram's link identifiers. Never forward them to a store or analytics.
    else if (/^(fbclid|igsh|igshid)=[A-Za-z0-9._~-]{1,512}(?:%3[Dd]|=){0,2}$/.test(part)) tagged = true;
    else return null;
  }
  if (tagged && !customOffer(code)) return null;
  return linkCode(code);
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
    // Community codes are typed in the purchase sheet. Only legacy offers use the app's code referrer.
    return playStoreURL(promotionCampaign(code) ?? { promotion_code: code });
  }
  return null;
}

export function promotionDownloadURL(code, downloadPath, platform = null) {
  if (!validPromotionCode(code) || typeof downloadPath !== "string" ||
    !/^\/(?:[A-Za-z0-9_-][A-Za-z0-9._-]*\/)*download\/$/.test(downloadPath) ||
    platform !== null && !Object.hasOwn(stores, platform)) return null;
  // A manual Play badge must still work if the automatic redirect was blocked.
  if (platform === "android" && customOffer(code)) return promotionInstallURL(code, platform);
  return `${downloadPath}${platform === null ? "" : `${platform}/`}?code=${linkCode(code)}`;
}

export function promotionAndroidIntent(code, fallback) {
  if (!validPromotionCode(code)) return null;
  const campaign = promotionCampaign(code);
  if (campaign) return androidIntent("/premium", campaign);
  if (typeof fallback !== "string") return null;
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
