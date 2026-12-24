import { expect, test } from '@playwright/test';
import { signUp } from './helpers';

// UTC+14 and UTC-12 are 26 hours apart, so at any moment at least one of them is on a different
// calendar day than the server, whatever its time zone. A date the server renders from its own
// clock then fails to hydrate in that browser.
const browserTimeZones = ['Pacific/Kiritimati', 'Etc/GMT+12'];
// The app's time zone (`src/libs/I18n.ts`): "today" is its date, whatever the browser or server says.
const todayInAppTimeZone = () =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Bangkok' }).format(new Date());

test.describe('Campus filters', () => {
  for (const timezoneId of browserTimeZones) {
    test(`hydrates without a mismatch in ${timezoneId}`, async ({ browser }) => {
      const context = await browser.newContext({ timezoneId });
      const page = await context.newPage();
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      page.on('console', (message) => {
        if (message.type() === 'error' && /hydrat|#418|did not match/iu.test(message.text())) {
          errors.push(message.text());
        }
      });

      await signUp(page);
      await page.goto('/dashboard/campus/filters');
      await expect(page.getByLabel('Start date')).toHaveValue(todayInAppTimeZone());
      await page.waitForLoadState('networkidle');

      expect(errors).toEqual([]);
      await context.close();
    });
  }
});
