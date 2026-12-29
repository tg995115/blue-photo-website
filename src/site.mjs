export const site = {
  origin: "https://app.bluewings.photo",
  name: "Blue Photo",
  archive: "https://suwon.bluewings.photo/",
  connect: "/connect/",
  privacy: "/privacy/",
  terms: "/terms/",
  support: "/support/",
  legacyDownload: "https://go.sqd.link/42eb4",
  socialImage: "/assets/app-icon.png",
};

// Support requests become blank GitHub issues in the public website repository.
export const supportIssueUrl = "https://github.com/tg995115/blue-photo-website/issues/new";

// Fixed destinations only. Never accept a redirect destination from a URL parameter.
export const stores = {
  ios: {
    label: "App Store",
    platform: "iPhone · iPad",
    url: "https://apps.apple.com/app/id6801591787",
  },
  android: {
    label: "Google Play",
    platform: "Android",
    url: "https://play.google.com/store/apps/details?id=photo.bluewings.suwon",
  },
  windows: {
    label: "Microsoft Store",
    platform: "Windows",
    url: "https://apps.microsoft.com/detail/9PL0MP9K81CC",
  },
};

export function detectPlatform({
  userAgent = "",
  platform = "",
  maxTouchPoints = 0,
} = {}) {
  if (
    /bot|crawler|spider|preview|facebookexternalhit|slack|discord|whatsapp|telegram/i.test(
      userAgent,
    )
  )
    return null;
  if (/android/i.test(userAgent)) return "android";
  if (
    /iphone|ipad|ipod/i.test(userAgent) ||
    (/MacIntel/i.test(platform) && maxTouchPoints > 1)
  )
    return "ios";
  if (/windows nt/i.test(userAgent)) return "windows";
  return null;
}

