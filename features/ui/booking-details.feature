@ui @booking @details @regression
Feature: Customer details validation

  @AG-15 @P0 @negative
  Scenario: Give consent after a blocked attempt to continue
    Given I open the English booking page
    When I select the service "Relaxation and harmony"
    Then the only selected card and the summary show "Relaxation and harmony" for 45 minutes at "€45.00"
    When I choose an available appointment on a future date
    Then I can continue to details
    When I continue to details
    Then the customer details step opens

    When I enter the details for customer "U1"
    Then the form shows the details for customer "U1"
    And the booking consent checkbox is unchecked
    And the customer details form has no validation errors
    When I continue from customer details
    Then the only validation error for consent is "Tick the sample consent box to continue."
    And I remain on Details without reaching Payment
    And the form shows the details for customer "U1"

    When I accept the booking consent
    Then the customer details form has no validation errors
    When I continue from customer details
    Then the payment step opens
