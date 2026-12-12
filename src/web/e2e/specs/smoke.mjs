import { assert } from "../helpers/runner.mjs";
import {
  clickByA11yId,
  waitForAppReady,
  waitForA11yId,
  waitForText,
} from "../helpers/selectors.mjs";

export async function smokeSpec(ctx) {
  const { page } = ctx;
  await waitForAppReady(page);
  await waitForA11yId(page, "settings-button");
  await waitForA11yId(page, "knit-button");
  await waitForA11yId(page, "preview-empty-state");
  await waitForA11yId(page, "preview-browse-samples");
  await waitForText(page, "Open pattern");

  const pageText = await page.evaluate(() => {
    const roots = [document];
    const text = [];
    while (roots.length > 0) {
      const root = roots.pop();
      text.push(root.textContent ?? "");
      for (const element of root.querySelectorAll("*")) {
        if (element.shadowRoot) roots.push(element.shadowRoot);
      }
    }
    return text.join("\n");
  });
  assert(
    !pageText.includes("Open job"),
    "The main preview should not render the job file dialog",
  );

  const settingsText = await page.$eval(
    'pierce/[id="settings-button"]',
    (el) => el.textContent ?? "",
  );
  assert(settingsText.includes("Settings"), "Settings button should render");

  await clickByA11yId(page, "settings-button");
  await waitForA11yId(page, "preferences-panel", 15000);
  await waitForA11yId(page, "hardware-test-button");
  await waitForA11yId(page, "about-button");
  await waitForA11yId(page, "settings-modal-close");
  await clickByA11yId(page, "settings-modal-close");
  await waitForA11yId(page, "knit-button");

  const title = await page.title();
  assert(title.length > 0, "Page title should be set");

  const benign = ctx.consoleErrors.filter(
    (line) =>
      !/ResizeObserver loop/i.test(line) &&
      !/Failed to load resource.*404/i.test(line),
  );
  assert(benign.length === 0, `Unexpected console errors: ${benign.join("; ")}`);
}
