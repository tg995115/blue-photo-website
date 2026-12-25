export function PhotoConnectorGuide({ lang, guideUrl }) {
  return lang === "ko" ? (
<main id="main" className="legal-page container"><article className="legal-content">
<h1>Blue Photo 사진 커넥터 가이드</h1>
<p><a href={guideUrl}>AI 서비스별 연결 방법과 첫 질문 보기 →</a></p>
<p>Blue Photo에 로그인하지 않아도 수원 삼성 블루윙즈의 공개 사진을 선수·경기·대회별로 검색하고 워터마크 미리보기와 남은 횟수를 확인할 수 있습니다. 개인 즐겨찾기를 보거나 변경하려면 계정을 연결하세요. 일부 서비스에서는 처음 연결할 때 로그인을 요청합니다.</p>
<h2>계정 연결</h2>
<p>Streamable HTTP 주소는 <code>https://bluewings.photo/mcp</code>입니다. <a href="https://bluewings.photo/.well-known/oauth-protected-resource/mcp">리소스 메타데이터</a>에서 인증 서버를 확인하세요. 등록된 클라이언트는 PKCE S256 인증 코드 방식을 사용합니다. MCP 주소를 resource로 지정하고 등록된 복귀 주소를 사용합니다. 사용자는 Blue Photo에서 로그인하고 요청된 권한에 동의합니다.</p>
<p><code>photos.read</code>는 공개 사진 탐색과 사용량 확인을 허용합니다. 개인 즐겨찾기 조회·변경에는 <code>photos.favorite</code>도 필요합니다. 범위가 부족하면 사용자가 다시 동의해야 합니다. 토큰 갱신은 기존 권한을 유지합니다.</p>
<h2>도구</h2><dl>
<dt><code>search_collections</code></dt><dd>kind로 컬렉션 카드를 조회하고 query와 page로 검색하거나 다음 페이지를 엽니다. PLAYER로 찾은 선수 컬렉션의 ID를 보관하면 그 안에서 다시 검색할 수 있습니다. FAVORITES는 내 즐겨찾기 카드입니다.</dd>
<dt><code>search_photos</code></dt><dd>전체 또는 지정한 collectionId 안에서 query와 page로 검색합니다. 내 즐겨찾기는 검색어 없이 collectionId에 favorites를 지정합니다. 다음 페이지는 같은 조건에 반환된 nextPage를 사용합니다. 성공한 호출은 1회 차감됩니다.</dd>
<dt><code>get_photo</code></dt><dd>공개 사진의 정확한 photoId로 상세를 엽니다. 성공한 호출은 1회 차감되며, 이미지 요청 시 미리보기 제공 가능 여부를 확인합니다.</dd>
<dt><code>get_usage</code></dt><dd>빈 객체로 used, limit, resetsAt를 조회합니다. 횟수 차감은 없습니다.</dd>
<dt><code>set_photo_favorite</code></dt><dd>사용자가 하트를 누르거나 명시적으로 요청한 사진에 대해 photoId와 원하는 isFavorited 값을 보냅니다. 변경된 상태가 반환되며 같은 요청을 반복해도 결과는 같습니다. 횟수 차감은 없습니다.</dd>
<dt><code>submit_feedback</code></dt>
<dd>사용자가 명시적으로 요청하거나 동의한 경우에만 문제나 개선 의견을 보냅니다. 채팅 서비스에 따라 이 도구가 보이지 않을 수 있습니다. GitHub 계정은 필요 없으며 사진 조회 횟수는 차감되지 않습니다.</dd>
<dd>도구나 기능(<code>endpoint</code>), 문제 유형(<code>type</code>), 하려던 작업(<code>goal</code>), 겪은 문제(<code>message</code>)를 간단히 적으세요. 개선 제안은 <code>suggestion</code>에 담을 수 있습니다. 대화 원문, 개인정보, 검색어, 사진 ID, 링크, 인증정보는 제외하세요.</dd>
<dd>Blue Photo가 제보를 저장하고 같은 문제를 비공개 GitHub 이슈 하나로 모아 검토합니다. 한국 시간 기준 하루에 최대 5개 주제를 보낼 수 있습니다. 같은 날 같은 연결에서 동일한 제보를 다시 보내면 한 번만 집계합니다.</dd>
</dl><h2>하루 조회 한도</h2><p>비회원과 일반 회원은 하루 10회, Premium 회원은 50회까지 사진 목록과 상세를 조회할 수 있습니다. 로그인하면 모든 연결에서 계정 한도를 공유합니다. 한국 시간 자정에 초기화되며 컬렉션 검색과 미리보기 이미지 요청은 차감하지 않습니다. 한도에 도달하면 사용량과 <a href="https://app.bluewings.photo/download/">앱 다운로드 링크</a>가 표시됩니다. 남은 횟수는 <code>get_usage</code>로 확인하세요.</p>
<h2>문제 해결</h2><ul>
<li>선수 컬렉션에서 상대 팀을 찾으려면 <code>collectionId</code>를 유지하고 팀 이름을 <code>query</code>에 넣으세요. <code>opponent</code>는 지원하지 않습니다. 검색어가 일치하더라도 실제 상대 팀은 경기 정보를 보고 확인하세요.</li>
<li>로그인 창이 다시 뜨거나 즐겨찾기를 바꿀 수 없으면 채팅 서비스의 연결 설정에서 Blue Photo를 다시 연결하고 요청된 권한에 모두 동의하세요.</li>
<li>조회 한도에 도달하면 한국 시간 자정 이후 다시 시도하거나 앱에서 계속 보세요.</li>
<li>도구가 보이지 않거나 예전 동작을 하면 연결 설정에서 도구 목록을 새로 고치세요.</li>
<li>첫 요청이 늦거나 실패하면 몇 초 뒤 한 번 더 시도하세요.</li>
</ul>
<h2 id="support">문의</h2><p><a href="https://app.bluewings.photo/support/">문의 양식</a>을 작성하면 공개 GitHub 이슈로 등록되고 답변은 이슈 댓글로 드립니다. 개인정보는 적지 마세요. Blue Photo는 사진작가 홍준기에게 수원 삼성 블루윙즈 사진을 제공받아 운영하는 팬 사진 아카이브입니다.</p>
<p><a href="https://app.bluewings.photo/privacy/">개인정보 처리방침</a> · <a href="https://app.bluewings.photo/terms/">이용약관</a></p>
</article></main>
  ) : (
<main id="main" className="legal-page container"><article className="legal-content">
<h1>Blue Photo connector guide</h1>
<p><a href={guideUrl}>Set up your AI app and try your first question →</a></p>
<p>Browse public Suwon Samsung Bluewings photos by player, match or competition, open watermarked previews and check your usage without signing in to Blue Photo. Link your account to view or update favorites. Some services request sign-in during setup.</p>
<h2>Connect an account</h2>
<p>Use Streamable HTTP at <code>https://bluewings.photo/mcp</code>. Discover the authorization server through the <a href="https://bluewings.photo/.well-known/oauth-protected-resource/mcp">resource metadata</a>. Registered clients use authorization code with PKCE S256. Include the MCP endpoint as the resource and use your registered redirect URI. The user signs in on Blue Photo and approves the requested scopes.</p>
<p><code>photos.read</code> allows public browsing and usage checks. Also request <code>photos.favorite</code> to read or update the connected account’s favorites. An insufficient-scope challenge requires fresh consent. Refresh tokens preserve the granted scopes.</p>
<h2>Tools</h2>
<dl>
<dt><code>search_collections</code></dt><dd>Read collection cards by kind, with optional query and page. Use PLAYER to find a player, then keep the returned collection ID when narrowing results. Use FAVORITES for the linked account’s favorites card.</dd>
<dt><code>search_photos</code></dt><dd>Search globally or within a collection using its ID, query and page. For favorites, use collectionId <code>favorites</code> without a query. Use the returned nextPage with the same filters to continue. Each successful call consumes one view.</dd>
<dt><code>get_photo</code></dt><dd>Open one published photo using its exact photoId. Each successful call consumes one view. Preview availability is checked when the image is requested.</dd>
<dt><code>get_usage</code></dt><dd>Call with an empty object to read used, limit and resetsAt. This does not consume a view.</dd>
<dt><code>set_photo_favorite</code></dt><dd>Set photoId and the desired boolean isFavorited only after the user selects a heart or explicitly requests the change. The tool returns the resulting favorite state. Repeating the same write is idempotent and does not consume a view.</dd>
<dt><code>submit_feedback</code></dt>
<dd>Send a problem report or suggestion only when the user explicitly requests or approves it. Availability varies by chat service. No GitHub account is needed, and sending feedback does not use a photo view.</dd>
<dd>Include the affected tool or feature (<code>endpoint</code>), category (<code>type</code>), intended task (<code>goal</code>) and problem (<code>message</code>). You can add a <code>suggestion</code>. Omit chat text, personal data, search terms, photo IDs, links and credentials.</dd>
<dd>Blue Photo stores reports and groups matching ones into a single private GitHub issue for review. You can report up to five topics per day, resetting at midnight in Korea. Repeating the same report on the same connection that day counts once.</dd>
</dl>
<h2>Daily allowance</h2>
<p>Guests and standard accounts get 10 daily views. Premium accounts get 50. Signed-in services share one allowance per account. It resets at midnight in Korea. Collection searches and preview image requests do not use this allowance. At the limit the connector returns usage and the <a href="https://app.bluewings.photo/download/">app download link</a>. Call <code>get_usage</code> to check the remaining views.</p>
<h2>Troubleshooting</h2>
<ul>
<li>To look for an opponent in a player collection, keep <code>collectionId</code> and put the team name in <code>query</code>. The <code>opponent</code> filter is unsupported. Check the match details to confirm the opponent because a keyword can match other photo information.</li>
<li>If sign-in appears again or favorites cannot be changed, reconnect Blue Photo in the chat app's connection settings and approve every requested scope.</li>
<li>If you reach your daily limit, try again after midnight in Korea or continue in the app.</li>
<li>If tools are missing or behave as before an update, refresh the tool list in the connection settings.</li>
<li>If the first request is slow or fails, try once more after a few seconds.</li>
</ul>
<h2 id="support">Support</h2>
<p>Submit the <a href="https://app.bluewings.photo/en/support/">support form</a>. It files a public GitHub issue and replies are posted as comments, so do not include personal information. Blue Photo is a fan photo archive of Suwon Samsung Bluewings photos provided by photographer JK HONG (홍준기).</p>
<p><a href="https://app.bluewings.photo/privacy/">Privacy policy</a> · <a href="https://app.bluewings.photo/terms/">Terms of use</a></p>
</article></main>
  );
}
