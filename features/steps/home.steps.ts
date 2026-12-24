import { expect } from '@playwright/test';
import { Given, Then, type FixtureContext } from '../support/fixtures';
import type { PageManager } from '../../pageobjects/PageManager';
import type { PageHome } from '../../pageobjects/PageHome';
import data from '../../utils/data.json';

const pageHome = (pageManager: PageManager): PageHome =>
    pageManager.getPageHome();

Given('I open the English AnnaGuara home page', async ({ pageManager }: FixtureContext) => {
    await pageHome(pageManager).goto(data.ui.url);
});

Then('I see the English home page heading', async ({ pageManager }: FixtureContext) => {
    await expect(pageHome(pageManager).englishHeading).toBeVisible();
});
