# Customer booking coverage

Based on [Playwright-Testing.md](../../annaguara/Playwright-Testing.md), 24 December 2026, sections 2–4.
The source lives in the sibling application checkout. This plan covers AG-01–21 and AG-39–40.
AG-22–31 involve administration, AG-32–36 cover the meditation catalogue or sales,
and AG-37–38 cover contact and general navigation. Those 17 cases are outside this booking suite.

## Baseline

The home smoke scenario opens the English home page and checks its heading. AG-01
reuses its Given, follows the booking link and checks the first booking step. The other
booking scenarios start independently.

The custom fixtures supply a fresh `PageManager` and `bookingState` per scenario.
The manager exposes Home, the booking summary, Appointment, Details, Payment and Review.
AG-08, AG-09 and AG-10 each save the verified service, duration, date, time range,
time zone and expected price before leaving Appointment. Review checks those values
and the independent U1 data. AG-08 and AG-09 check the chosen payment method.
AG-10 checks that Details leads directly to Review and no payment method is offered.
AG-12–16 share a Details background that selects a future paid S1 slot and enters U1.
Each example starts fresh and stops on Details or at Payment. None creates a reservation.
AG-15 exercises missing consent and recovery. AG-12–14 accept consent and vary one field.
AG-16 clears all three contact fields and leaves consent unchecked before the first submission.

## Implementation status

| Scope | Case IDs with scenarios written | Case IDs with a reported PASS | Case IDs still unwritten |
|---|---:|---:|---:|
| P0 | 8/10 (80%) | 7/10 (70%) | 2 |
| P1 | 8/13 (61.5%) | 5/13 (38.5%) | 5 |
| All booking cases | 16/23 (69.6%) | 12/23 (52.2%) | 7 |

The written count includes AG-17, whose exact prerequisite is blocked and whose full
acceptance remains partially covered. AG-03, both AG-05 variants and five AG-06
scenarios are implemented, awaiting execution. Some variants depend on the date
and available appointments. A missing prerequisite can block that variant independently;
no new run result is inferred from source inspection.

The owner reported a successful manual run of the existing regression suite after the
step refactor. Its booking features carried all 11 previously implemented case IDs.
AG-12–15 also have earlier case-specific PASS reports, including 22 AG-12–14 examples.
The owner subsequently reported a PASS for `@dynamic-capacity` and a SKIP for
`@AG-17` because its exact S2 fixture was unavailable. The supplementary PASS adds
no case ID. The owner also reported a successful manual execution of AG-18. Run dates, browser details and
build identifiers were not supplied.

## Coverage matrix

Feature paths are relative to `features/ui/`. **N** means planned and missing.
**A** means implemented with the corresponding ID tag. **D** means partial coverage with an outstanding prerequisite. **Run —** means no execution evidence. SKIP records an attempted run that did not exercise the case; PASS records reported successful execution.
Each ID counts once, including rows that need several examples.

