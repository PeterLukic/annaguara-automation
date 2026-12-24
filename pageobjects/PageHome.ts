import { Page, Locator } from '@playwright/test';

export class PageHome {
    // Locators
    readonly page: Page;
    readonly bookAppointmentLink: Locator;

    constructor(page: Page) {
        this.page = page;
        this.bookAppointmentLink = page.getByRole('main').getByRole('link', {
            name: 'Book an appointment', exact: true
        });
    }

    /**
     * Navigate to the home page
    */
    async goto(url: string): Promise<void> {
        await this.page.goto(url);
    }

    async clickBookAppointment(): Promise<void> {
        await this.bookAppointmentLink.click();
    }
}
