import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { assert } from "../helpers/runner.mjs";
import {
  clickByA11yId,
  waitForA11yId,
  waitForAppReady,
  waitForKnitEnabled,
  waitForText,
} from "../helpers/selectors.mjs";
import { buildMinimalPat } from "../fixtures/buildMinimalPat.mjs";

/**
 * Lets a simulated knit run all the way to natural completion (no cancel)
 * and checks the UI resets to the idle state - cancel-button goes away,
 * knit-button comes back - the same way it does after an explicit cancel.
 */
export async function knitNaturalCompletionSpec(ctx) {
  const { page } = ctx;
  await waitForAppReady(page);
  const tmpPath = path.join(os.tmpdir(), `ayab-e2e-completion-${Date.now()}.pat`);
  fs.writeFileSync(tmpPath, buildMinimalPat({ width: 2, height: 2 }));

  try {
    const fileInput = await page.waitForSelector('pierce/input[type="file"]', {
      timeout: 15000,
    });
    await fileInput.uploadFile(tmpPath);
    await waitForKnitEnabled(page);
    await clickByA11yId(page, "infinite-repeat-toggle");
    await clickByA11yId(page, "knit-button");
    await waitForA11yId(page, "cancel-button");
    await waitForText(page, "Progress:");

    // Let the deterministic two-row simulation complete instead of cancelling.
    await waitForText(page, "Pattern completed", 60000);
    await waitForA11yId(page, "knit-button", 15000);

    const knitLabel = await page.$eval(
      'pierce/[id="knit-button"]',
      (el) => el.textContent ?? "",
    );
    assert(
      knitLabel.includes("Knit"),
      "Knit button should return to idle label after natural completion",
    );

    const cancelButton = await page.$('pierce/[id="cancel-button"]');
    assert(
      cancelButton === null,
      "Cancel button should be gone after natural completion",
    );
  } finally {
    fs.unlinkSync(tmpPath);
  }
}
