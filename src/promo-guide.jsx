import { copy, stores } from "./site.mjs";

export const promoGuideMeta = {
  ko: {
    title: "블루포토 프리미엄 프로모션 코드 등록 방법",
    description: "아이폰과 안드로이드에서 블루포토 프리미엄 코드를 등록하고 무료 체험을 확인하는 방법을 안내합니다.",
  },
  en: {
    title: "How to redeem a Blue Photo Premium promo code",
    description: "Use your offer code on iPhone, iPad or Android and check your free trial before you confirm.",
  },
};

function Install({ lang, platform }) {
  const store = stores[platform];
  const english = platform === "ios" ? "Install from the App Store" : "Install from Google Play";
  return <a className="guide-install" href={store.url} data-store-platform={platform} data-store-source="promo">
    {lang === "ko" ? `${store.label}에서 앱 설치` : english} ↗
  </a>;
}

function Help({ lang, ios }) {
  const ko = lang === "ko";
  return <details>
    <summary>{ko ? "프리미엄이 적용되지 않나요?" : "Still missing Premium?"}</summary>
    <p>{ko ? "처음 연결한 블루포토 계정으로 로그인한 뒤 아래 메뉴에서 구독을 복원하세요." :
      "Sign in to the Blue Photo account you originally linked, then restore your subscription."}</p>
    <p>{ko ? "프로필 및 설정" : "Profile & Settings"} → {!ios && <>{ko ? "Blue Photo 프리미엄" : "Blue Photo Premium"} → </>}
      {ko ? "구독 복원" : "Restore Subscription"}</p>
  </details>;
}

export function PromoGuide({ lang }) {
  const ko = lang === "ko";
  const t = copy[lang];
  return <main id="main" className="container redeem">
    <p className="eyebrow">Blue Photo Premium</p>
    <h1>{ko ? "프로모션 코드 등록" : "Redeem a promo code"}</h1>
    <p role="status" data-guide-status />
    <div className="device-switch" role="group" aria-label={ko ? "기기 선택" : "Choose a device"} hidden>
      <button type="button" aria-controls="ios">{t.promoIos}</button>
      <button type="button" aria-controls="android">{ko ? "안드로이드" : "Android"}</button>
    </div>

    <section id="ios">
      <h2>{t.promoIos}</h2>
      <ol>
        <li>
          <strong>{ko ? "App Store 등록 화면을 여세요." : "Open the App Store."}</strong>
          <div data-apple-offer hidden>
            <p data-apple-hint>{ko ? "아래 버튼을 누르면 코드가 자동으로 입력돼요." : "Tap below to open the offer with your code filled in."}</p>
            <button type="button" className="button primary" data-redeem>{t.promoIosAction}</button>
          </div>
          <details data-manual open>
            <summary>{ko ? "앱에서 직접 입력하는 방법" : "Enter your code manually"}</summary>
            <p>{ko ? "인스타그램이나 카카오톡에서 열리지 않으면 Safari로 다시 열거나 블루포토 앱에서 직접 입력하세요." :
              "If the link won’t open in Instagram or KakaoTalk, try Safari or enter your code in Blue Photo."}</p>
            <code data-apple-code />
            <p>{ko ? "프로필 및 설정 → 프리미엄 구독하기 → 혜택 코드 사용" :
              "Profile & Settings → Subscribe to Premium → Redeem Offer Code"}</p>
          </details>
        </li>
        <li>
          <strong>{ko ? "무료 체험을 확인한 뒤 등록하세요." : "Check the free trial before redeeming."}</strong>
          <p>{ko ? "무료 기간과 갱신 조건을 확인하세요. 무료 체험이 보이지 않으면 진행하지 마세요." :
            "Check the trial length and renewal terms. If you don’t see a free trial, stop here."}</p>
        </li>
        <li>
          <strong>{ko ? "블루포토에 로그인하세요." : "Sign in to Blue Photo."}</strong>
          <p>{ko ? "‘구독 확인’이 뜨면 사용할 계정이 맞는지 확인한 뒤 ‘연결’을 누르세요." :
            "If you see “Review subscription”, check the account and tap “Connect”."}</p>
          <Install lang={lang} platform="ios" />
        </li>
      </ol>
      <Help lang={lang} ios />
    </section>

    <section id="android">
      <h2>Android</h2>
      <ol>
        <li>
          <strong>{ko ? "안드로이드용 코드를 복사하세요." : "Copy your Android code."}</strong>
          <p data-hint>{ko ? "Google Play 신규 구독자 전용입니다." : "For new Google Play subscribers only."}</p>
          <div className="promo-code" data-play-offer hidden>
            <code data-play-code />
            <button type="button" data-copy>{t.promoCopy}</button>
          </div>
          <p role="status" data-copy-status />
        </li>
        <li>
          <strong>{ko ? "‘프리미엄 구독하기’를 누르세요." : "Tap “Subscribe to Premium”."}</strong>
          <p>{ko ? "블루포토 로그인 → 프로필 및 설정 → Blue Photo 프리미엄" :
            "Sign in to Blue Photo and go to Profile & Settings → Blue Photo Premium."}</p>
          <a className="button primary" data-premium hidden>{t.playOfferOpen}</a>
          <Install lang={lang} platform="android" />
        </li>
        <li>
          <strong>{ko ? "결제창에 코드를 붙여넣으세요." : "Paste the code at Google Play checkout."}</strong>
          <p>{ko ? "Google Play에서 결제 수단 옆 화살표를 누르고 ‘코드 사용’ 또는 ‘코드 등록’을 선택하세요." :
            "Tap the arrow next to your payment method, then choose “Redeem code”."}</p>
          <p className="check">{t.playOfferCheck}</p>
        </li>
      </ol>
      <p className="renewal">{t.playOfferTerms}</p>
      <Help lang={lang} />
    </section>
  </main>;
}
