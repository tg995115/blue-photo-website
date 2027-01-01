import { runInNewContext } from "node:vm";
import test from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir, stat, access } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { createBuildConfig } from "../src/build-config.mjs";

const root = fileURLToPath(new URL("../dist-pages/", import.meta.url));
const publicUrl = "https://app.bluewings.photo/";
const repositoryUrl = "https://tg995115.github.io/blue-photo-website/";
const base = "/";

test("build profiles support the repository path without enabling a custom domain", () => {
  const profile = createBuildConfig({
    siteUrl: repositoryUrl,
    outputDir: "dist-pages",
  });
  assert.equal(profile.pathFor("/en/privacy/"), "/blue-photo-website/en/privacy/");
  assert.equal(
    profile.absoluteUrl("/assets/app-icon.png"),
    repositoryUrl + "assets/app-icon.png",
  );
  assert.equal(profile.customDomain, "");
  assert.throws(() => createBuildConfig({ outputDir: "src" }));
  assert.throws(() =>
    createBuildConfig({
      siteUrl: repositoryUrl,
      customDomain: "app.bluewings.photo",
    }),
  );
  assert.throws(() =>
    createBuildConfig({ siteUrl: "https://example.com/?token=value" }),
  );
  assert.throws(() => createBuildConfig({ gaMeasurementId: "G-INVALID<script>" }));
  assert.equal(
    createBuildConfig({ gaMeasurementId: "G-8LWN209BF9" }).gaMeasurementId,
    "G-8LWN209BF9",
  );
  assert.equal(
    createBuildConfig({
      siteUrl: publicUrl,
      customDomain: "app.bluewings.photo",
    }).pathFor("/privacy/"),
    "/privacy/",
  );
});

