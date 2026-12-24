import { site } from "./site.mjs";

const server = "https://bluewings.photo/mcp";
const claude = "https://claude.ai/directory/blue-photo";
const chatGPT = "https://chatgpt.com/plugins/plugin_asdk_app_6b0716b7eb048191a13663fbece95597";

export const guideMeta = {
  ko: {
    title: "Blue Photo AI 연결 가이드",
    description: "Claude, ChatGPT, Meta Muse와 MCP를 지원하는 앱에서 Blue Photo를 연결하고 수원삼성 사진을 찾는 방법을 알아보세요.",
  },
  en: {
    title: "Connect Blue Photo to your AI app",
    description: "Set up Blue Photo in Claude, ChatGPT, Meta Muse or an MCP client and search for Suwon Samsung Bluewings photos in chat.",
  },
};

function CopyLine({ children, label, code = false }) {
  const Text = code ? "code" : "span";
  return (
    <div className="copy-line">
      <Text>{children}</Text>
      <button type="button" hidden aria-label={label} data-copy>
        <svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <rect x="7" y="7" width="10" height="11" rx="2" />
          <path d="M12.5 4V3.5A1.5 1.5 0 0 0 11 2H4a1.5 1.5 0 0 0-1.5 1.5v8A1.5 1.5 0 0 0 4 13h.5" />
        </svg>
        <span role="status" />
      </button>
    </div>
  );
}

