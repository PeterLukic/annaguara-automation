import type { Locator, Page } from '@playwright/test';

export class PageBookingReview {
    readonly title: Locator;
    readonly serviceName: Locator;
    readonly serviceDuration: Locator;
    readonly appointmentDateTime: Locator;
    readonly fullName: Locator;
    readonly email: Locator;
    readonly phone: Locator;
    readonly totalPrice: Locator;
    readonly pricePerParticipant: Locator;
    readonly freePriceSummary: Locator;
    readonly freeLabel: Locator;
    readonly paymentMethod: Locator;
    readonly policyToggle: Locator;
    readonly backButton: Locator;
    readonly confirmButton: Locator;
    readonly confirmedTitle: Locator;
    readonly pendingTitle: Locator;
    readonly confirmationMessage: Locator;
    readonly reservationStatus: Locator;
    readonly bookingReference: Locator;

    constructor(readonly page: Page) {
        const article = page.locator('main article');
        const valueFor = (label: RegExp): Locator =>
            article.locator('dt').filter({ hasText: label })
                .locator('xpath=following-sibling::dd[1]');

        this.title = article.getByRole('heading', {
            name: /^(Review your appointment|Preglejte rezervacijo)$/
        });
        this.serviceName = valueFor(/^(Service|Storitev)$/);
        this.serviceDuration = this.serviceName.locator('xpath=following-sibling::dd[1]');
        this.appointmentDateTime = valueFor(/^(Date and time|Datum in ura)$/);
        this.fullName = valueFor(/^(Full name|Ime in priimek)$/);
        this.email = valueFor(/^(Email address|E-poštni naslov)$/);
        this.phone = valueFor(/^(Telephone number|Telefonska številka)$/);
        this.totalPrice = valueFor(/^(Total price|Skupna cena)$/);
        this.pricePerParticipant = valueFor(/^(Price per participant|Cena na osebo)$/);
        // Free group bookings use a notice instead of the paid booking's definition list.
        this.freePriceSummary = article.locator('p').filter({ hasText: /^(Total price|Skupna cena)\s/ });
        this.freeLabel = this.freePriceSummary.locator(':scope > strong');
        this.paymentMethod = valueFor(/^(Payment method|Način plačila)$/);
        this.policyToggle = article.locator('details > summary');
        this.backButton = article.getByRole('button', { name: /^(Back|Nazaj)$/ });
        this.confirmButton = article.getByRole('button', {
            name: /^(Confirm example appointment|Potrdi vzorčno rezervacijo)$/
        });
        this.confirmedTitle = article.getByRole('heading', {
            name: /^(Reservation confirmed|Rezervacija je potrjena)$/
        });
        this.pendingTitle = article.getByRole('heading', {
            name: /^(Reservation pending confirmation|Rezervacija čaka na potrditev)$/
        });
        this.confirmationMessage = article.locator('h2 + p');
        this.reservationStatus = article.locator('p')
            .filter({ hasText: /^(Reservation status|Stanje rezervacije):/ }).locator('span');
        this.bookingReference = article.locator('p')
            .filter({ hasText: /^(Booking reference|Številka rezervacije)\s/ }).locator('strong');
    }

    async togglePaymentPolicy(): Promise<void> {
        await this.policyToggle.click();
    }

    async clickBack(): Promise<void> {
        await this.backButton.click();
    }

    async clickConfirmBooking(): Promise<void> {
        await this.confirmButton.click();
    }
}
