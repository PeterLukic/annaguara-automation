import { expect } from '@playwright/test';
import { Given, When, Then, type FixtureContext } from '../support/fixtures';
import data from '../../utils/data.json';


When('I follow the Book an appointment link on the home page', async ({ pageManager }: FixtureContext) => {
    await pageManager.home.clickBookAppointment();
});

Then('I see the first booking step with service cards and the appointment summary', async ({ pageManager }: FixtureContext) => {
    await expect(pageManager.bookingAppointment.page).toHaveURL(`${data.ui.url}/booking`);
    await expect(pageManager.bookingAppointment.currentStep).toHaveText(/^1\.\s*Appointment$/);
    await expect(pageManager.bookingAppointment.appointmentTitle).toBeVisible();
    await expect(pageManager.bookingAppointment.firstServiceCard, 'Expected a bookable service card').toBeVisible();
    await expect(pageManager.booking.appointmentSummary).toBeVisible();
    await expect(pageManager.booking.appointmentSummaryTitle).toHaveText('Appointment summary');
});

Given('I open the English booking page', async ({ pageManager }: FixtureContext) => {
    await pageManager.bookingAppointment.goto(data.ui.url);
});

When('I select the service {string}', async ({ pageManager, bookingState }: FixtureContext, service: string) => {
    await expect(pageManager.bookingAppointment.serviceCard(service), `Required service card: ${service}`).toBeVisible();
    await pageManager.bookingAppointment.selectService(service);
    delete bookingState.groupPrice;
    delete bookingState.groupSlot;
    delete bookingState.appointment;
    delete bookingState.service;
});

Then('the only selected card and the summary show {string} for {int} minutes at {string}',
    async ({ pageManager, bookingState }: FixtureContext, service: string, minutes: number, price: string) => {
        await expect(pageManager.bookingAppointment.selectedService).toHaveCount(1);
        await expect(pageManager.bookingAppointment.selectedService).toHaveAccessibleName(
            `${service} Duration ${minutes} min Price ${price}`
        );
        await expect(pageManager.booking.serviceName).toHaveText(service);
        await expect(pageManager.booking.serviceDuration).toHaveText(`${minutes} min`);
        await expect(pageManager.booking.totalPrice).toHaveText(price);
        bookingState.service = { name: service, minutes };
    }
);

Then('I cannot continue to details', async ({ pageManager }: FixtureContext) => {
    await expect(pageManager.bookingAppointment.continueButton).toBeDisabled();
});

When('I choose a future date offering {string} and another start time', async ({ pageManager }: FixtureContext, time: string) => {
    const found = await pageManager.bookingAppointment.selectFutureDateWithTime(time);
    if (!found) {
        throw new Error(`Missing T1 precondition: no future date offers ${time} and another start time for this service.`);
    }
});

Then('no appointment time is selected', async ({ pageManager }: FixtureContext) => {
    await expect(pageManager.bookingAppointment.selectedDate).toBeVisible();
    await expect(pageManager.bookingAppointment.selectedTime).toHaveCount(0);
    await expect(pageManager.booking.appointmentDateTime).toHaveText(
        `${await pageManager.bookingAppointment.getSelectedDate()} Choose a time`, { useInnerText: true }
    );
});

When('I select the appointment time {string}', async ({ pageManager }: FixtureContext, time: string) => {
    await pageManager.bookingAppointment.selectTime(time);
});

Then('the summary shows the selected date from {string} to {string} for {string}',
    async ({ pageManager, bookingState }: FixtureContext, start: string, end: string, price: string) => {
        const date = await pageManager.bookingAppointment.getSelectedDate();

        await expect(pageManager.bookingAppointment.selectedTime).toHaveText(new RegExp(`^${start} \\(CES?T\\)$`));
        await expect(pageManager.booking.appointmentDateTime).toHaveText(
            new RegExp(`^${date}\\s*${start} – ${end} \\(CES?T\\)$`)
        );
        await expect(pageManager.booking.totalPrice).toHaveText(price);
        // Keep the verified calendar date, time range and time zone before leaving Appointment.
        bookingState.appointment = { dateTime: await pageManager.booking.getAppointmentDateTime(), price };
    }
);

Then('I can continue to details', async ({ pageManager }: FixtureContext) => {
    await expect(pageManager.bookingAppointment.continueButton).toBeEnabled();
});

When('I continue to details', async ({ pageManager }: FixtureContext) => {
    await pageManager.bookingAppointment.clickContinue();
});

Then('the customer details step opens', async ({ pageManager }: FixtureContext) => {
    await expect(pageManager.bookingDetails.title).toBeVisible();
});
