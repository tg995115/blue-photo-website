# Subscription promotion links

## Community messages

Use one link per message. Substitute the reviewed public code from `src/promo-link.mjs` for `CODE`.

- [Korean guide](https://app.bluewings.photo/promo/guide/) — `https://app.bluewings.photo/promo/guide/?code=CODE`
- [English guide](https://app.bluewings.photo/en/promo/guide/) — `https://app.bluewings.photo/en/promo/guide/?code=CODE`

The guide stays on the page until the visitor chooses an action. The language switch keeps the recognized code and selected platform. Both languages include store links, in-app steps and subscription restoration. With JavaScript disabled both sets of manual steps are visible. Only a known offer enables the campaign buttons. Check the exact store spellings, availability dates, eligibility, free period and renewal conditions before sharing.

## Store behavior

- On iPhone and iPad the button opens the App Store offer screen with the public code filled in. In KakaoTalk it first hands the direct link to the system browser. The guide also explains how to enter the code inside Blue Photo.
- Google Play can normalize letters to digits. Copy the stored `playCode` exactly. New subscribers enter it in the Google Play purchase sheet via the payment method and **Redeem code**. An Android intent opens the app’s Premium screen. The store listing only installs the app.

The existing `/promo/?code=CODE` and `/en/promo/?code=CODE` routes remain direct links. For known offers they open Apple redemption or show Play instructions. Other valid codes retain the app-link flow. Add `&preview=1` to the direct route to suppress automatic navigation during review. Store confirmation, app account linking and purchase verification remain separate from website navigation.

## Campaign attribution

Keep sharing the original code links. The direct page, guide and download pages map both store spellings to the same fixed campaign. The website sends a canonical page location with these tags and an empty referrer to GA4. The Play listing links and the Android intent fallback carry the same tags inside the Play install referrer. The medium is `referral`.

| Community | utm_source | utm_campaign | utm_id |
| --- | --- | --- | --- |
| 제수들 | jsd | premium_2027_jsd | bp27_jsd |
| 수블미 | subeulmi | premium_2027_subeulmi | bp27_sbm |
| 청백적 | cheongbaekjeok | premium_2027_cheongbaekjeok | bp27_cbj |
| [준기 인스타그램](https://app.bluewings.photo/promo/guide/?code=Bluephoto2027) | junki_instagram | premium_2027_junki_instagram | bp27_ig |

Use **Traffic acquisition → Session campaign** in the website property for visits. For Google Play installs that lead to a first open, check **User acquisition → First user campaign** in the separate native app property. The campaign identifies the link, so a forwarded link retains the original community. A web `store_exit` event counts a handoff. Only store reporting establishes redemptions. The Apple redemption link stays unchanged and does not carry these tags into iOS.

Unknown codes and caller-supplied campaign values are excluded from analytics attribution. Use `&preview=1` for a web preview without GA4 events.

## Store references

- [Apple subscription offer codes](https://developer.apple.com/help/app-store-connect/manage-subscriptions/set-up-subscription-offer-codes)
- [Google Play promo codes and redemption flow](https://developer.android.com/google/play/billing/promo)
- [Google Play Console promotion setup](https://support.google.com/googleplay/android-developer/answer/6321495?hl=en)
- [Google Play Billing integration and purchases outside the app](https://developer.android.com/google/play/billing/integrate)
