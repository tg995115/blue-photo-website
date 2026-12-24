// Without JavaScript the menu is a table of contents and all instructions stay visible.
const links = [...document.querySelectorAll(".service-menu a")];
const guides = document.querySelectorAll(".service-guide");
const language = document.querySelector(".language-link");

function selectGuide() {
  const selected = links.find((link) => link.hash === location.hash) ?? links[0];
  for (const link of links) {
    if (link === selected) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
  for (const guide of guides) guide.hidden = "#" + guide.id !== selected.hash;
  language.hash = location.hash === selected.hash ? selected.hash : "";
}

selectGuide();
window.addEventListener("hashchange", selectGuide);

const ko = document.documentElement.lang === "ko";
for (const button of document.querySelectorAll("[data-copy]")) {
  const text = button.previousElementSibling;
  const status = button.querySelector('[role="status"]');
  const label = ko ? "복사" : "Copy";
  let timer;
  button.hidden = false;
  status.textContent = label;
  button.addEventListener("click", async () => {
    clearTimeout(timer);
    try {
      await navigator.clipboard.writeText(text.textContent);
      status.textContent = ko ? "복사됨" : "Copied";
    } catch {
      const range = document.createRange();
      range.selectNodeContents(text);
      window.getSelection().removeAllRanges();
      window.getSelection().addRange(range);
      status.textContent = ko ? "직접 복사" : "Copy manually";
    }
    timer = setTimeout(() => { status.textContent = label; }, 2500);
  });
}
