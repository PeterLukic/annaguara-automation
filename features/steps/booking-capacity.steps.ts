import { expect } from '@playwright/test';
import { methods, Then, When, type FixtureContext } from '../support/fixtures';
import type { PageManager } from '../../pageobjects/PageManager';
import type { PageBooking } from '../../pageobjects/PageBooking';
import type { PageBookingAppointment } from '../../pageobjects/booking/PageBookingAppointment';
import type { PageBookingDetails } from '../../pageobjects/booking/PageBookingDetails';

const pageBooking = (pageManager: PageManager): PageBooking =>
    pageManager.getPageBooking();

const pageBookingAppointment = (pageManager: PageManager): PageBookingAppointment =>
    pageManager.getPageBookingAppointment();

const pageBookingDetails = (pageManager: PageManager): PageBookingDetails =>
    pageManager.getPageBookingDetails();

const euros = (amount: number): string => `€${amount.toFixed(2)}`;

function groupPricing({ bookingState }: FixtureContext) {
    const { unitPriceEuros, groupSlot } = bookingState;
    if (unitPriceEuros === undefined || !groupSlot) {
        throw new Error('Verify the unit price and select a group appointment before changing the quantity.');
    }
    return { unitPriceEuros, ...groupSlot };
}

async function rememberGroupSlot(context: FixtureContext, count: number) {
    const { pageManager, bookingState } = context;
    const { range, minutes } = await pageBookingAppointment(pageManager).getSelectedGroupTime();
    expect(minutes).toBe(bookingState.service?.minutes);
    const dateTime = `${await pageBookingAppointment(pageManager).getSelectedDate()} ${range}`;
    await expect(pageBooking(pageManager).appointmentDateTime).toHaveText(dateTime, { useInnerText: true });
    bookingState.groupSlot = { remainingPlaces: count, dateTime };
}

async function expectQuantityAndTotal(pageManager: PageManager, quantity: number, total: string) {
    await expect(pageBookingDetails(pageManager).quantity).toHaveText(String(quantity));
    await expect(pageBooking(pageManager).participantCount).toHaveText(String(quantity));
    await expect(pageBooking(pageManager).totalPrice).toHaveText(total);
}

async function expectPerParticipantTotal(context: FixtureContext, quantity: number, statedTotal?: string) {
    const { unitPriceEuros, dateTime } = groupPricing(context);
    const total = euros(quantity * unitPriceEuros);
    if (statedTotal !== undefined) expect(total).toBe(statedTotal);
    await expectQuantityAndTotal(context.pageManager, quantity, total);
    await expect(pageBooking(context.pageManager).pricePerParticipant).toHaveText(euros(unitPriceEuros));
    await expect(pageBooking(context.pageManager).appointmentDateTime).toHaveText(dateTime, { useInnerText: true });
}

Then('{string} lasts {int} minutes and costs {int} euros per participant',
    async ({ pageManager, bookingState }: FixtureContext, service: string, minutes: number, eurosEach: number) => {
        await expect(pageBookingAppointment(pageManager).selectedService).toHaveAccessibleName(
            `${service} Duration ${minutes} min Price per participant ${euros(eurosEach)}`
        );
        await expect(pageBooking(pageManager).serviceName).toHaveText(service);
        await expect(pageBooking(pageManager).serviceDuration).toHaveText(`${minutes} min`);
        await expect(pageBooking(pageManager).pricePerParticipant).toHaveText(euros(eurosEach));
        bookingState.service = { name: service, minutes };
        bookingState.unitPriceEuros = eurosEach;
    }
);

When('I choose the prepared S2 appointment with {int} places remaining',
    async ({ pageManager, bookingState }: FixtureContext, remaining: number) => {
        const slotId = process.env.AG17_S2_SLOT_ID?.trim();
        if (!slotId) {
            methods.skip(true, 'S2 requires an independently verified five-place slot with two occupied. Set AG17_S2_SLOT_ID.');
            return;
        }
        const count = await pageBookingAppointment(pageManager).selectGroupSlot(remaining, remaining, slotId);
        expect(count, 'Remaining places on the verified S2 slot').toBe(remaining);
        await rememberGroupSlot({ pageManager, bookingState }, count);
    }
);

When('I choose a future group appointment with at least {int} places, preferring exactly {int}',
    async ({ pageManager, bookingState }: FixtureContext, minimum: number, preferred: number) => {
        const count = await pageBookingAppointment(pageManager).selectGroupSlot(minimum, preferred);
        expect(count, 'Available places on the selected group appointment').toBeGreaterThanOrEqual(minimum);
        await rememberGroupSlot({ pageManager, bookingState }, count);
    }
);

Then('the quantity is {int} and the summary total is {string}',
    async ({ pageManager, bookingState }: FixtureContext, quantity: number, total: string) => {
        if (bookingState.unitPriceEuros === undefined) {
            await expectQuantityAndTotal(pageManager, quantity, total);
            return;
        }
        await expectPerParticipantTotal({ pageManager, bookingState }, quantity, total);
    }
);

When('I add one participant', async ({ pageManager }: FixtureContext) => {
    await pageBookingDetails(pageManager).increaseQuantity();
});

When('I add participants one at a time up to the available capacity',
    async ({ pageManager, bookingState }: FixtureContext) => {
        const context = { pageManager, bookingState };
        const { remainingPlaces } = groupPricing(context);
        await expect(pageBookingDetails(pageManager).quantity).toHaveText('1');
        for (let quantity = 2; quantity <= remainingPlaces; quantity++) {
            await pageBookingDetails(pageManager).increaseQuantity();
            await expectPerParticipantTotal(context, quantity);
        }
    }
);

Then('I cannot add another participant', async ({ pageManager }: FixtureContext) => {
    await expect(pageBookingDetails(pageManager).increaseButton).toBeDisabled();
});

When('I remove participants one at a time back to {int}',
    async ({ pageManager, bookingState }: FixtureContext, target: number) => {
        const context = { pageManager, bookingState };
        const { remainingPlaces } = groupPricing(context);
        await expect(pageBookingDetails(pageManager).quantity).toHaveText(String(remainingPlaces));
        for (let quantity = remainingPlaces - 1; quantity >= target; quantity--) {
            await pageBookingDetails(pageManager).decreaseQuantity();
            await expectPerParticipantTotal(context, quantity);
        }
    }
);

Then('I cannot remove another participant', async ({ pageManager }: FixtureContext) => {
    await expect(pageBookingDetails(pageManager).decreaseButton).toBeDisabled();
});
