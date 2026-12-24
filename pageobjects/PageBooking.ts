import { Page, Locator } from '@playwright/test';

export class PageBooking {
    readonly page: Page;
    readonly progressSteps: Locator;

    // Appointment Summary Locators
    readonly appointmentSummary: Locator;
    readonly appointmentSummaryTitle: Locator;
    readonly serviceName: Locator;
    readonly serviceDuration: Locator;
    readonly appointmentDateTime: Locator;
    readonly pricePerParticipant: Locator;
    readonly pricePerBooking: Locator;
    readonly participantCount: Locator;
    readonly totalPrice: Locator;

    constructor(page: Page) {
        this.page = page;
        this.progressSteps = page.getByRole('list', {
            name: /^(Booking preview steps|Koraki predogleda rezervacije)$/
        }).getByRole('listitem');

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

        this.pricePerParticipant = this.appointmentSummary.locator('dt')
            .filter({ hasText: /^(Price per participant|Cena na osebo)$/ })
            .locator('xpath=following-sibling::dd[1]');

        this.pricePerBooking = this.appointmentSummary.locator('dt')
            .filter({ hasText: /^(Price per booking|Cena na rezervacijo)$/ })
            .locator('xpath=following-sibling::dd[1]');

        this.participantCount = this.appointmentSummary.locator('dt')
            .filter({ hasText: /^(Number of children|Number of participants|Število otrok|Število udeležencev)$/ })
            .locator('xpath=following-sibling::dd[1]');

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
