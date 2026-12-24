import { Page, Locator, expect } from '@playwright/test';

export class PageHome {
    // Locators
    readonly page: Page;

    constructor(page: Page) {
        this.page = page;
      
    }

    /**
     * Navigate to the home page
    */
    async goto(url: string): Promise<void> {
        await this.page.goto(url);
    }

}