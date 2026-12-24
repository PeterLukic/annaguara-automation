import { Page } from 'playwright';
import { PageHome } from './PageHome';

export class PageManager {
    private readonly page: Page;
    private readonly pageHome: PageHome;


    constructor(page: Page) {
        this.page = page;
        this.pageHome = new PageHome(page);
 
    }

      getPageHome(): PageHome {
        return this.pageHome;
    }
}