function services(ko) {
  return [
    {
      id: "claude",
      name: "Claude",
      label: "Claude · Duet",
      url: claude,
      action: ko ? "Claude에서 연결" : "Connect in Claude",
      steps: ko ? [
        "Claude에서 Blue Photo 커넥터를 추가하세요.",
        "처음 연결할 때는 Blue Photo에 로그인하고 요청한 권한을 확인하세요.",
        "새 대화에서 아래 질문을 보내세요. Claude Duet도 같은 Claude 계정이면 바로 쓸 수 있어요.",
      ] : [
        "Open Blue Photo in the Claude directory and add the connector.",
        "On your first connection, sign in to Blue Photo and review the permissions.",
        "Start a new chat and try the question below. For Claude Duet, sign in with the same Claude account to use this connection.",
      ],
    },
    {
      id: "chatgpt",
      name: "ChatGPT",
      url: chatGPT,
      action: ko ? "ChatGPT에서 연결" : "Connect in ChatGPT",
      steps: ko ? [
        "ChatGPT에서 Blue Photo 플러그인을 열고 ‘연결’을 누르세요.",
        "새 대화에서 Blue Photo를 선택하고 아래 질문을 보내세요. 공개 사진은 Blue Photo에 로그인하지 않고도 찾을 수 있어요.",
        "즐겨찾기를 보거나 저장할 때는 안내에 따라 Blue Photo 계정을 연결하세요.",
      ] : [
        "Open the Blue Photo plugin in ChatGPT and connect it.",
        "Select Blue Photo in a new chat and try the question below. You can browse public photos without signing in to Blue Photo.",
        "When you want to view or save favorites, follow the prompt to link your Blue Photo account.",
      ],
      note: ko
        ? "현재 ChatGPT에서 갤러리가 열리지 않을 수 있어요. 이때는 “사진 설명과 미리보기 링크를 보여줘”라고 요청해 보세요."
        : "The gallery may not open in ChatGPT. If that happens, ask “Show me the captions and preview links.”",
    },
    {
      id: "muse",
      name: "Meta Muse",
      url: "https://muse.ai/",
      action: ko ? "Muse 열기" : "Open Muse",
      steps: ko ? [
        <>아래 문구를 복사해 Muse 대화창에 보내세요.
          <CopyLine label="Muse 연결 문구 복사">이 주소로 Blue Photo를 연결해 줘. {server}</CopyLine></>,
        <>사용자 지정 커넥터의 주소가 <code>bluewings.photo</code>인지 확인하세요. Client ID를 묻는 경우에만 아래 값을 입력하세요.
          <CopyLine code label="Muse Client ID 복사">blue-photo-muse-custom</CopyLine></>,
        "로그인 화면이 열리면 Blue Photo에서 로그인하고 권한을 확인하세요. Muse로 돌아와 아래 질문을 보내세요.",
      ] : [
        <>Copy this message into a Muse conversation.
          <CopyLine label="Copy Muse setup message">Connect Blue Photo using this address. {server}</CopyLine></>,
        <>Check that the custom connector uses <code>bluewings.photo</code>. Enter this public client ID only if Muse asks for one.
          <CopyLine code label="Copy Muse client ID">blue-photo-muse-custom</CopyLine></>,
        "If prompted, sign in on the Blue Photo page and review the permissions. Return to Muse and try the question below.",
      ],
    },
    {
      id: "claude-code",
      name: "Claude Code",
      url: claude,
      action: ko ? "Claude에서 연결" : "Connect in Claude",
      steps: ko ? [
        "Claude 구독 계정으로 Claude Code를 사용한다면 먼저 Claude에서 Blue Photo 커넥터를 연결하세요.",
        <>같은 계정으로 Claude Code에서 새 세션을 열고 <code>/mcp</code>를 입력하세요. Blue Photo가 보이면 바로 질문하세요.</>,
      ] : [
        "If you use Claude Code with a Claude subscription, first connect Blue Photo in Claude.",
        <>Start a new Claude Code session with the same account and run <code>/mcp</code>. If Blue Photo is listed, you’re ready to ask a question.</>,
      ],
      extra: <details>
        <summary>{ko ? "Claude 연결 없이 공개 사진만 검색하려면" : "Browse public photos without the Claude connector"}</summary>
        <p>{ko
          ? "기존 연결과 중복되지 않을 때만 프로젝트 폴더에서 아래 명령을 실행하고 새 세션을 여세요. 직접 추가한 서버가 같은 주소의 Claude 커넥터보다 우선해요."
          : "Only if you have no existing connection, run this in your project folder and start a new session. A local server takes priority over the Claude connector at the same URL."}</p>
        <CopyLine code label={ko ? "Claude Code 명령어 복사" : "Copy Claude Code command"}>claude mcp add --transport http blue-photo {server}</CopyLine>
      </details>,
    },
    {
      id: "codex",
      name: "Codex CLI",
      steps: ko ? [
        <>터미널에서 아래 명령을 실행해 Blue Photo를 추가하세요.
          <CopyLine code label="Codex 명령어 복사">codex mcp add blue-photo --url {server}</CopyLine></>,
        <>Codex에서 새 세션을 열고 <code>/mcp</code>로 <code>blue-photo</code>를 확인한 뒤 공개 사진을 검색하세요.</>,
      ] : [
        <>Run this command in your terminal to add Blue Photo.
          <CopyLine code label="Copy Codex command">codex mcp add blue-photo --url {server}</CopyLine></>,
        <>Start a new Codex session, check for <code>blue-photo</code> with <code>/mcp</code> and search for public photos.</>,
      ],
      note: ko ? "직접 등록은 비회원 검색용이에요. 즐겨찾기는 Claude나 ChatGPT에서 계정을 연결해 사용하세요."
        : "Use this direct connection for guest browsing. For favorites, link your account in Claude or ChatGPT.",
    },
    {
      id: "mcp",
      name: ko ? "기타 MCP 앱" : "Other MCP apps",
      steps: ko ? [
        <>앱 설정에서 원격 MCP 서버 추가를 선택하세요. 이름은 <strong>Blue Photo</strong>, 연결 방식은 <strong>Streamable HTTP</strong>로 설정하세요.</>,
        <>서버 주소에 아래 URL을 붙여넣으세요. 인증 방식을 선택할 수 있다면 공개 사진 검색에는 ‘인증 없음’을 선택하세요.
          <CopyLine code label="서버 주소 복사">{server}</CopyLine></>,
        "저장한 뒤 새 대화에서 아래 질문을 보내세요. 원격 서버와 비회원 연결을 지원하는 앱에서 사용할 수 있어요.",
      ] : [
        <>In your app’s settings, add a remote MCP server. Set the name to <strong>Blue Photo</strong> and the transport to <strong>Streamable HTTP</strong>.</>,
        <>Paste this URL into the server address field. If you can choose an authentication method, select None for public browsing.
          <CopyLine code label="Copy server URL">{server}</CopyLine></>,
        "Save and try the question below in a new chat. Your app needs to support remote MCP servers and guest connections.",
      ],
    },
  ];
}

