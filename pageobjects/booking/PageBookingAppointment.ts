import type { Locator, Page } from '@playwright/test';

const englishMonths = Array.from({ length: 12 }, (_, month) =>
    new Intl.DateTimeFormat('en', { month: 'long', timeZone: 'UTC' }).format(Date.UTC(2000, month, 1))
);

function calendarDate(heading: string, day = 1): Date {
    const [month, year] = heading.trim().split(/\s+/);
    const index = englishMonths.indexOf(month);
    if (index < 0 || !/^\d{4}$/.test(year)) throw new Error(`Unexpected calendar month: ${heading}`);
    return new Date(Date.UTC(Number(year), index, day));
}

function remainingPlaces(label: string): number {
    const match = label.trim().match(/\b(\d+) places? remaining\.$/);
    if (!match) throw new Error(`Group appointment has no remaining-place count: "${label}"`);
    return Number(match[1]);
}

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

    dayButton(day: number): Locator {
        return this.page.locator('article button[aria-pressed]').filter({ hasText: new RegExp(`^${day}$`) });
    }

    timeOptionsStartingAt(time: string): Locator {
        if (!/^\d{2}:\d{2}$/.test(time)) throw new Error(`Unexpected start time: ${time}`);
        return this.page.getByRole('radio', { name: new RegExp(`^${time}\\s`) });
    }

    async showMonth(date: Date): Promise<boolean> {
        const target = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1);
        while (true) {
            const heading = await this.calendarMonth.innerText();
            const current = calendarDate(heading).getTime();
            if (current === target) return true;
            const button = current < target ? this.nextMonthButton : this.previousMonthButton;
            if (await button.isDisabled()) return false;
            await button.click();
            await this.calendarMonth.filter({ hasNotText: heading }).waitFor();
        }
    }

    // Both discovery methods run before the appointment under test is selected.
    async findFutureDateWithoutStart(time: string): Promise<Date | undefined> {
        const startingMonth = calendarDate(await this.calendarMonth.innerText());
        for await (const { month, date } of this.futureDates()) {
            const labels = await this.availableTimes.allInnerTexts();
            if (labels.length && labels.every(label => label.trim().split(/\s+/)[0] !== time)) {
                const replacement = calendarDate(month, Number(await date.innerText()));
                await this.showMonth(startingMonth);
                return replacement;
            }
        }
    }

    async findFutureSeedSlot(slotId: string): Promise<Date | undefined> {
        for await (const { month, date } of this.futureDates()) {
            const ids = await this.availableTimes.getByRole('radio').evaluateAll(inputs =>
                inputs.map(input => (input as HTMLInputElement).value)
            );
            if (ids.includes(slotId)) return calendarDate(month, Number(await date.innerText()));
        }
    }

    private async *futureDates() {
        await this.calendarMonth.waitFor();
        // The calendar opens on the studio's current month. Skip today and earlier days.
        let dates = this.availableDates.and(this.page.locator('button[aria-current="date"] ~ button'));

        while (true) {
            const month = await this.calendarMonth.innerText();
            for (const date of await dates.all()) {
                await date.click();
                // The pressed date and its time options render together.
                await date.and(this.selectedDate).waitFor();
                yield { month, date };
            }

            if (await this.nextMonthButton.isDisabled()) {
                return;
            }
            await this.clickNextMonth();
            await this.calendarMonth.filter({ hasNotText: month }).waitFor();
            dates = this.availableDates;
        }
    }

    async selectFutureDateWithTime(requiredTime?: string): Promise<boolean> {
        for await (const _date of this.futureDates()) {
            const labels = await this.availableTimes.allInnerTexts();
            if (requiredTime === undefined) {
                if (labels.length > 0) return true;
            } else {
                const starts = new Set(labels.map(label => label.trim().split(/\s+/)[0]));
                if (starts.has(requiredTime) && starts.size >= 2) return true;
            }
        }
        return false;
    }

    async selectGroupSlot(minimum: number, preferred: number, preparedSlotId?: string): Promise<number> {
        let fallback: { month: string; day: number; start: string } | undefined;
        for await (const { month, date } of this.futureDates()) {
            for (const option of await this.availableTimes.all()) {
                if (preparedSlotId && await option.getByRole('radio').getAttribute('value') !== preparedSlotId) continue;

                const label = await option.innerText();
                const count = remainingPlaces(label);
                if (count === preferred) {
                    await option.click();
                    return remainingPlaces(await this.selectedTime.innerText());
                }
                if (!preparedSlotId && !fallback && count >= minimum) {
                    fallback = { month, day: Number(await date.innerText()), start: label.trim().split(/\s+/)[0] };
                }
            }
        }

        if (!fallback) {
            throw new Error(preparedSlotId
                ? `Missing S2 precondition: expected future slot "${preparedSlotId}" with ${preferred} remaining places.`
                : `No future group appointment has at least ${minimum} remaining places.`);
        }

        // A later date or month could have the preferred capacity. Revisit the fallback only after the scan.
        while (await this.calendarMonth.innerText() !== fallback.month) {
            const month = await this.calendarMonth.innerText();
            await this.clickPreviousMonth();
            await this.calendarMonth.filter({ hasNotText: month }).waitFor();
        }
        await this.selectDate(fallback.day);
        await this.availableTimes.filter({ hasText: new RegExp(`^${fallback.start}\\s`) }).click();
        return remainingPlaces(await this.selectedTime.innerText());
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
