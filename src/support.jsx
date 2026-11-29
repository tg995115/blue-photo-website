// The form only prefills GitHub's issue form (.github/ISSUE_TEMPLATE/support.yml).
// Nothing is sent to this site: the browser opens GitHub, where the visitor reviews and submits.
export const supportIssueUrl = "https://github.com/tg995115/blue-photo-website/issues/new";

// Each value must match an option in support.yml exactly, or GitHub leaves the dropdown empty.
const areas = [
  "채팅 커넥터 (ChatGPT, Claude, Gemini) · Chat connector",
  "iOS 앱 · iOS app",
  "Android 앱 · Android app",
  "Windows 앱 · Windows app",
  "웹사이트 · Website",
  "기타 · Other",
];

const text = {
  ko: {
    title: "문의하기",
    intro: "아래 내용을 채우고 GitHub에서 계속을 누르면 내용이 채워진 GitHub 이슈 화면이 열립니다. 그 화면에서 확인한 뒤 제출하면 공개 이슈로 등록되고, 답변은 이슈 댓글로 드립니다. GitHub 계정이 필요합니다.",
    privacy: "이슈는 누구나 읽을 수 있습니다. 이메일, 전화번호, 계정 ID 같은 개인정보는 적지 마세요. 이 페이지는 입력한 내용을 저장하거나 전송하지 않습니다.",
    subject: "제목",
    area: "문의 대상",
    details: "내용",
    detailsHint: "무엇을 하려 했고 어떤 일이 일어났는지 적어 주세요.",
    version: "앱 또는 채팅 서비스 (선택)",
    versionPlaceholder: "예: iOS 1.4.2, Claude 데스크톱",
    submit: "GitHub에서 계속",
    titlePrefix: "[문의] ",
  },
  en: {
    title: "Support",
    intro: "Fill in the form and choose Continue on GitHub. GitHub opens a new issue with your text filled in. Review it there and submit it as a public issue. Replies are posted as comments. A GitHub account is required.",
    privacy: "Anyone can read the issue. Do not include personal information such as an email address, phone number or account ID. This page does not store or send what you type.",
    subject: "Title",
    area: "Area",
    details: "Details",
    detailsHint: "What you tried and what happened.",
    version: "App version or chat service (optional)",
    versionPlaceholder: "e.g. Android 1.4.2, ChatGPT web",
    submit: "Continue on GitHub",
    titlePrefix: "[Support] ",
  },
};

export function SupportPage({ lang }) {
  const t = text[lang];
  return (
    <main id="main" className="legal-page container">
      <article className="legal-content">
        <h1>{t.title}</h1>
        <p>{t.intro}</p>
        <p className="support-note">{t.privacy}</p>
        {/* A plain GET form: the browser turns the fields into GitHub's prefill parameters. */}
        <form className="support-form" method="get" action={supportIssueUrl} target="_blank" rel="noopener">
          <input type="hidden" name="template" value="support.yml" />
          <label>
            {t.subject}
            <input name="title" required maxLength={120} defaultValue={t.titlePrefix} />
          </label>
          <label>
            {t.area}
            <select name="area" required defaultValue="">
              <option value="" disabled />
              {areas.map((area) => (
                <option key={area} value={area}>{area}</option>
              ))}
            </select>
          </label>
          <label>
            {t.details}
            <textarea name="details" required rows={8} maxLength={3000} placeholder={t.detailsHint} />
          </label>
          <label>
            {t.version}
            <input name="version" maxLength={120} placeholder={t.versionPlaceholder} />
          </label>
          <button className="button primary" type="submit">{t.submit}</button>
        </form>
      </article>
    </main>
  );
}
