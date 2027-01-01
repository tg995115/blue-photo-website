import { trackStoreExit } from "./analytics.mjs";
import { parsePromotionCode, promotionCampaign } from "./promo-link.mjs";

// This module runs before the page's redirect module. Configure the very first page_view
// with a canonical URL, never the incoming code, fragment, or a caller-supplied referrer.
const tag = document.querySelector("script[data-ga-id]");
if (tag) {
  const { gaId, gaPage } = tag.dataset;
  const search = window.location.search;
  const preview = gaPage && new URLSearchParams(search).get("preview") === "1";
  if (!preview) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.bluePhotoAnalyticsEnabled = true;
    window.gtag("js", new Date());
    if (gaPage) {
      const campaign = promotionCampaign(parsePromotionCode(search));
      window.gtag("config", gaId, {
        page_location: campaign ? `${gaPage}?${new URLSearchParams(campaign)}` : gaPage,
        page_referrer: "",
      });
    } else {
      window.gtag("config", gaId);
    }
  }
}

const storeHosts = new Set([
  "apps.apple.com",
  "play.google.com",
  "apps.microsoft.com",
]);

document.addEventListener("click", (event) => {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  )
    return;
  const anchor = event.target.closest?.("a[data-store-platform]");
  if (!anchor || (anchor.target && anchor.target !== "_self")) return;
  const destination = new URL(anchor.href);
  if (destination.protocol !== "https:" || !storeHosts.has(destination.hostname))
    return;

  event.preventDefault();
  trackStoreExit(
    anchor.dataset.storePlatform,
    anchor.dataset.storeSource || "manual",
    () => window.location.assign(destination.href),
  );
});
