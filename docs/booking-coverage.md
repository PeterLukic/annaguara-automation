# Customer booking coverage

Based on [Playwright-Testing.md](../../annaguara/Playwright-Testing.md), 24 December 2026, sections 2–4.
The source lives in the sibling application checkout. This plan covers AG-01–21 and AG-39–40.
AG-22–31 involve administration, AG-32–36 cover the meditation catalogue or sales,
and AG-37–38 cover contact and general navigation. Those 17 cases are outside this booking suite.

## Baseline

The existing `home.feature` scenario opens the English home page. Its only step calls
`PageHome.goto`. It never follows the booking link or asserts an outcome, so it covers
no complete booking case. AG-01 reuses its Given. The other scenarios start independently.

The custom fixtures supply a fresh `PageManager` and `bookingState` per scenario.
The manager exposes Home, the booking summary, Appointment, Details, Payment and Review.
AG-08, AG-09 and AG-10 each save the verified service, duration, date, time range,
time zone and expected price before leaving Appointment. Review checks those values
and the independent U1 data. AG-08 and AG-09 check the chosen payment method.
AG-10 checks that Details leads directly to Review and no payment method is offered.
AG-15 exercises missing consent and recovery on Details. It stops as soon as Payment
opens, before choosing a payment method or creating a reservation.

## Implementation status

| Scope | Implemented | Remaining | Executed |
|---|---|---|---|
| P0 | 7/10 (70%) | AG-17, AG-19, AG-20 | 0/10 |
| P1 | 0/13 (0%) | AG-03, AG-05–07, AG-11–14, AG-16, AG-18, AG-21, AG-39, AG-40 | 0/13 |
| All customer booking cases | 7/23 (30.4%) | 16 | 0/23 |

No run results have been recorded. The next uncovered P0 is AG-17.

## Coverage matrix

Feature paths are relative to `features/ui/`. **N** means planned and missing.
**A** means implemented with the corresponding ID tag. **Run —** means no execution evidence.
Each ID counts once, including rows that need several examples.

| ID | Priority | Feature file | Scenario name | Preconditions and required outcome | Automation | Run |
|---|---|---|---|---|---|---|
| AG-01 | P0 | booking-appointment.feature | Start a booking from the English home page | EN home with the booking link and active services. The link opens step 1 with service cards and the appointment summary. | A `@AG-01` | — |
| AG-02 | P0 | booking-appointment.feature | Change the service and see the summary update | S1 and Individual session are bookable. Select each in order. Only that card is selected and its name, duration and price match the summary after each choice. | A `@AG-02` | — |
| AG-04 | P0 | booking-appointment.feature | Continue to details only after choosing a time | S1 and T1. Continue stays disabled without a time. Choosing 10:30 shows the selected date, 10:30–11:15 and €45.00, then opens Details. | A `@AG-04` | — |
| AG-03 | P1 | booking-appointment.feature | Start with the service chosen in the catalogue | A service-specific booking link and a bookable service other than the default. The same service is preselected. | N | — |
| AG-05 | P1 | booking-appointment.feature | Clear an unavailable time after changing the date or service | S1 and T1 plus another date and service lacking that slot. In each variant the old time disappears and cannot be submitted. | N | — |
| AG-06 | P1 | booking-appointment.feature | Choose only available future appointments across months | T2. Past, full and unavailable slots cannot be chosen. A free slot next month can be chosen. | N | — |
| AG-07 | P1 | booking-appointment.feature | Explain when no appointments or services are available | S6 via a service link, then a separate empty active catalogue. Each shows a clear empty state and prevents booking. | N | — |
| AG-08 | P0 | booking-confirmation.feature | Confirm a paid appointment by simulated card | Fresh S1, T1, U1 with consent and simulated card enabled. Review service, 45 min, chosen date, 10:30–11:15, name, email, phone, Pay by card and €45.00. Verify automatic confirmation, payment success message and a DEMO reference. | A `@AG-08` | — |
| AG-09 | P0 | booking-confirmation.feature | Request an appointment and pay on arrival | Fresh S1, T1, U1 with consent and Pay at appointment enabled. Review the service, 45 min, chosen date, 10:30–11:15, customer details, method and €45.00. Verify pending approval, payment due at the appointment and a DEMO reference. | A `@AG-09` | — |
| AG-10 | P0 | booking-confirmation.feature | Request a free appointment without payment | Active S4, one available future slot and U1 with consent. Verify 45 min, Free, €0.00, direct navigation from Details to Review, the selected slot and customer, no payment controls, pending approval, a DEMO reference and the message that no payment record was created. | A `@AG-10` | — |
| AG-11 | P1 | booking-confirmation.feature | Change a time after returning from review | Reach Review with U1 and two available times. Back preserves the selection. After a change, both summary and Review show the new time. | N | — |
| AG-15 | P0 | booking-details.feature | Give consent after a blocked attempt to continue | Paid S1 with any available future start and valid U1 details. Submit with consent unchecked. Verify the sole consent error, retained contact fields and blocked navigation. Accept consent, verify errors clear and continue to Payment. | A `@AG-15` | — |
| AG-12 | P1 | booking-details.feature | Validate the trimmed customer name | Valid other fields. Try 1, 2, 100, 101 characters and whitespace. Accept 2–100, block or cap the rest. | N | — |
| AG-13 | P1 | booking-details.feature | Validate the email format and length | Valid other fields. Try empty, `ana@`, and well-formed 254 and 255 character inputs. Allow only valid input up to 254. Check the actual submitted value if capped. | N | — |
| AG-14 | P1 | booking-details.feature | Match the phone number to the selected country | Valid other fields. Try U1, empty, 123, an extension and a mismatched country. Accept only the valid matching number without extension. | N | — |
| AG-16 | P1 | booking-details.feature | Correct several missing details | A selected appointment with multiple empty fields. Focus the first invalid field and remove errors as the fields are corrected. | N | — |
| AG-17 | P0 | booking-capacity.feature | Charge per participant up to the remaining capacity | S2 with three places left. Quantities 1, 2 and 3 cost €20, €40 and €60. Prevent 0 and 4. | N | — |
| AG-18 | P1 | booking-capacity.feature | Keep a flat group price and reset to one for an individual | S3 with at least three places, then S1. Keep €50 from one to three participants and allow just one for S1. | N | — |
| AG-19 | P0 | booking-submission.feature | Recover when the last place is taken before confirmation | Controlled shared slot and a competing reservation at Review. Offer another appointment with no extra booking or charge. | N | — |
| AG-20 | P0 | booking-submission.feature | Prevent duplicate reservations and payments | One paid selection ready to confirm and observable booking and payment counts. Two confirmation attempts create at most one of each. | N | — |
| AG-21 | P1 | booking-payment.feature | Offer only enabled payment methods | Paid service and S4 with both methods, each alone and neither enabled. Show only enabled options. With neither, block the paid booking and allow the free one. | N | — |
| AG-39 | P1 | booking-localization.feature | Complete paid and free bookings in Slovenian | Repeat AG-08 and AG-10 in SL with validation errors. Check translated steps, errors, dates, currency, free label and equivalent outcomes. | N | — |
| AG-40 | P1 | booking-accessibility.feature | Choose a service by keyboard across screen sizes | Bookable S7 and other cards. At 390, 768 and 1440 px check 1, 2 and 3 columns, readable names, no overlap, visible focus and arrow-key selection. | N | — |

