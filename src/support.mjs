import { supportIssueUrl } from "./site.mjs";

// Build a blank GitHub issue: the area and version go at the top of the body as front matter.
const form = document.querySelector("[data-support-form]");
form?.addEventListener("submit", (event) => {
  event.preventDefault();
  const area = form.querySelector("[data-area]").value;
  const version = form.querySelector("[data-version]").value.trim();
  const details = form.elements.body.value.trim();
  const body = ["---", `area: ${area}`, ...(version ? [`version: ${version}`] : []), "---", "", details].join("\n");
  const url = new URL(supportIssueUrl);
  url.searchParams.set("title", form.elements.title.value.trim());
  url.searchParams.set("body", body);
  window.open(url.href, "_blank", "noopener");
});
