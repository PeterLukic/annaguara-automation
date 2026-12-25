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

  @AG-03 @P1 @positive @navigation
  Scenario: Open booking with the service chosen in the catalogue
    Given I open the English Services catalogue
    When I follow the catalogue booking link for "Relaxation and harmony"
    Then the Appointment step opens with service "harmony" in the booking URL
    And the only selected card and the summary show "Relaxation and harmony" for 45 minutes at "€45.00"

  @AG-05 @P1 @negative
  Scenario: Changing service clears the appointment until a new time is chosen
    Given I open the English booking page
    When I select the service "Relaxation and harmony"
    And I choose a future date offering "10:30" and another start time
    And I select the appointment time "10:30"
    Then the summary shows the selected date from "10:30" to "11:15" for "€45.00"
    And I can continue to details
    When I select the service "Individual session"
    Then the previous appointment selection is cleared
    And the only selected card and the summary show "Individual session" for 60 minutes at "€60.00"
    And I cannot continue to details
    When I choose an available appointment on a future date
    Then I can continue to details
    And this date has no "10:30" start time

  @AG-05 @P1 @negative
  Scenario: Changing to a date without the chosen start clears the time
    Given I open the English booking page
    When I select the service "Relaxation and harmony"
    Given another future date offers appointments without a "10:30" start
    When I choose a future date offering "10:30" and another start time
    And I select the appointment time "10:30"
    Then the summary shows the selected date from "10:30" to "11:15" for "€45.00"
    And I can continue to details
    When I switch to the date without the "10:30" start
    Then no appointment time is selected
    And this date has no "10:30" start time
    And I cannot continue to details
    When I choose an available time on this date
    Then I can continue to details

  @AG-06 @P1 @calendar
  Scenario: The calendar opens at its lower limit and disables past dates
    Given I open the English booking page
    When I select the service "Relaxation and harmony"
    Then the calendar shows the current Ljubljana month
    And I cannot navigate to an earlier month
    And every visible day before today is disabled

  @AG-06 @P1 @calendar
  Scenario: Weekend dates without available individual sessions are disabled
    Given I open the English booking page
    When I select the service "Individual session"
    Then weekend dates without available individual sessions are disabled

  @AG-06 @P1 @calendar
  Scenario: The fully occupied individual slot is unavailable
    Given I open the English booking page
    When I select the service "Relaxation and harmony"
    Then the fully occupied "15:30" session is unavailable

  @AG-06 @P1 @calendar
  Scenario: Navigate to the next month and back
    Given I open the English booking page
    When I select the service "Relaxation and harmony"
    And I advance to the next calendar month
    Then the calendar shows the next Ljubljana month
    When I go back one calendar month
    Then the calendar shows the current Ljubljana month

  @AG-06 @P1 @calendar
  Scenario: Choose an available appointment in the next month
    Given I open the English booking page
    When I select the service "Relaxation and harmony"
    And I advance to the next calendar month
    Then the calendar shows the next Ljubljana month
    When I choose an available date in the displayed month
    And I choose an available time on this date
    Then the summary shows the chosen date and time for a 45-minute appointment
    And I can continue to details