## Data and prerequisites

- Use the isolated local preview at `http://localhost:3000/en` from `utils/data.json` with service cards and a fresh browser context. The server must already be running. Record the version, browser, locale and time zone with any future run. The app uses Europe/Ljubljana. Never use real customers, cards or messages.
- **S1** is `harmony`, Relaxation and harmony / Sprostitev in harmonija, individual, capacity 1, 45 min, €45.00. The second AG-02 card is `individual`, Individual session / Individualni tretma, 60 min, €60.00. Both values come from the service definitions and public HTML, independently of the summary.
- **T1** requires a future S1 date with two distinct available starts including **10:30**. The guide gives 16:00 as an example of the other start. The calendar varies. If no qualifying date exists, report missing data and stop. Never replace the required start, end, duration or price.
- **T2** requires a day without appointments, a past slot, a full slot and availability next month. These are not guaranteed by the demo.
- **U1** in [booking-customers.json](../testData/booking-customers.json) is Ana Test, `ana.qa+01@example.com`, Slovenia (SI), `+38631234567`, consent on, for simulation only. Review displays `+386 31 234 567`. **U2** varies one field at a time for AG-12–15. Use separate examples for boundary values. AG-16 intentionally varies multiple fields. The built-in example button supplies different details.
- **AG-15** needs only one future S1 slot, with no T1 time requirement. Leave consent unchecked on the first attempt. The English message “Tick the sample consent box to continue.” must appear inline and as the only item in the form alert. The name, email, phone country and number must remain unchanged. Only consent is corrected before retrying.
- **AG-08 payment evidence** comes from the customer-facing success message, confirmed heading and status, and a booking reference matching `DEMO-` followed by digits. The customer screen does not expose a separate payment ledger status. This scenario does not establish payment persistence or uniqueness.
- **AG-09 payment evidence** comes from the message that payment remains due at the appointment, the Pay at appointment method and the €45.00 total on the confirmation screen. The pending heading and status establish approval state separately. The customer UI does not expose a payment ledger or the amount collected, so the scenario cannot independently verify that €0.00 was collected.
- **S4** is `group-meditation`, Group meditation / Skupinska meditacija, active, 45 minutes, €0.00 per participant, capacity 12. The local demo seeds a slot five days after its seed date with three pending participants, leaving nine places initially. Availability at execution is unverified. AG-10 selects a future date with any open slot across the available months. It does not require T1 or a particular start time.
- **AG-10 prerequisites** require the S4 booking card and at least one future slot with a place left. The app hides services without bookable slots. A missing card or unavailable future slot stops the scenario without substituting a paid service. The source supplies S4, so there is no known missing seed prerequisite or recorded execution result.
- **AG-10 payment evidence** includes the three-step progress list, the Free label, €0.00 per participant and total, and the no-payment notice on Review and confirmation. The confirmation explicitly states that no payment record was created. The customer UI cannot independently establish whether a record exists in the underlying payment ledger.
- **S2** requires five places, two occupied, €20 per participant. **S3** requires five places at €50 per booking. The local demo defaults are 10 and 15 places respectively. Prepare the required states independently. **S6** is active with no slots. **S7** needs a long EN/SL name and no custom icon.
- Prepare payment combinations, the empty catalogue and shared capacity outside these tests. The demo holds state in memory and refresh resets changes. For AG-19–20 confirm support for shared state and a way to observe reservation and payment counts. A confirmation heading alone cannot prove uniqueness. Do not use admin steps.
- Editing a selection from Review remains uncovered. Other gaps include service-specific links, empty and error states, capacity, and duplicate submissions. Use Scenario Outlines for independent input, payment and viewport examples.
