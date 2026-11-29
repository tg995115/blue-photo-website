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
  assert.equal(pages.length, 25);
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
