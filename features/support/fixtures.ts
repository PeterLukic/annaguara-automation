import { test as base, createBdd } from 'playwright-bdd';
import { PageManager } from '../../pageobjects/PageManager';

type BookingState = {
  service?: { name: string; minutes: number };
  appointment?: { dateTime: string; price: string };
};

type BookingFixtures = {
  pageManager: PageManager;
  bookingState: BookingState;
};

export const methods = base.extend<BookingFixtures>({
  pageManager: async ({ page }, use) => {
    const pageManager = new PageManager(page);
    await use(pageManager);
  },
  bookingState: async ({}, use) => {
    await use({});
  },
});

export const { Given, Then, When, Before } = createBdd(methods);