export function ConnectGuide({ lang, pathFor }) {
  const ko = lang === "ko";
  const options = services(ko);
  const select = ko ? "서비스 선택" : "Choose your app";
  return (
    <main className="connect-page container" id="main">
      <header className="connect-intro">
        <div>
          <p className="eyebrow">{ko ? "Blue Photo 연결 가이드" : "Blue Photo setup guide"}</p>
          <h1>{ko ? <>AI로 <span>수원삼성</span> 사진 찾기</> : <>Find <span>Suwon</span> photos in chat</>}</h1>
          <p>{ko
            ? "공개 사진은 비회원도 찾을 수 있어요. 즐겨찾기를 쓰려면 Blue Photo에 로그인하세요."
            : "Browse public photos without a Blue Photo account. Sign in to Blue Photo to view or save favorites."}</p>
        </div>
        <div className="photo-stack" aria-hidden="true"><span /><span /><span /></div>
      </header>
      <div className="connect-body">
        <nav className="service-menu" aria-label={select}>
          <p>{select}</p>
          {options.map(({ id, name, label }) => <a key={id} href={`#${id}`}>{label ?? name}</a>)}
        </nav>
        <div className="connect-instructions">
          {options.map(({ id, name, url, action, steps, note, extra }) => (
            <section className="service-guide" id={id} key={id} aria-labelledby={id + "-title"}>
              <div className="service-heading">
                <h2 id={id + "-title"}>{name}</h2>
                {url && <a className="button primary" href={url} target="_blank" rel="noopener">
                  {action}<span aria-hidden="true">↗</span>
                </a>}
              </div>
              <ol>{steps.map((step, index) => <li key={index}>{step}</li>)}</ol>
              {note && <p className="service-note">{note}</p>}
              {extra}
            </section>
          ))}
          <section className="first-prompt">
            <h2>{ko ? "연결 후 이렇게 물어보세요" : "Try this after connecting"}</h2>
            <CopyLine label={ko ? "첫 질문 복사" : "Copy first question"}>
              {ko ? "Blue Photo에서 염기훈 선수 컬렉션을 열고 성남전 사진을 보여줘."
                : "In Blue Photo, open the 염기훈 (Yeom Ki-hun) collection and show me photos from matches against 성남 (Seongnam)."}
            </CopyLine>
            <CopyLine label={ko ? "사용량 질문 복사" : "Copy usage question"}>
              {ko ? "Blue Photo에서 오늘 사진을 몇 번 더 볼 수 있어?" : "How many photo views do I have left today in Blue Photo?"}
            </CopyLine>
          </section>
          <section className="connect-faq">
            <h2>{ko ? "자주 묻는 질문" : "Common questions"}</h2>
            <details>
              <summary>{ko ? "비회원도 볼 수 있는데 왜 로그인을 요청하나요?" : "Why am I asked to sign in for public photos?"}</summary>
              <p>{ko ? "Blue Photo는 공개 컬렉션과 사진 검색, 상세 보기, 남은 횟수 확인에 로그인을 요구하지 않아요. 다만 사용하는 서비스에 따라 처음 연결할 때 계정 인증을 요청할 수 있어요."
                : "Blue Photo lets guests browse collections, search photos, open details and check usage. Some services ask you to sign in when you first connect."}</p>
            </details>
            <details>
              <summary>{ko ? "앱과 같은 즐겨찾기를 쓰려면 어떻게 하나요?" : "How do I use my favorites from the app?"}</summary>
              <p>{ko ? "사진을 고른 뒤 “두 번째 사진을 즐겨찾기에 저장해 줘”라고 요청하세요. 계정 연결을 지원하는 서비스에서 앱과 같은 Blue Photo 계정으로 로그인하고 사진 조회와 즐겨찾기 권한을 허용하세요. 비밀번호는 대화창에 입력하지 마세요."
                : "After browsing, ask “Save the second photo to my favorites.” In a service that supports account linking, sign in with the Blue Photo account you use in the app and allow photo and favorites access. Never paste your password into chat."}</p>
            </details>
            <details>
              <summary>{ko ? "사진 조회 횟수는 어떻게 계산하나요?" : "What counts as a photo view?"}</summary>
              <p>{ko ? "사진 목록 한 페이지나 사진 한 장의 상세 화면을 열면 1회씩 차감돼요. 컬렉션 검색과 남은 횟수 확인은 차감되지 않아요. 비회원과 일반 회원은 하루 10회, Premium 회원은 50회까지 볼 수 있어요. 로그인하면 여러 서비스에서 계정 한도를 함께 써요. 한국 시간 자정에 초기화돼요."
                : "Each page of photo results or individual photo detail uses one view. Collection searches and usage checks don’t count. Guests and standard accounts get 10 daily views. Premium accounts get 50. Signed-in services share one allowance per account. It resets at midnight in Korea."}</p>
            </details>
            <details>
              <summary>{ko ? "채팅에 사진이 보이지 않아요" : "Why can’t I see the photos in chat?"}</summary>
              <p>{ko ? "서비스마다 사진 표시 방식이 달라요. 미리보기 링크가 있으면 직접 열어 보세요. 링크가 만료됐다면 같은 사진의 새 미리보기 링크를 요청하세요."
                : "Photo display varies by service. Open the preview link if available. If it has expired, ask for a fresh preview link to the same photo."}</p>
            </details>
          </section>
          <div className="connect-links">
            <a href={pathFor("/docs/photo-mcp/")}>{ko ? "MCP 기술 문서" : "MCP documentation"}</a>
            <a href={pathFor(site.support)}>{ko ? "연결 문제 문의" : "Get help connecting"}</a>
          </div>
        </div>
      </div>
    </main>
  );
}
