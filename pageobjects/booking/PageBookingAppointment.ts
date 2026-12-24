import { Page, Locator } from '@playwright/test';

export class PageBookingAppointment {
    readonly page: Page;

    // Appointment Locators
    readonly appointmentTitle: Locator;
    readonly currentStep: Locator;
    readonly serviceOptions: Locator;
    readonly firstServiceCard: Locator;
    readonly selectedService: Locator;

    // Calendar Locators
    readonly previousMonthButton: Locator;
    readonly nextMonthButton: Locator;
    readonly calendarMonth: Locator;
    readonly availableDates: Locator;
    readonly selectedDate: Locator;

    // Time Locators
    readonly availableTimes: Locator;
    readonly selectedTime: Locator;

    // Navigation Locators
    readonly continueButton: Locator;

    constructor(page: Page) {
        this.page = page;

        // Appointment
        this.appointmentTitle = page.getByRole('heading', {
            name: /^(Choose an appointment|Izberite termin)$/
        });
        this.currentStep = page.locator('article li[aria-current="step"]');

        this.serviceOptions = page.locator(
            'label:has(input[name="booking-service"])'
        );
        this.firstServiceCard = this.serviceOptions.first();
        this.selectedService = page.locator('input[name="booking-service"]:checked');

        // Calendar
        this.previousMonthButton = page.getByRole('button', {
            name: /^(Previous month|Prejšnji mesec)$/
        });

        this.nextMonthButton = page.getByRole('button', {
            name: /^(Next month|Naslednji mesec)$/
        });

        this.calendarMonth = page.locator('article h3');

        this.availableDates = page.locator(
            'article button[aria-pressed]:enabled'
        );

        this.selectedDate = page.locator(
            'article button[aria-pressed="true"]'
        );

        // Available Times
        this.availableTimes = page.locator(
            'label:has(input[name="demo-time"]:enabled)'
        );

        this.selectedTime = page.locator(
            'label:has(input[name="demo-time"]:checked)'
        );

        // Navigation
        this.continueButton = page.getByRole('button', {
            name: /^(Continue to details|Nadaljuj na podatke)$/
        });
    }

    async goto(homeUrl: string): Promise<void> {
        await this.page.goto(`${homeUrl}/booking`);
    }

    // Service Actions
    serviceCard(serviceName: string): Locator {
        return this.serviceOptions.filter({
            has: this.page.getByText(serviceName, { exact: true })
        });
    }

    async selectService(serviceName: string): Promise<void> {
        await this.serviceCard(serviceName).click();
    }

    // Calendar Actions
    async clickNextMonth(): Promise<void> {
        await this.nextMonthButton.click();
    }

    async clickPreviousMonth(): Promise<void> {
        await this.previousMonthButton.click();
    }

    async selectFirstAvailableDate(): Promise<void> {
        await this.availableDates.first().click();
    }

    async selectFutureDateWithTime(requiredTime?: string): Promise<boolean> {
        await this.calendarMonth.waitFor();
        // The calendar opens on the studio's current month. Skip today and earlier days.
        let dates = this.availableDates.and(this.page.locator('button[aria-current="date"] ~ button'));

        while (true) {
            const month = await this.calendarMonth.innerText();
            for (const date of await dates.all()) {
                await date.click();
                // The pressed date and its time options render together.
                await date.and(this.selectedDate).waitFor();
                const labels = await this.availableTimes.allInnerTexts();
                // S4 only needs one open slot. T1 still requires a specific start and another option.
                if (requiredTime === undefined) {
                    if (labels.length > 0) return true;
                    continue;
                }
                const starts = new Set(labels.map(label => label.trim().split(/\s+/)[0]));
                if (starts.has(requiredTime) && starts.size >= 2) {
                    return true;
                }
            }

            if (await this.nextMonthButton.isDisabled()) {
                return false;
            }
            await this.clickNextMonth();
            await this.calendarMonth.filter({ hasNotText: month }).waitFor();
            dates = this.availableDates;
        }
    }

    async getSelectedDate(): Promise<string> {
        return `${await this.selectedDate.innerText()} ${await this.calendarMonth.innerText()}`;
    }

    async selectDate(day: number): Promise<void> {
        await this.availableDates.filter({
            hasText: new RegExp(`^${day}$`)
        }).click();
    }

    // Time Actions
    async getSelectedGroupTime(): Promise<{ range: string; minutes: number }> {
        // Group labels show a time range and zone followed by the remaining capacity.
        const label = (await this.selectedTime.innerText()).trim();
        const slot = label.match(/^(\d{2}):(\d{2}) – (\d{2}):(\d{2}) \(CES?T\)/);
        if (!slot) throw new Error(`Unexpected group time range in "${label}"`);

        const [range, startHour, startMinute, endHour, endMinute] = slot;
        const start = Number(startHour) * 60 + Number(startMinute);
        const end = Number(endHour) * 60 + Number(endMinute);
        return { range, minutes: end - start };
    }

    async selectFirstAvailableTime(): Promise<void> {
        await this.availableTimes.first().click();
    }

    async selectTime(time: string): Promise<void> {
        await this.availableTimes.filter({
            hasText: time
        }).click();
    }

    // Navigation Actions
    async clickContinue(): Promise<void> {
        await this.continueButton.click();
    }
}