| ID | Priority | Feature file | Scenario name | Preconditions and required outcome | Automation | Run |
|---|---|---|---|---|---|---|
| AG-01 | P0 | booking-appointment.feature | Start a booking from the English home page | EN home with the booking link and active services. The link opens step 1 with service cards and the appointment summary. | A `@AG-01` | PASS (owner, regression) |
| AG-02 | P0 | booking-appointment.feature | Change the service and see the summary update | S1 and Individual session are bookable. Select each in order. Only that card is selected and its name, duration and price match the summary after each choice. | A `@AG-02` | PASS (owner, regression) |
| AG-04 | P0 | booking-appointment.feature | Continue to details only after choosing a time | S1 and T1. Continue stays disabled without a time. Choosing 10:30 shows the selected date, 10:30–11:15 and €45.00, then opens Details. | A `@AG-04` | PASS (owner, regression) |
| AG-03 | P1 | booking-appointment.feature | Open booking with the service chosen in the catalogue | Follow the visible English harmony card link; check the booking route, service query, active step, sole selection and €45/45-minute summary. | A `@AG-03` | — |
| AG-05 | P1 | booking-appointment.feature | Changing service / changing to a date without the chosen start | Two independent T1 selections. Clear the old time and summary, block Continue, then enable it with a new slot. | A `@AG-05` (2 variants) | — |
| AG-06 | P1 | booking-appointment.feature | Calendar limits, availability and month navigation | Five scenarios: current month/lower bound/past days, unavailable weekends, independently identified full slot, month round trip, and next-month appointment summary. | A `@AG-06` (T2-dependent variants) | — |
| AG-07 | P1 | booking-appointment.feature | Explain when no appointments or services are available | S6 via a service link, then a separate empty active catalogue. Each shows a clear empty state and prevents booking. | N | — |
| AG-08 | P0 | booking-confirmation.feature | Confirm a paid appointment by simulated card | Fresh S1, T1, U1 with consent and simulated card enabled. Review service, 45 min, chosen date, 10:30–11:15, name, email, phone, Pay by card and €45.00. Verify automatic confirmation, payment success message and a DEMO reference. | A `@AG-08` | PASS (owner, regression) |
| AG-09 | P0 | booking-confirmation.feature | Request an appointment and pay on arrival | Fresh S1, T1, U1 with consent and Pay at appointment enabled. Review the service, 45 min, chosen date, 10:30–11:15, customer details, method and €45.00. Verify pending approval, payment due at the appointment and a DEMO reference. | A `@AG-09` | PASS (owner, regression) |
| AG-10 | P0 | booking-confirmation.feature | Request a free appointment without payment | Active S4, one available future slot and U1 with consent. Verify 45 min, Free, €0.00, direct navigation from Details to Review, the selected slot and customer, no payment controls, pending approval, a DEMO reference and the message that no payment record was created. | A `@AG-10` | PASS (owner, regression) |
| AG-11 | P1 | booking-confirmation.feature | Change a time after returning from review | Reach Review with U1 and two available times. Back preserves the selection. After a change, both summary and Review show the new time. | N | — |
| AG-15 | P0 | booking-details.feature | Give consent after a blocked attempt to continue | Paid S1 with any available future start and valid U1 details. Submit with consent unchecked. Verify the sole consent error, retained contact fields and blocked navigation. Accept consent, verify errors clear and continue to Payment. | A `@AG-15` | PASS |
| AG-12 | P1 | booking-details.feature | Validate the trimmed customer name | U1 with consent. Reject empty, spaces only and one letter. Check padded and unpadded one- and two-letter names. Accept 2 and 100 letters. Prevent character 101 and submit the retained 100. | A `@AG-12` | PASS |
| AG-13 | P1 | booking-details.feature | Validate the email format and length | U1 with consent. Reject empty, missing @, missing domain and consecutive dots. Accept an ordinary address and 254 characters. Prevent character 255 and submit the valid 254-character prefix. | A `@AG-13` | PASS |
| AG-14 | P1 | booking-details.feature | Match the phone number to the selected country | U1 with consent. Accept the SI number in national and international form. Reject empty, 123, an invalid calling code, an extension attempt and the SI national number with the UK selected. | A `@AG-14` | PASS |
| AG-16 | P1 | booking-details.feature | Correct several missing details | Future S1 slot. Submit empty contact fields without consent. Verify focus on Full name, four ordered errors and blocked navigation. Restore U1 one field at a time, verify remaining errors, accept consent and continue to Payment. | A `@AG-16` | PASS (owner, regression) |
| AG-17 | P0 | booking-capacity.feature | Select one to three places in a five-place workshop with two places occupied | S2 requires 5 total, 2 occupied and 3 remaining. Select 1–3 at €20 each. Decrease is disabled at 1 and increase at 3. | D `@AG-17` written; S2 unavailable in default seed | SKIP (owner, missing S2) |
| AG-18 | P1 | booking-capacity.feature | Keep a fixed group price and switch to an individual appointment | Future S3 with at least three available places, then a future S1. Quantities 1–3 each cost €50. Switching clears the appointment. Individual Details shows €45 and no group quantity controls. | A `@AG-18` | PASS (owner, manual) |
| AG-19 | P0 | booking-submission.feature | Recover when the last place is taken before confirmation | Controlled shared slot and a competing reservation at Review. Offer another appointment with no extra booking or charge. | N | — |
| AG-20 | P0 | booking-submission.feature | Prevent duplicate reservations and payments | One paid selection ready to confirm and observable booking and payment counts. Two confirmation attempts create at most one of each. | N | — |
| AG-21 | P1 | booking-payment.feature | Offer only enabled payment methods | Paid service and S4 with both methods, each alone and neither enabled. Show only enabled options. With neither, block the paid booking and allow the free one. | N | — |
| AG-39 | P1 | booking-localization.feature | Complete paid and free bookings in Slovenian | Repeat AG-08 and AG-10 in SL with validation errors. Check translated steps, errors, dates, currency, free label and equivalent outcomes. | N | — |
| AG-40 | P1 | booking-accessibility.feature | Choose a service by keyboard across screen sizes | Bookable S7 and other cards. At 390, 768 and 1440 px check 1, 2 and 3 columns, readable names, no overlap, visible focus and arrow-key selection. | N | — |

