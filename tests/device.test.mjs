import test from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const base = process.env.RUSTYSOFT_URL || 'http://127.0.0.1:3000';
const browser = await chromium.launch({ channel: 'msedge' });
test.after(() => browser.close());

for (const [platform, agent, slug, host] of [
  ['Windows', 'Windows NT 10.0', 'zed', 'zed.dev'],
  ['macOS', 'Macintosh', 'zed', 'zed.dev'],
  ['Linux', 'X11; Linux x86_64', 'starship', 'github.com'],
  ['Android', 'Linux; Android 14', 'rustdesk', 'rustdesk.com'],
  ['iOS', 'iPhone; CPU iPhone OS 17', 'rustdesk', 'apps.apple.com'],
  ['iOS', 'Macintosh', 'rustdesk', 'apps.apple.com']
]) {
  test(`${platform} download on ${agent}`, async () => {
    const page = await browser.newPage({ viewport: { width: 360, height: 800 } });
    try {
      await page.addInitScript(({ agent, platform }) => {
        Object.defineProperties(navigator, {
          userAgent: { value: 'Mozilla/5.0 (' + agent + ')' },
          platform: { value: agent === 'Macintosh' ? 'MacIntel' : '' },
          userAgentData: { value: undefined },
          maxTouchPoints: { value: platform === 'iOS' ? 5 : 0 }
        });
      }, { agent, platform });
      await page.goto(base + '/software/' + slug);
      const link = page.locator('#device-download');
      assert.equal(await page.locator('#device-platform').inputValue(), platform);
      assert.ok(await link.isVisible());
      assert.equal(new URL(await link.getAttribute('href')).hostname, host);
      assert.ok(await page.evaluate(() => document.body.scrollWidth === innerWidth));
      if (platform === 'Android') {
        await page.goto(base + '/software/zed');
        assert.ok(await link.isHidden());
        await page.locator('#device-platform').selectOption('Windows');
        assert.equal(await link.getAttribute('href'), 'https://zed.dev/download');
      }
    } finally {
      await page.close();
    }
  });
}

test('release checks reject redirects and only show matching assets', async () => {
  const page = await browser.newPage();
  try {
    await page.goto(base + '/software/deno');
    const project = 'https://github.com/denoland/deno/releases/tag/test';
    const asset = 'https://github.com/denoland/deno/releases/download/test/deno-test-x86_64-pc-windows-msvc.zip';
    let url = 'https://example.org/untrusted';
    await page.route('https://api.github.com/repos/denoland/deno/releases/latest', route =>
      route.fulfill({ json: { html_url: url, tag_name: 'test', assets: [{ name: 'deno-test-x86_64-pc-windows-msvc.zip', browser_download_url: asset, size: 1024 }], draft: false, prerelease: false } }));
    const picker = page.locator('#device-platform');
    const button = page.locator('#check-download');
    const download = page.locator('#device-download');
    await picker.selectOption('Windows');
    await button.click();
    await page.getByText(/Could not verify a download/).waitFor({ timeout: 4000 });
    assert.ok(await download.isHidden());
    url = project;
    await button.click();
    await download.waitFor({ timeout: 4000 });
    assert.equal(await download.getAttribute('href'), asset);
    await picker.selectOption('Linux');
    assert.ok(await download.isHidden());
  } finally {
    await page.close();
  }
});
