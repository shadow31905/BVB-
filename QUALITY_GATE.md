# NEXUS — obowiązkowa kontrola uproszczeń

Zasada zatwierdzona przez użytkownika: każdy dodawany lub przebudowywany element musi przejść indywidualny test uproszczeń bezpośrednio po wykonaniu, przed przejściem do następnego elementu. Nie zastępuje go zbiorczy test uruchomienia gry.

## Cykl każdego elementu

1. Określ zatwierdzone wymagania i konkretne kryteria odbioru.
2. Wykonaj element w rzeczywistym kodzie gry.
3. Sprawdź rzeczywisty efekt, nie sam kod ani opis: dla grafiki obejrzyj render w docelowej skali i zbliżeniu; dla animacji sprawdź pełny przebieg; dla mechaniki przetestuj wszystkie wymagane fazy i przypadki.
4. Oceń zgodność: kompletność funkcji, jakość wizualna, indywidualność, brak tymczasowych zamienników, brak widocznych cięć i przypadkowego kopiowania, zgodność z ustaleniami i brak regresji. Optymalizacja bez utraty ustalonego efektu jest dopuszczalna.
5. Wynik FAIL: popraw przyczynę i powtórz kontrolę tego elementu. Wynik NIEZWERYFIKOWANY: nie zaliczaj. Wynik PASS: zapisz dowód i dopiero wtedy przejdź dalej.
6. Po integracji ponów odpowiednie kontrole oraz testy regresji. Film nagrywaj z rzeczywistej gry; nie przedstawiaj wersji z otwartymi błędami jako gotowej.

## Rejestr kontroli

Dla każdego elementu odnotuj: identyfikator, wymaganie, metodę testu, rzeczywisty dowód (np. zrzut lub log), wykryty problem, poprawkę, wynik ponownego testu i końcowy status PASS / FAIL / NIEZWERYFIKOWANY.

Nie zaliczaj kontroli jakości wyłącznie dlatego, że skrypt działa lub test techniczny przeszedł. Automatyczne testy nie rozstrzygają samodzielnie jakości artystycznej.

## Aktualny przypadek: planety Orbity

Każdą z 9 planet i Słońce należy sprawdzić osobno. Widoczne szwy, prostokątne fragmenty, sztuczne odcięcia, powtarzalna powierzchnia ze zmienionym kolorem lub brak zatwierdzonych szczegółów oznaczają FAIL. Zgłoszenie użytkownika o cięciach planet w P05.5 pozostaje otwarte do rzeczywistej poprawy i weryfikacji. Nie oznaczaj obecnej grafiki jako zaakceptowanej na podstawie wcześniejszych testów nawigacji.
