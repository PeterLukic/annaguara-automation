import { Page, Locator } from '@playwright/test';

export class PageBooking {
    readonly page: Page;

    // Appointment Summary Locators
    readonly appointmentSummary: Locator;
    readonly appointmentSummaryTitle: Locator;
    readonly serviceName: Locator;
    readonly serviceDuration: Locator;
    readonly appointmentDateTime: Locator;
    readonly totalPrice: Locator;

    constructor(page: Page) {
        this.page = page;

        this.appointmentSummary = page.locator('aside').filter({
            has: page.getByRole('heading', {
                name: /^(Appointment summary|Povzetek termina)$/
            })
        });

        this.appointmentSummaryTitle =
            this.appointmentSummary.getByRole('heading', { level: 2 });

        this.serviceName =
            this.appointmentSummary.locator('dl > div').first()
                .locator('dd').first();

        this.serviceDuration =
            this.appointmentSummary.locator('dl > div').first()
                .locator('dd').nth(1);

        this.appointmentDateTime =
            this.appointmentSummary.locator('dl > div').nth(1)
                .locator('dd');

        this.totalPrice =
            this.appointmentSummary.locator('[aria-live="polite"] strong');
    }

    // Actions
    async getServiceName(): Promise<string> {
        return this.serviceName.innerText();
    }

    async getServiceDuration(): Promise<string> {
        return this.serviceDuration.innerText();
    }

    async getAppointmentDateTime(): Promise<string> {
        return this.appointmentDateTime.innerText();
    }

    async getTotalPrice(): Promise<string> {
        return this.totalPrice.innerText();
    }
}