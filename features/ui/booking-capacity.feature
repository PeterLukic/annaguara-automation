@ui @booking @capacity @regression
Feature: Group booking capacity and pricing

  Background:
    Given I open the English booking page

  @AG-17 @P0
  Scenario: Select one to three places in a five-place workshop with two places occupied
    When I select the service "Creative workshops for children"
    Then "Creative workshops for children" lasts 75 minutes and costs 20 euros per participant
    When I choose the prepared S2 appointment with 3 places remaining
    And I continue to details
    Then the customer details step opens
    And the quantity is 1 and the summary total is "€20.00"
    And I cannot remove another participant
    When I add one participant
    Then the quantity is 2 and the summary total is "€40.00"
    When I add one participant
    Then the quantity is 3 and the summary total is "€60.00"
    And I cannot add another participant
    When I remove participants one at a time back to 1
    Then I cannot remove another participant

  @dynamic-capacity @P0
  Scenario: Charge per participant up to the available workshop capacity
    When I select the service "Creative workshops for children"
    Then "Creative workshops for children" lasts 75 minutes and costs 20 euros per participant
    When I choose a future group appointment with at least 3 places, preferring exactly 3
    And I continue to details
    Then the customer details step opens
    And the quantity is 1 and the summary total is "€20.00"
    And I cannot remove another participant
    When I add participants one at a time up to the available capacity
    Then I cannot add another participant
    When I remove participants one at a time back to 1
    Then I cannot remove another participant

  @AG-18 @P1 @positive
  Scenario: Keep a fixed group price and switch to an individual appointment
    When I select the service "Personal development workshops"
    Then "Personal development workshops" lasts 90 minutes and costs 50 euros per booking
    When I choose a future group appointment with at least 3 places, preferring exactly 3
    And I continue to details
    Then the customer details step opens
    And the quantity is 1 and the summary total is "€50.00"
    When I add one participant
    Then the quantity is 2 and the summary total is "€50.00"
    When I add one participant
    Then the quantity is 3 and the summary total is "€50.00"

    When I return from Details to Appointment
    And I select the service "Relaxation and harmony"
    Then the previous appointment selection is cleared
    And I cannot continue to details
    And the only selected card and the summary show "Relaxation and harmony" for 45 minutes at "€45.00"
    When I choose an available appointment on a future date
    And I continue to details
    Then the customer details step opens
    And the individual booking has no quantity controls and totals "€45.00"