## Catalogue, appointment reset and calendar prerequisites

- **AG-03.** The default fresh booking uses the first bookable service (Individual session in the fresh seed). The English Services catalogue renders a named booking link inside each service card. The test clicks the harmony card link and checks `/en/booking?service=harmony`, active Appointment, the checked radio and the summary before any manual service selection.
- **AG-05.** Both variants need an S1 future date offering 10:30 plus another start (T1). The date variant first scouts for a different bookable future date with no 10:30 option and returns to the starting month. After validating the original time, summary and enabled Continue, it navigates directly to the recorded day and rechecks the old appointment immediately before clicking that day. The replacement must show the new date with “Choose a time”, no checked time, no 10:30 option and disabled Continue. A missing second date skips only that variant; a missing T1 retains the existing explicit prerequisite error. The service variant changes to Individual session, checks its €60/60-minute summary and requires a newly chosen appointment.
- **AG-06 lower bound and unavailable days.** Compare English month/year with the current Europe/Ljubljana business date. Every visible day before today must be disabled (there are none on the first of a month). The individual service has no generated weekend starts; its seeded individual reservations provide no bookable weekend exception. Check all weekend day buttons in the displayed current month independently of next-month data.
- **AG-06 fully occupied slot.** In a fresh S1 demo, seed B (+4 days, 15:30) has capacity one and one pending participant. Its date is identified relative to the bookable seed E (+10 days, cancelled reservation) found in the customer calendar by slot ID. This also handles a build seeded on a different day from the current browser date. On B's date, either the day is disabled or the full start must be absent from the time options alongside other available starts. No click on a disabled control is needed. A missing E anchor or an elapsed B date skips only this scenario. Seed facts come from [demo slot and reservation generation](../../annaguara/lib/demo/data.ts).
- **AG-06 navigation and selection.** The calendar ends at the month of the last bookable slot. Although the generator considers 45 days, the seed adds at most three non-overlapping generated slots per service. The month-navigation and next-month selection scenarios can skip if the calendar ends this month. If the next month opens but contains no bookable day, the round-trip navigation scenario can still pass; only the selection scenario skips. The latter checks the chosen date, start, independently calculated 45-minute end, time zone and Continue. December rolls to January of the next year. Availability and skips for these new scenarios have not been observed in a run. See the [calendar](../../annaguara/components/demo/calendar.tsx) and [booking flow](../../annaguara/components/booking/booking-demo.tsx).

## AG-17 group capacity

- **Service.** `children` is Creative workshops for children, an active 75-minute group service at €20.00 per participant with a default capacity of 10. See [service definitions](../../annaguara/lib/demo/services.ts).
- **Seed availability.** Slot G has seven confirmed participants (3 + 4) and two pending, leaving **1 of 10**. Slot D's reservation for two was rejected, leaving **10 of 10**. Additional generated workshop slots use the service default and start empty. Only pending and confirmed reservations occupy places. These are seed findings, not observations from an executed test. See [demo reservations, slot generation and availability](../../annaguara/lib/demo/data.ts).
- **Exact acceptance.** `@AG-17` needs a separately prepared future workshop slot with five total places and two occupied. Record the slot ID and evidence of those two figures for the build being tested. Supply that ID as `AG17_S2_SLOT_ID` in the runner's environment. The customer calendar exposes remaining places and a slot ID but cannot establish total capacity or occupancy separately. With no verified ID supplied the exact scenario skips with the prerequisite reason. With an ID supplied it requires that very slot to show three remaining; a missing or mismatched slot fails the precondition. A 10-place slot with three remaining qualifies only for supplementary coverage.
- **Supplementary coverage.** `@dynamic-capacity` searches future workshop dates across the displayed months, preferring a slot with three remaining places. If none exists, it revisits the first slot with at least three. The selected label supplies the upper bound. With the default seed the expected fallback is 10, so the sequence includes €20, €40 and €60 and reaches €200 before returning to €20. No qualifying slot produces a missing-data error.
- **Assertions.** Both scenarios stop on Details. Every quantity change checks the Details quantity, summary participant count, selected date/time, €20.00 unit price and total calculated from the specified unit price. Disabled controls demonstrate the lower and upper boundaries without attempting an invalid click. Each scenario gets its own fresh state.

