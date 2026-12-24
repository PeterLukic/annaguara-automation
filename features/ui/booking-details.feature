@ui @booking @details @regression
Feature: Customer details validation

  Background:
    Given I open the English booking page
    When I select the service "Relaxation and harmony"
    Then the only selected card and the summary show "Relaxation and harmony" for 45 minutes at "€45.00"
    When I choose an available appointment on a future date
    Then I can continue to details
    When I continue to details
    Then the customer details step opens

    When I enter the details for customer "U1"
    Then the form shows the details for customer "U1"

  @AG-15 @P0 @negative
  Scenario: Give consent after a blocked attempt to continue
    Then the booking consent checkbox is unchecked
    And the customer details form has no validation errors
    When I continue from customer details
    Then the only validation error for consent is "Tick the sample consent box to continue."
    And I remain on Details without reaching Payment
    And the form shows the details for customer "U1"

    When I accept the booking consent
    Then the customer details form has no validation errors
    When I continue from customer details
    Then the payment step opens

  @AG-12 @P1 @validation @negative
  Scenario Outline: Reject a full name that is too short after trimming (<case>)
    When I accept the booking consent
    And I enter a <letters>-letter name with <padding> spaces on each side
    And I continue from customer details
    Then the only validation error for name is "Enter a name between 2 and 100 characters."
    And I remain on Details without reaching Payment

    Examples:
      | case              | letters | padding |
      | empty             | 0       | 0       |
      | spaces only       | 0       | 2       |
      | one letter        | 1       | 0       |
      | padded one letter | 1       | 2       |

  @AG-12 @P1 @validation @positive
  Scenario Outline: Accept a two-letter full name with <padding> spaces on each side
    When I accept the booking consent
    And I enter a 2-letter name with <padding> spaces on each side
    And I continue from customer details
    Then the payment step opens

    Examples:
      | padding |
      | 0       |
      | 2       |

  @AG-13 @P1 @validation @negative
  Scenario Outline: Reject an invalid email address (<case>)
    When I accept the booking consent
    And I enter "<email>" as my email address
    And I continue from customer details
    Then the only validation error for email is "Enter a valid example email address."
    And I remain on Details without reaching Payment

    Examples:
      | case             | email                 |
      | empty            |                       |
      | missing at sign  | ana.example.com       |
      | missing domain   | ana@                  |
      | consecutive dots | ana..test@example.com |

  @AG-13 @P1 @validation @positive
  Scenario: Accept a valid email address
    When I accept the booking consent
    And I enter "ana.test@example.com" as my email address
    And I continue from customer details
    Then the payment step opens

  @P1 @validation
  Scenario Outline: Limit the <field> field to <limit> characters when entering <attempted>
    When I accept the booking consent
    And I try to enter <attempted> characters in the <field> field
    Then the <field> field keeps exactly the first <limit> of the <attempted> characters
    And the customer details form has no validation errors
    When I continue from customer details
    Then the payment step opens

    @AG-12 @positive
    Examples: Full name at the limit
      | field | attempted | limit |
      | name  | 100       | 100   |

    @AG-12 @negative
    Examples: Extra name character prevented
      | field | attempted | limit |
      | name  | 101       | 100   |

    @AG-13 @positive
    Examples: Email at the limit
      | field | attempted | limit |
      | email | 254       | 254   |

    @AG-13 @negative
    Examples: Extra email character prevented
      | field | attempted | limit |
      | email | 255       | 254   |

  @AG-14 @P1 @validation @positive
  Scenario Outline: Accept a Slovenian phone number in <format> format
    When I accept the booking consent
    And I enter "<number>" with "Slovenia" selected as the phone country
    Then the phone field shows "<number>" for "Slovenia (+386)"
    When I continue from customer details
    Then the payment step opens

    Examples:
      | format        | number       |
      | international | +38631234567 |
      | national      | 031234567    |

  @AG-14 @P1 @validation @negative
  Scenario Outline: Reject a phone number that is invalid for the selected country (<case>)
    When I accept the booking consent
    And I enter "<number>" with "<country>" selected as the phone country
    Then the phone field shows "<digits>" for "<country> (<code>)"
    When I continue from customer details
    Then the only validation error for phone is "<message>"
    And I remain on Details without reaching Payment

    Examples:
      | case                      | country        | code | number               | digits         | message                            |
      | empty                     | Slovenia       | +386 |                      |                | Please enter your phone number.    |
      | too short                 | Slovenia       | +386 | 123                  | 123            | Please enter a valid phone number. |
      | invalid calling code      | Slovenia       | +386 | +99931234567         | +99931234567   | Please enter a valid phone number. |
      | extension                 | Slovenia       | +386 | +38631234567 ext. 42 | +3863123456742 | Please enter a valid phone number. |
      | Slovenian number under UK | United Kingdom | +44  | 031234567            | 031234567      | Please enter a valid phone number. |

  @AG-16 @P1 @negative @validation
  Scenario: Correct several missing details
    When I clear my full name, email and phone number
    Then the booking consent checkbox is unchecked
    And the customer details form has no validation errors
    When I continue from customer details
    Then the full name field has focus
    And I remain on Details without reaching Payment
    And the form shows exactly these validation errors
      | name    | Enter a name between 2 and 100 characters. |
      | email   | Enter a valid example email address.       |
      | phone   | Please enter your phone number.            |
      | consent | Tick the sample consent box to continue.   |

    When I restore the name for customer "U1"
    Then the form shows exactly these validation errors
      | email   | Enter a valid example email address.       |
      | phone   | Please enter your phone number.            |
      | consent | Tick the sample consent box to continue.   |

    When I restore the email for customer "U1"
    Then the form shows exactly these validation errors
      | phone   | Please enter your phone number.            |
      | consent | Tick the sample consent box to continue.   |

    When I restore the phone for customer "U1"
    Then the only validation error for consent is "Tick the sample consent box to continue."
    And the form shows the details for customer "U1"
    When I accept the booking consent
    Then the customer details form has no validation errors
    When I continue from customer details
    Then the payment step opens
