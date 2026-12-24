@ui @booking @capacity @regression @P0
Feature: Group capacity and price per participant

  Background:
    Given I open the English booking page
    When I select the service "Creative workshops for children"
    Then "Creative workshops for children" lasts 75 minutes and costs 20 euros per participant

  @AG-17
  Scenario: Select one to three places in a five-place workshop with two places occupied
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

  @dynamic-capacity
  Scenario: Charge per participant up to the available workshop capacity
    When I choose a future group appointment with at least 3 places, preferring exactly 3
    And I continue to details
    Then the customer details step opens
    And the quantity is 1 and the summary total is "€20.00"
    And I cannot remove another participant
    When I add participants one at a time up to the available capacity
    Then I cannot add another participant
    When I remove participants one at a time back to 1
    Then I cannot remove another participant
