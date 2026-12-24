import { expect } from '@playwright/test';
import { Given, When, Then } from '../support/fixtures';
import data from '../../utils/data.json';

When('I follow the Book an appointment link on the home page', async ({ pageManager }) => {
    await pageManager.getPageHome().clickBookAppointment();
});

Then('I see the first booking step with service cards and the appointment summary', async ({ pageManager }) => {
    const appointment = pageManager.getPageBookingAppointment();
    const booking = pageManager.getPageBooking();

    await expect(appointment.page).toHaveURL(`${data.ui.url}/booking`);
    await expect(appointment.currentStep).toHaveText(/^1\.\s*Appointment$/);
    await expect(appointment.appointmentTitle).toBeVisible();
    await expect(appointment.firstServiceCard, 'Expected a bookable service card').toBeVisible();
    await expect(booking.appointmentSummary).toBeVisible();
    await expect(booking.appointmentSummaryTitle).toHaveText('Appointment summary');
});

Given('I open the English booking page', async ({ pageManager }) => {
    await pageManager.getPageBookingAppointment().goto(data.ui.url);
});

When('I select the service {string}', async ({ pageManager }, service: string) => {
    const appointment = pageManager.getPageBookingAppointment();
    await expect(appointment.serviceCard(service), `Required service card: ${service}`).toBeVisible();
    await appointment.selectService(service);
});

Then('the only selected card and the summary show {string} for {int} minutes at {string}',
    async ({ pageManager, bookingState }, service: string, minutes: number, price: string) => {
        const appointment = pageManager.getPageBookingAppointment();
        const booking = pageManager.getPageBooking();

        await expect(appointment.selectedService).toHaveCount(1);
        await expect(appointment.selectedService).toHaveAccessibleName(
            `${service} Duration ${minutes} min Price ${price}`
        );
        await expect(booking.serviceName).toHaveText(service);
        await expect(booking.serviceDuration).toHaveText(`${minutes} min`);
        await expect(booking.totalPrice).toHaveText(price);
        bookingState.service = { name: service, minutes };
    }
);

Then('I cannot continue to details', async ({ pageManager }) => {
    await expect(pageManager.getPageBookingAppointment().continueButton).toBeDisabled();
});

When('I choose a future date offering {string} and another start time', async ({ pageManager }, time: string) => {
    const appointment = pageManager.getPageBookingAppointment();
    const found = await appointment.selectFutureDateWithTime(time);
    if (!found) {
        throw new Error(`Missing T1 precondition: no future date offers ${time} and another start time for this service.`);
    }
});

Then('no appointment time is selected', async ({ pageManager }) => {
    const appointment = pageManager.getPageBookingAppointment();
    await expect(appointment.selectedDate).toBeVisible();
    await expect(appointment.selectedTime).toHaveCount(0);
    await expect(pageManager.getPageBooking().appointmentDateTime).toHaveText(
        `${await appointment.getSelectedDate()} Choose a time`, { useInnerText: true }
    );
});

When('I select the appointment time {string}', async ({ pageManager }, time: string) => {
    await pageManager.getPageBookingAppointment().selectTime(time);
});

Then('the summary shows the selected date from {string} to {string} for {string}',
    async ({ pageManager, bookingState }, start: string, end: string, price: string) => {
        const appointment = pageManager.getPageBookingAppointment();
        const booking = pageManager.getPageBooking();
        const date = await appointment.getSelectedDate();

        await expect(appointment.selectedTime).toHaveText(new RegExp(`^${start} \\(CES?T\\)$`));
        await expect(booking.appointmentDateTime).toHaveText(
            new RegExp(`^${date}\\s*${start} – ${end} \\(CES?T\\)$`)
        );
        await expect(booking.totalPrice).toHaveText(price);
        // Keep the verified calendar date, time range and time zone before leaving Appointment.
        bookingState.appointment = { dateTime: await booking.getAppointmentDateTime(), price };
    }
);

Then('I can continue to details', async ({ pageManager }) => {
    await expect(pageManager.getPageBookingAppointment().continueButton).toBeEnabled();
});

When('I continue to details', async ({ pageManager }) => {
    await pageManager.getPageBookingAppointment().clickContinue();
});

Then('the customer details step opens', async ({ pageManager }) => {
    await expect(pageManager.getPageBookingDetails().title).toBeVisible();
});
