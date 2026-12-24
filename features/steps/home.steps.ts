import { Given } from '../support/fixtures';
import data from '../../utils/data.json';
import { PageManager } from '../../pageobjects/PageManager';
import { PageHome } from '../../pageobjects/PageHome';

type FixtureContext = {
    pageManager: PageManager;
};

const pageHome = (pageManager: PageManager): PageHome => pageManager.getPageHome();

Given('I open the English AnnaGuara home page', async ({ pageManager }: FixtureContext) => {
    await pageHome(pageManager).goto(data.ui.url);
})