## AG-18 fixed group price and individual quantity

The reference S3 has five places. The demo's Personal development workshops (`growth`) has 15, lasts 90 minutes and costs €50.00 per booking. Seeded slot C is full (9 confirmed + 6 pending). The scenario selects a future slot showing at least three remaining places. This exercises the pricing rule without requiring a five-place fixture or an environment variable. Exact S3 capacity is outside the evidence from this scenario. See [services](../../annaguara/lib/demo/services.ts) and [slot data](../../annaguara/lib/demo/data.ts).

At quantities 1, 2 and 3, Details and the summary must agree on the count. The selected service, duration, date/time, price per booking and total stay the same. The expected €50.00 comes from the scenario. Returning to Appointment and selecting Relaxation and harmony must clear the date, time and summary selection and disable Continue. After a fresh future S1 slot is selected, Details must show the 45-minute individual service at €45.00 with no quantity output, adjustment buttons or group count in the summary. These checks cover what the customer can see. The individual screen exposes no numeric participant count. The scenario ends on Details. The owner reported a manual PASS.

## Details validation examples

`@validation` selects 23 independent examples across four case IDs. Each example
uses the same valid U1 starting values and needs one available future S1 slot.
The date and start time are selected dynamically. T1 is unnecessary.

| Case | Positive | Negative | What the examples distinguish |
|---|---:|---:|---|
| AG-12 | 3 | 5 | Empty and whitespace-only input, 1 vs 2 letters with and without padding, 100 vs 101 characters |
| AG-13 | 2 | 5 | Missing and malformed addresses, an ordinary valid address, 254 vs 255 characters |
| AG-14 | 2 | 5 | Valid SI formats, missing number, short number, invalid code, extension and wrong country |
| AG-16 | 0 | 1 | Four simultaneous errors, focus on Full name, live recovery and successful navigation to Payment |

- **Single-field errors** must show the exact English message inline and as the sole alert item. Only the affected field may be invalid. Details stays active and Payment must be absent. The empty phone message differs from the invalid-number message.
- **AG-16 recovery** follows the validation lifecycle in `components/booking/booking-demo.tsx`. No errors appear before Continue. An invalid submission focuses the first invalid field. The summary and inline messages initially cover name, email, required phone and consent in that order. Each correction removes its message and clears its invalid state immediately, leaving 3, 2, 1 and finally 0 errors. Focus is triggered by an invalid submission, so the scenario checks it before any edits. After accepting consent the customer must still be on Details with no errors until Continue opens Payment.
- **Name trimming** is checked through acceptance or rejection. The form holds the original spaces before submission. The application validates the trimmed length and does not promise to rewrite the displayed input.
- **Length limits** use a shared outline with case and outcome tags on each Examples table. The final character is typed separately. At the limit the field accepts it. One beyond the limit is a negative input-prevention check. The test verifies `maxlength`, the exact retained prefix and no form error, then requires Payment for that valid prefix. The browser prevents submitting a raw 101-character name or 255-character email.
- **Boundary emails** use a 63- or 64-character local part and a 190-character domain with labels of at most 63 characters. Both attempted addresses have valid syntax. Truncating the last letter of `.test` leaves a syntactically valid `.tes` suffix. No email is sent.
- **Phone normalization** is checked before submission. The widget can select Slovenia automatically for `+386`, so the mismatch uses the same national digits `031234567` that pass under Slovenia and fail under United Kingdom (+44). The widget strips the letters in `ext. 42` and keeps the extra digits. These UI checks cover rejection of the displayed inputs. They cannot isolate the validator's internal country comparison or extension branch.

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
- **S2** requires five places, two occupied, €20 per participant. The default capacity is 10; the exact S2 slot must be prepared independently. **S3** specifies five places at €50 per booking. AG-18 uses the demo equivalent described above. **S6** is active with no slots. **S7** needs a long EN/SL name and no custom icon.
- Prepare payment combinations, the empty catalogue and shared capacity outside these tests. The demo holds state in memory and refresh resets changes. For AG-19–20 confirm support for shared state and a way to observe reservation and payment counts. A confirmation heading alone cannot prove uniqueness. Do not use admin steps.
- Editing a selection from Review remains uncovered. Other gaps include empty and error states, exact S2 data and duplicate submissions. Use Scenario Outlines for independent input, payment and viewport examples.
