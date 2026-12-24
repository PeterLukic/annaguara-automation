import type { Locator, Page } from '@playwright/test';

export class PageHome {
    readonly page: Page;
    readonly englishHeading: Locator;
    readonly bookAppointmentLink: Locator;

    constructor(page: Page) {
        this.page = page;
        this.englishHeading = page.getByRole('heading', { name: 'From Action to Harmony', exact: true });
        this.bookAppointmentLink = page.getByRole('main').getByRole('link', {
            name: 'Book an appointment', exact: true
        });
    }

    async goto(url: string): Promise<void> {
        await this.page.goto(url);
    }

    async clickBookAppointment(): Promise<void> {
        await this.bookAppointmentLink.click();
    }
}
