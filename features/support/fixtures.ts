import { test as base, createBdd } from 'playwright-bdd';
import { PageManager } from '../../pageobjects/PageManager';

type BookingState = {
    service?: { name: string; minutes: number };
    appointment?: { dateTime: string; price: string };
    replacementDate?: Date;
    chosenTime?: { date: string; label: string };
    groupPrice?: { basis: 'participant' | 'booking'; euros: number };
    groupSlot?: { remainingPlaces: number; dateTime: string };
};

export type FixtureContext = {
    pageManager: PageManager;
    bookingState: BookingState;
};

export const methods = base.extend<FixtureContext>({
    pageManager: async ({ page }, use) => {
        const pageManager = new PageManager(page);
        await use(pageManager);
    },
    bookingState: async ({}, use) => {
        await use({});
    },
});

export const { Given, Then, When, Before } = createBdd(methods);
