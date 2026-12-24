@ui @booking @confirmation @regression
Feature: Booking confirmation

  @AG-08 @P0 @smoke @positive
  Scenario: Confirm a paid appointment by simulated card
    Given I open the English booking page
    When I select the service "Relaxation and harmony"
    Then the only selected card and the summary show "Relaxation and harmony" for 45 minutes at "€45.00"
    When I choose a future date offering "10:30" and another start time
    And I select the appointment time "10:30"
    Then the summary shows the selected date from "10:30" to "11:15" for "€45.00"
    And I can continue to details
    When I continue to details
    Then the customer details step opens

    When I enter the details for customer "U1"
    And I accept the booking consent
    And I continue from customer details
    Then the payment step opens
    When I choose "Pay by card" as the payment method
    Then "Pay by card" is the selected payment method

    When I continue to review
    Then the review shows the selected appointment and total price
    And the review shows the details for customer "U1"
    And the review shows "Pay by card" as the payment method
    When I confirm the simulated booking
    Then my reservation is automatically confirmed
    And the simulated card payment succeeds
    And I receive a booking reference

  @AG-09 @P0 @smoke @positive
  Scenario: Request an appointment and pay on arrival
    Given I open the English booking page
    When I select the service "Relaxation and harmony"
    Then the only selected card and the summary show "Relaxation and harmony" for 45 minutes at "€45.00"
    When I choose a future date offering "10:30" and another start time
    And I select the appointment time "10:30"
    Then the summary shows the selected date from "10:30" to "11:15" for "€45.00"
    And I can continue to details
    When I continue to details
    Then the customer details step opens

    When I enter the details for customer "U1"
    And I accept the booking consent
    And I continue from customer details
    Then the payment step opens
    When I choose "Pay at appointment" as the payment method
    Then "Pay at appointment" is the selected payment method

    When I continue to review
    Then the review shows the selected appointment and total price
    And the review shows the details for customer "U1"
    And the review shows "Pay at appointment" as the payment method
    When I confirm the simulated booking
    Then my reservation is pending approval
    And the payment of "€45.00" remains due at the appointment
    And I receive a booking reference

  @AG-10 @P0 @smoke @positive
  Scenario: Request a free appointment without payment
    Given I open the English booking page
    When I select the service "Group meditation"
    Then the selected group service "Group meditation" is free and lasts 45 minutes
    When I choose an available group appointment on a future date
    Then the summary shows the selected group appointment as free
    And I can continue to details
    When I continue to details
    Then the customer details step opens

    When I enter the details for customer "U1"
    And I accept the booking consent
    And I continue from customer details
    Then I go directly from Details to Review without a Payment step
    And the review shows the selected appointment and total price
    And the review shows the details for customer "U1"
    And no payment is required and no payment method is offered

    When I confirm the simulated booking
    Then my reservation is pending approval
    And I receive a booking reference
    And no payment is required and no payment method is offered
    And the confirmation states that no payment record was created
