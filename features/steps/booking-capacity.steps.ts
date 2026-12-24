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

type GroupPrice = NonNullable<FixtureContext['bookingState']['groupPrice']>;

const groupPriceRow = (pageManager: PageManager, basis: GroupPrice['basis']) =>
    basis === 'booking' ? pageBooking(pageManager).pricePerBooking : pageBooking(pageManager).pricePerParticipant;

function groupPricing({ bookingState }: FixtureContext) {
    const { service, groupPrice, groupSlot } = bookingState;
    if (!service || !groupPrice || !groupSlot) {
        throw new Error('Verify the group service and price, then select an appointment before changing the quantity.');
    }
    return { service, groupPrice, ...groupSlot };
}

async function expectGroupOffer(
    { pageManager, bookingState }: FixtureContext, service: string, minutes: number,
    amount: number, basis: GroupPrice['basis']
) {
    const price = euros(amount);
    await expect(pageBookingAppointment(pageManager).selectedService).toHaveAccessibleName(
        `${service} Duration ${minutes} min Price per ${basis} ${price}`
    );
    await expect(pageBooking(pageManager).serviceName).toHaveText(service);
    await expect(pageBooking(pageManager).serviceDuration).toHaveText(`${minutes} min`);
    await expect(groupPriceRow(pageManager, basis)).toHaveText(price);
    bookingState.service = { name: service, minutes };
    bookingState.groupPrice = { basis, euros: amount };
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

async function expectGroupTotal(context: FixtureContext, quantity: number, statedTotal?: string) {
    const { service, groupPrice, dateTime } = groupPricing(context);
    const total = euros(groupPrice.basis === 'booking' ? groupPrice.euros : quantity * groupPrice.euros);
    if (statedTotal !== undefined) expect(total).toBe(statedTotal);
    await expectQuantityAndTotal(context.pageManager, quantity, total);
    await expect(groupPriceRow(context.pageManager, groupPrice.basis)).toHaveText(euros(groupPrice.euros));
    await expect(pageBooking(context.pageManager).serviceName).toHaveText(service.name);
    await expect(pageBooking(context.pageManager).serviceDuration).toHaveText(`${service.minutes} min`);
    await expect(pageBooking(context.pageManager).appointmentDateTime).toHaveText(dateTime, { useInnerText: true });
}

Then('{string} lasts {int} minutes and costs {int} euros per participant',
    async ({ pageManager, bookingState }: FixtureContext, service: string, minutes: number, eurosEach: number) => {
        await expectGroupOffer({ pageManager, bookingState }, service, minutes, eurosEach, 'participant');
    }
);

Then('{string} lasts {int} minutes and costs {int} euros per booking',
    async ({ pageManager, bookingState }: FixtureContext, service: string, minutes: number, amount: number) => {
        await expectGroupOffer({ pageManager, bookingState }, service, minutes, amount, 'booking');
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
        await expectGroupTotal({ pageManager, bookingState }, quantity, total);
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
            await expectGroupTotal(context, quantity);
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
            await expectGroupTotal(context, quantity);
        }
    }
);

Then('I cannot remove another participant', async ({ pageManager }: FixtureContext) => {
    await expect(pageBookingDetails(pageManager).decreaseButton).toBeDisabled();
});

When('I return from Details to Appointment', async ({ pageManager }: FixtureContext) => {
    await pageBookingDetails(pageManager).clickBack();
    await expect(pageBookingAppointment(pageManager).appointmentTitle).toBeVisible();
});

Then('the previous appointment selection is cleared', async ({ pageManager }: FixtureContext) => {
    await expect(pageBookingAppointment(pageManager).selectedDate).toHaveCount(0);
    await expect(pageBookingAppointment(pageManager).selectedTime).toHaveCount(0);
    await expect(pageBooking(pageManager).appointmentDateTime).toHaveText('No appointment selected yet');
});

Then('the individual booking has no quantity controls and totals {string}',
    async ({ pageManager, bookingState }: FixtureContext, total: string) => {
        const service = bookingState.service;
        if (!service) throw new Error('Verify the individual service before checking its Details summary.');
        await expect(pageBookingDetails(pageManager).quantity).toHaveCount(0);
        await expect(pageBookingDetails(pageManager).increaseButton).toHaveCount(0);
        await expect(pageBookingDetails(pageManager).decreaseButton).toHaveCount(0);
        await expect(pageBooking(pageManager).participantCount).toHaveCount(0);
        await expect(pageBooking(pageManager).serviceName).toHaveText(service.name);
        await expect(pageBooking(pageManager).serviceDuration).toHaveText(`${service.minutes} min`);
        await expect(pageBooking(pageManager).totalPrice).toHaveText(total);
    }
);