test("every Pages page has working root links, assets and custom-domain metadata", async () => {
  const pages = (await readdir(root, { recursive: true })).filter((name) =>
    name.endsWith(".html"),
  );
  assert.equal(pages.length, 29);
  for (const route of ["docs/photo-mcp/index.html", "en/docs/photo-mcp/index.html", "support/index.html", "en/support/index.html"])
    assert.ok(pages.includes(route), route);
  for (const name of pages) {
    const html = await readFile(join(root, name), "utf8");
    assert.ok(
      html.includes("googletagmanager.com/gtag/js?id=G-8LWN209BF9"),
      name,
    );
    assert.ok(html.includes("/assets/analytics.js"), name);
    assert.ok(html.includes(`<link rel="canonical" href="${publicUrl}`), name);
    assert.ok(
      html.includes(`<meta property="og:url" content="${publicUrl}`),
      name,
    );
    const imageTag = `<meta property="og:image" content="${publicUrl}assets/app-icon.png"`;
    if (name.replaceAll("\\", "/").endsWith("open/index.html")) {
      // A shared link's preview stays small: no image, because the photos travel in the message.
      assert.ok(!/og:image|twitter:image/.test(html), name);
    } else assert.ok(html.includes(imageTag), name);
    for (const [, value] of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
      if (value.startsWith("#") || /^https?:\/\//.test(value)) continue;
      assert.ok(value.startsWith(base), `${name}: ${value}`);
      let file = join(root, value.slice(base.length).split(/[?#]/)[0]);
      if ((await stat(file)).isDirectory()) file = join(file, "index.html");
      await access(file);
    }
    if (name.includes("download")) {
      const routePlatform =
        name.replaceAll("\\", "/").match(/download\/(ios|android|windows)\//)?.[1] ||
        "auto";
      assert.ok(
        html.includes(`data-download-platform="${routePlatform}"`),
        name,
      );
    }
  }
  const entry = await readFile(join(root, "assets/hero.js"), "utf8");
  for (const [, relative] of entry.matchAll(/import\(["']([^"']+)["']\)/g))
    await access(join(root, "assets", relative));
});

test("both promo guides have manual instructions, fixed stores and campaign-free metadata", async () => {
  for (const [locale, other] of [["", "en/"], ["en/", ""]]) {
    const html = await readFile(join(root, locale, "promo/guide/index.html"), "utf8");
    assert.ok(html.includes(`href="/${other}promo/guide/"`));
    assert.ok(html.includes(`data-ga-page="${publicUrl}${locale}promo/guide/"`));
    assert.ok(html.includes('<meta name="referrer" content="no-referrer"'));
    assert.ok(html.includes('<meta name="robots" content="noindex"'));
    assert.doesNotMatch(html, /[?&]code=|JSDCOMEBACK|BLUEWINGSME|BLUEW[I1]NGS1995|BLUEPH[O0]T[O0]2027|http-equiv="refresh"/i);
    assert.match(html, /<section id="ios">.*?href="https:\/\/apps.apple.com\//s);
    assert.match(html, /<section id="android">.*?href="https:\/\/play.google.com\//s);
    assert.ok(html.includes(locale ? "Redeem Offer Code" : "혜택 코드 사용"));
    assert.ok(html.includes(locale ? "Redeem code" : "코드 사용"));
  }
});

test("the two setup guides link to the published listings and expose all direct setup options without JavaScript", async () => {
  const sitemap = await readFile(join(root, "sitemap.xml"), "utf8");
  for (const [locale, other] of [["", "en/"], ["en/", ""]]) {
    const page = (dir) => readFile(join(root, locale, dir, "index.html"), "utf8");
    const [home, guide, docs] = await Promise.all([page(""), page("connect"), page("docs/photo-mcp")]);
    const link = `href="/${locale}connect/"`;
    assert.ok(home.includes(link) && docs.includes(link));
    assert.ok(sitemap.includes(`<loc>${publicUrl}${locale}connect/</loc>`));
    assert.ok(guide.includes(`href="/${other}connect/"`));
    assert.ok(guide.includes(`href="/${locale}docs/photo-mcp/"`));
    const sections = new Map([...guide.matchAll(/<section [^>]*id="([^"]+)"[^>]*>(.*?)<\/section>/gs)]
      .map(([, id, content]) => [id, content]));
    for (const id of ["claude", "chatgpt", "muse", "claude-code", "codex", "mcp"]) {
      assert.ok(guide.includes(`href="#${id}"`) && sections.has(id), id);
    }
    assert.ok(sections.get("claude").includes('href="https://claude.ai/directory/blue-photo"'));
    assert.ok(sections.get("chatgpt").includes('href="https://chatgpt.com/plugins/plugin_asdk_app_6b0716b7eb048191a13663fbece95597"'));
    const server = "https://bluewings.photo/mcp";
    assert.ok(sections.get("muse").includes(server));
    assert.ok(sections.get("claude-code").includes(`claude mcp add --transport http blue-photo ${server}`));
    assert.ok(sections.get("codex").includes(`codex mcp add blue-photo --url ${server}`));
    assert.ok(sections.get("mcp").includes(`<code>${server}</code>`));
  }
});

test("Pages keeps the tested redirect script, legal files, AdMob record and custom CNAME", async () => {
  assert.equal(await readFile(join(root, "CNAME"), "utf8"), "app.bluewings.photo\n");
  await access(join(root, ".nojekyll"));
  assert.equal(
    await readFile(join(root, "app-ads.txt"), "utf8"),
    "google.com, pub-7296211612708199, DIRECT, f08c47fec0942fa0\n",
  );
  assert.equal(
    await readFile(join(root, "assets/download.js"), "utf8"),
    await readFile(
      new URL("../dist/assets/download.js", import.meta.url),
      "utf8",
    ),
  );
  for (const name of await readdir(join(root, "legal"))) {
    assert.deepEqual(
      await readFile(join(root, "legal", name)),
      await readFile(new URL(`../public/legal/${name}`, import.meta.url)),
    );
  }
  assert.ok(
    (await readFile(join(root, "robots.txt"), "utf8")).includes(
      `${publicUrl}sitemap.xml`,
    ),
  );
  const sitemap = await readFile(join(root, "sitemap.xml"), "utf8");
  const locations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)];
  assert.ok(locations.length > 0);
  for (const [, location] of locations) assert.ok(location.startsWith(publicUrl));
});

test("the production tag configures a single sanitized first page view for each community and locale", async () => {
  const script = await readFile(join(root, "assets/analytics.js"), "utf8");
  const configure = (gaPage, search) => {
    const window = { location: { search } };
    const document = {
      querySelector: () => ({ dataset: { gaId: "G-8LWN209BF9", gaPage } }),
      addEventListener() {},
    };
    runInNewContext(script, { window, document, URL, URLSearchParams });
    return (window.dataLayer ?? []).map(command => Array.from(command));
  };
  for (const route of ["promo/", "en/promo/guide/", "download/android/"]) {
    const url = publicUrl + route;
    for (const [code, source, id] of [
      ["JSDC0MEBACK2027", "jsd", "bp27_jsd"],
      ["bluewingsme", "subeulmi", "bp27_sbm"],
      ["bluewings1995", "cheongbaekjeok", "bp27_cbj"],
      ["Bluephoto2027&fbclid=test-click", "junki_instagram", "bp27_ig"],
    ]) {
      const commands = configure(url, "?utm_source=spoof&code=" + code + "&utm_id=spoof");
      assert.deepEqual(Array.from(commands, cmd => cmd[0]), ["js", "config"]);
      const [, measurementId, config] = commands[1];
      assert.equal(measurementId, "G-8LWN209BF9");
      assert.equal(config.page_referrer, "");
      const location = new URL(config.page_location);
      assert.equal(location.origin + location.pathname, url);
      assert.deepEqual(Object.fromEntries(location.searchParams), {
        utm_source: source, utm_medium: "referral", utm_campaign: "premium_2027_" + source, utm_id: id,
      });
    }
    for (const query of ["", "?code=PRIVATE123", "?code=BLUEWINGSME&code=UNKNOWN", "?utm_source=fake"]) {
      assert.equal(configure(url, query)[1][2].page_location, url);
    }
    assert.equal(configure(url, "?code=BLUEWINGSME&preview=1").length, 0);
  }
  assert.deepEqual(configure(undefined, "?utm_source=normal")[1], ["config", "G-8LWN209BF9"]);
});