export const copy = {
  ko: {
    title: "Blue Photo — 수원의 순간을, 사진으로",
    description:
      "수원삼성의 경기와 그 주변의 순간들. Blue Photo에서 사진을 둘러보고, 좋아하는 장면을 다시 만나보세요. iOS, Android, Windows에서 사용할 수 있습니다.",
    nav: "앱 소개",
    archive: "블로그",
    connect: "AI 연결",
    download: "앱 다운로드",
    eyebrow: "수원삼성 사진 아카이브",
    headline: ["그날의 수원을,", "다시 꺼내보다."],
    intro:
      "경기장의 함성부터 오래 기억하고 싶은 표정까지. 여러 해에 걸쳐 쌓인 사진을 Blue Photo에서 만나보세요.",
    availability: "iPhone, iPad, Android, Windows",
    galleryLabel: "앱에서 만나는 사진들",
    galleryTitle: "사진 한 장에서 시작하는 기억.",
    galleryBody:
      "시간을 따라 둘러보고, 선수와 경기를 찾아보고, 마음에 남는 장면은 즐겨찾기에 모아두세요.",
    screenLabels: [
      "날짜를 따라 둘러보기",
      "컬렉션으로 다시 만나기",
      "원하는 장면 찾아보기",
    ],
    featureTitles: ["시간을 따라", "기억을 찾아", "SNS로 나누기"],
    featureBodies: [
      "라이브러리에서 공개된 사진을 날짜순으로 둘러보세요.",
      "선수, 경기, 연도별 컬렉션과 검색으로 원하는 장면을 찾으세요.",
      "마음에 드는 사진을 SNS로 공유하고, 함께했던 순간을 나눠보세요.",
    ],
    getTitle: "다음 기억은, Blue Photo에서.",
    getBody: "사용하는 기기에 맞는 스토어에서 다운로드하세요.",
    open: "스토어에서 다운로드",
    privacy: "개인정보 처리방침",
    terms: "이용약관",
    support: "문의",
    credit: "사진 · 홍준기",
    skip: "본문으로 건너뛰기",
    openTitle: "Blue Photo 앱으로 이동",
    openBody: "앱으로 이동하고 있습니다. 이동하지 않으면 아래 버튼을 눌러 주세요.",
    openPreview: "앱이 있으면 바로 열리고, 없으면 스토어로 이동합니다.",
    openUpdate: "앱은 열렸는데 찾던 내용이 보이지 않나요? 앱을 최신 버전으로 업데이트한 뒤 이 링크를 다시 열어 주세요.",
    openGet: "앱 받기 · 업데이트",
    openButton: "앱에서 열기",
    downloadTitle: "Blue Photo 다운로드",
    downloadBody: "사용하는 기기에 맞는 스토어를 선택하세요.",
    redirect:
      "스토어로 이동하고 있습니다. 이동하지 않으면 아래 버튼을 눌러주세요.",
    manual: "다른 기기용 앱도 아래에서 선택할 수 있습니다.",
    promoOpeningTitle: "프로모션을 열고 있어요",
    promoCodeLabel: "프로모션 코드",
    promoInvalidCode: "영문과 숫자로 된 프로모션 코드를 입력해 주세요. 최대 64자입니다.",
    promoManualHelp: "자동으로 열리지 않으면 코드를 확인하고 버튼을 눌러주세요. 앱이 없으면 다운로드 페이지로 이동합니다.",
    promoOpeningBody: "Blue Photo로 이동하고 있어요. 잠시만 기다려 주세요.",
    promoPhoneRequired: "이 링크를 iPhone, iPad 또는 Android에서 열어주세요.",
    promoMissingTitle: "프로모션 링크를 확인해 주세요",
    promoMissingBody: "해당 프로모션을 찾을 수 없습니다. 전달받은 링크를 다시 확인해 주세요.",
    promoEyebrow: "Blue Photo Premium 혜택",
    promoFreeTitle: "Premium 무료 체험",
    promoAppleFree: (months) => `${months}개월 무료`,
    promoGoogleFree: (days) => `${days}일 무료`,
    promoBody: "Premium은 앱의 광고를 제거합니다. 구독 조건과 무료 기간 이후의 요금은 각 스토어의 확인 화면에서 확인해 주세요.",
    promoIos: "iPhone · iPad",
    promoIosBody: "아래 버튼을 누르면 App Store에서 이 프로모션 코드가 포함된 등록 화면으로 이동합니다.",
    promoIosAction: "App Store에서 혜택 받기",
    promoAndroid: "Android",
    promoAndroidBody: "코드를 복사한 뒤 Blue Photo 앱에서 구독 결제 화면을 여세요. Google Play 결제 화면의 결제수단에서 ‘코드 사용’을 선택해 입력하세요. 이 코드는 신규 구독자만 사용할 수 있습니다.",
    promoAndroidAction: "Google Play에서 앱 열기 또는 설치",
    promoCopy: "코드 복사",
    promoCopied: "코드를 복사했습니다.",
    promoCopyFailed: "복사할 수 없습니다. 위 코드를 직접 선택해 복사해 주세요.",
    bluewingsOfferTitle: "Blue Photo Premium 무료 체험",
    bluewingsOfferLimit: "수량 및 기간 한정",
    bluewingsOfferTerms: "스토어에서 대상 여부와 무료 기간을 확인하세요.",
    bluewingsOfferMobile: "이 링크를 휴대폰에서 열어 주세요.",
    promoClosed: "이 프로모션의 등록 기간이 끝났습니다.",
    playJsdHint: "신규 구독자 전용 · 첫 번째 C 다음은 숫자 0입니다.",
    playJsdStart: "12월 29일 오후 2시(한국 시간)부터 등록할 수 있습니다.",
    playOfferOpen: "앱에서 구독 화면 열기",
    playOfferInstall: "Google Play에서 앱 설치",
    playOfferHint: "신규 구독자 전용 · 코드의 1은 숫자입니다.",
    playOfferStart: "코드를 복사하고 Blue Photo에 로그인하세요. 프로필에서 ‘Blue Photo 프리미엄’을 여세요.",
    playOfferRedeem: "‘프리미엄 구독하기’를 누른 뒤 Google Play에서 결제 수단 옆 화살표 → ‘코드 사용’을 선택하고 코드를 입력하세요.",
    playOfferCheck: "월 요금을 확인하세요. 무료 체험이 표시되지 않으면 결제하지 마세요.",
    playOfferTerms: "유효한 결제 수단이 필요합니다. 체험 후 현지 월 요금으로 자동 갱신됩니다. 별도 동의가 필요한 지역에서는 동의한 경우에만 갱신됩니다.",
    promoRenewal: "무료 기간 이후 자동 갱신 및 요금 청구 여부를 스토어 확인 화면에서 확인하세요.",
    back: "Blue Photo 알아보기",
    notFound: "페이지를 찾을 수 없습니다.",
    notFoundBody: "주소를 확인하거나 Blue Photo 소개 페이지로 이동해 주세요.",
  },
  en: {
    title: "Blue Photo — Suwon, remembered in photographs",
    description:
      "Suwon Samsung matches and the moments around them. Explore the Blue Photo archive on iOS, Android and Windows.",
    nav: "The app",
    archive: "Blog",
    connect: "AI setup",
    download: "Get the app",
    eyebrow: "Suwon Samsung photo archive",
    headline: ["Back to the match.", "Back to that moment."],
    intro:
      "The sound of the stands. A face you still remember. Find years of Suwon Samsung memories in Blue Photo.",
    availability: "iPhone, iPad, Android, Windows",
    galleryLabel: "Inside Blue Photo",
    galleryTitle: "Every photograph brings you back.",
    galleryBody:
      "Browse by date, find a player or match, and keep the moments that matter in your favorites.",
    screenLabels: [
      "Browse through the years",
      "Rediscover a collection",
      "Find your moment",
    ],
    featureTitles: [
      "Through the years",
      "Find your moment",
      "Share the moment",
    ],
    featureBodies: [
      "Explore published photographs in date order.",
      "Browse collections by player, match and year, or search for a memory.",
      "Share photos to social media and enjoy the memories together.",
    ],
    getTitle: "Your next memory starts here.",
    getBody: "Download Blue Photo from the store for your device.",
    open: "Download from the store",
    privacy: "Privacy policy",
    terms: "Terms of use",
    support: "Support",
    credit: "Photography · JK HONG",
    skip: "Skip to content",
    openTitle: "Opening Blue Photo",
    openBody: "If the app does not open, use the buttons below.",
    openPreview: "Opens the app if installed, otherwise goes to the store.",
    openUpdate: "App opened, but the content is missing? Update Blue Photo to the latest version, then open this link again.",
    openGet: "Get or update app",
    openButton: "Open in app",
    downloadTitle: "Download Blue Photo",
    downloadBody: "Choose the store for your device.",
    redirect:
      "Opening your app store. If it does not open, use a button below.",
    manual: "You can also choose an app for another device below.",
    promoOpeningTitle: "Opening your promotion…",
    promoCodeLabel: "Promo code",
    promoInvalidCode: "Enter a promo code with letters and numbers, up to 64 characters.",
    promoManualHelp: "If the app does not open, check your code and press the button. If you need the app, we’ll take you to the download page.",
    promoOpeningBody: "Taking you to Blue Photo. Please wait a moment.",
    promoPhoneRequired: "Open this link on your iPhone, iPad or Android device.",
    promoMissingTitle: "Check your promotion link",
    promoMissingBody: "This promotion could not be found. Please check the link you received.",
    promoEyebrow: "Blue Photo Premium offer",
    promoFreeTitle: "Free Premium trial",
    promoAppleFree: (months) => `${months} month${months === 1 ? "" : "s"} free`,
    promoGoogleFree: (days) => `${days} days free`,
    promoBody: "Premium removes ads from the app. Check the subscription terms and the price after the free period on your store's confirmation screen.",
    promoIos: "iPhone · iPad",
    promoIosBody: "This button opens the App Store redemption screen with the offer code in the link.",
    promoIosAction: "Redeem in the App Store",
    promoAndroid: "Android",
    promoAndroidBody: "Copy the code, then open the subscription purchase screen in the Blue Photo app. In the Google Play payment screen, choose Redeem code under payment methods. This custom code is for new subscribers only.",
    promoAndroidAction: "Open or install from Google Play",
    promoCopy: "Copy code",
    promoCopied: "Code copied.",
    promoCopyFailed: "Could not copy. Please select and copy the code above.",
    bluewingsOfferTitle: "Blue Photo Premium free trial",
    bluewingsOfferLimit: "Limited time and availability",
    bluewingsOfferTerms: "Check your eligibility and trial length in your store.",
    bluewingsOfferMobile: "Open this link on your phone.",
    promoClosed: "This promotion has ended.",
    playJsdHint: "New subscribers only. The character after the first C is the digit 0.",
    playJsdStart: "Redemption opens on December 29 at 2 PM (Korea time).",
    playOfferOpen: "Open subscription in the app",
    playOfferInstall: "Install from Google Play",
    playOfferHint: "New subscribers only. The code uses the digit 1.",
    playOfferStart: "Copy the code and sign in to Blue Photo. Open Blue Photo Premium from your profile.",
    playOfferRedeem: "Tap Subscribe to Premium. On Google Play, tap the arrow next to your payment method → Redeem code and enter the code.",
    playOfferCheck: "Check the monthly price. Only confirm if you see the free trial.",
    playOfferTerms: "A valid payment method is required. After the trial, your subscription renews automatically at the local monthly price. Where separate consent is required, it renews only if you agree.",
    promoRenewal: "Check renewal and charges after the free period on the store confirmation screen.",
    back: "About Blue Photo",
    notFound: "This page could not be found.",
    notFoundBody: "Check the address or return to the Blue Photo home page.",
  },
};
