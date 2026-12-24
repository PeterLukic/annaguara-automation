@ui @booking @appointment @regression
Feature: Choosing an appointment

  @AG-01 @P0 @smoke @positive
  Scenario: Start a booking from the English home page
    Given I open the English AnnaGuara home page
    When I follow the Book an appointment link on the home page
    Then I see the first booking step with service cards and the appointment summary

  @AG-02 @P0 @positive
  Scenario: Change the service and see the summary update
    Given I open the English booking page
    When I select the service "Relaxation and harmony"
    Then the only selected card and the summary show "Relaxation and harmony" for 45 minutes at "€45.00"
    When I select the service "Individual session"
    Then the only selected card and the summary show "Individual session" for 60 minutes at "€60.00"

  @AG-04 @P0 @smoke @negative
  Scenario: Continue to details only after choosing a time
    Given I open the English booking page
    When I select the service "Relaxation and harmony"
    Then the only selected card and the summary show "Relaxation and harmony" for 45 minutes at "€45.00"
    And I cannot continue to details
    When I choose a future date offering "10:30" and another start time
    Then no appointment time is selected
    And I cannot continue to details
    When I select the appointment time "10:30"
    Then the summary shows the selected date from "10:30" to "11:15" for "€45.00"
    And I can continue to details
    When I continue to details
    Then the customer details step opens
