import { expect } from '@playwright/test';
import { Given, When, Then, type FixtureContext } from '../support/fixtures';
import type { PageManager } from '../../pageobjects/PageManager';
import type { PageBookingAppointment } from '../../pageobjects/booking/PageBookingAppointment';
import type { PageBooking } from '../../pageobjects/PageBooking';
import type { PageBookingDetails } from '../../pageobjects/booking/PageBookingDetails';
import type { PageHome } from '../../pageobjects/PageHome';
import data from '../../utils/data.json';

const pageBookingAppointment = (pageManager: PageManager): PageBookingAppointment =>
    pageManager.getPageBookingAppointment();

const pageBooking = (pageManager: PageManager): PageBooking =>
    pageManager.getPageBooking();

const pageBookingDetails = (pageManager: PageManager): PageBookingDetails =>
    pageManager.getPageBookingDetails();

const pageHome = (pageManager: PageManager): PageHome =>
    pageManager.getPageHome();

When('I follow the Book an appointment link on the home page', async ({ pageManager }: FixtureContext) => {
    await pageHome(pageManager).clickBookAppointment();
});

Then('I see the first booking step with service cards and the appointment summary', async ({ pageManager }: FixtureContext) => {
    await expect(pageBookingAppointment(pageManager).page).toHaveURL(`${data.ui.url}/booking`);
    await expect(pageBookingAppointment(pageManager).currentStep).toHaveText(/^1\.\s*Appointment$/);
    await expect(pageBookingAppointment(pageManager).appointmentTitle).toBeVisible();
    await expect(pageBookingAppointment(pageManager).firstServiceCard, 'Expected a bookable service card').toBeVisible();
    await expect(pageBooking(pageManager).appointmentSummary).toBeVisible();
    await expect(pageBooking(pageManager).appointmentSummaryTitle).toHaveText('Appointment summary');
});

Given('I open the English booking page', async ({ pageManager }: FixtureContext) => {
    await pageBookingAppointment(pageManager).goto(data.ui.url);
});

When('I select the service {string}', async ({ pageManager, bookingState }: FixtureContext, service: string) => {
    await expect(pageBookingAppointment(pageManager).serviceCard(service), `Required service card: ${service}`).toBeVisible();
    await pageBookingAppointment(pageManager).selectService(service);
    delete bookingState.groupPrice;
    delete bookingState.groupSlot;
    delete bookingState.appointment;
    delete bookingState.service;
});

Then('the only selected card and the summary show {string} for {int} minutes at {string}',
    async ({ pageManager, bookingState }: FixtureContext, service: string, minutes: number, price: string) => {
        await expect(pageBookingAppointment(pageManager).selectedService).toHaveCount(1);
        await expect(pageBookingAppointment(pageManager).selectedService).toHaveAccessibleName(
            `${service} Duration ${minutes} min Price ${price}`
        );
        await expect(pageBooking(pageManager).serviceName).toHaveText(service);
        await expect(pageBooking(pageManager).serviceDuration).toHaveText(`${minutes} min`);
        await expect(pageBooking(pageManager).totalPrice).toHaveText(price);
        bookingState.service = { name: service, minutes };
    }
);

Then('I cannot continue to details', async ({ pageManager }: FixtureContext) => {
    await expect(pageBookingAppointment(pageManager).continueButton).toBeDisabled();
});

When('I choose a future date offering {string} and another start time', async ({ pageManager }: FixtureContext, time: string) => {
    const found = await pageBookingAppointment(pageManager).selectFutureDateWithTime(time);
    if (!found) {
        throw new Error(`Missing T1 precondition: no future date offers ${time} and another start time for this service.`);
    }
});

Then('no appointment time is selected', async ({ pageManager }: FixtureContext) => {
    await expect(pageBookingAppointment(pageManager).selectedDate).toBeVisible();
    await expect(pageBookingAppointment(pageManager).selectedTime).toHaveCount(0);
    await expect(pageBooking(pageManager).appointmentDateTime).toHaveText(
        `${await pageBookingAppointment(pageManager).getSelectedDate()} Choose a time`, { useInnerText: true }
    );
});

When('I select the appointment time {string}', async ({ pageManager }: FixtureContext, time: string) => {
    await pageBookingAppointment(pageManager).selectTime(time);
});

Then('the summary shows the selected date from {string} to {string} for {string}',
    async ({ pageManager, bookingState }: FixtureContext, start: string, end: string, price: string) => {
        const date = await pageBookingAppointment(pageManager).getSelectedDate();

        await expect(pageBookingAppointment(pageManager).selectedTime).toHaveText(new RegExp(`^${start} \\(CES?T\\)$`));
        await expect(pageBooking(pageManager).appointmentDateTime).toHaveText(
            new RegExp(`^${date}\\s*${start} – ${end} \\(CES?T\\)$`)
        );
        await expect(pageBooking(pageManager).totalPrice).toHaveText(price);
        // Keep the verified calendar date, time range and time zone before leaving Appointment.
        bookingState.appointment = { dateTime: await pageBooking(pageManager).getAppointmentDateTime(), price };
    }
);

Then('I can continue to details', async ({ pageManager }: FixtureContext) => {
    await expect(pageBookingAppointment(pageManager).continueButton).toBeEnabled();
});

When('I continue to details', async ({ pageManager }: FixtureContext) => {
    await pageBookingAppointment(pageManager).clickContinue();
});

Then('the customer details step opens', async ({ pageManager }: FixtureContext) => {
    await expect(pageBookingDetails(pageManager).title).toBeVisible();
});
