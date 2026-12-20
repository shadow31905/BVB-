# P06.4.4 — Laboratorium reakcji

Zatwierdzony zakres: niezależny tryb obok symulacji orbitalnej, bez zmian w silniku grawitacyjnym. Reguły autorskie, nie model rzeczywistej chemii. Brak rzadkości i reakcji dla niezdefiniowanych par. Wszystkie składniki są wielokrotnego użytku.

## Decyzje delegowane
- 16 składników początkowych, 71 odkrywanych, 87 elementów łącznie.
- 152 jednoznaczne, jawnie opracowane uporządkowane reguły. 21 par z różnymi wynikami w obu kierunkach, 9 par z tym samym wynikiem w obu kierunkach, 87 reguł jednokierunkowych i 5 samopołączeń.
- Rezultaty obejmują fikcyjne materiały, ciała, pola i zjawiska. Nie wszystkie kombinacje mają wynik. Nie ma losowo generowanych receptur ani sztucznego mnożenia wyników.
- Brak limitu liczby kolejnych kombinacji. Największa minimalna głębokość odkrycia to 7, sprawdzono również łańcuch 9 reakcji.
- Komora A + B, zamiana kolejności, przeciąganie dodatku na bazę, wybór kliknięciem lub dotykiem, wykorzystanie rezultatu jako kolejnej bazy.
- Katalog, wyszukiwanie składników, filtr kategorii, paginacja, drzewo odkrytych połączeń, historia pierwszych odkryć i ponowne wczytywanie receptury.
- Renderowanie proceduralnych form Canvas 2D; animacja przyciągania, poświata, cząstki, przemiana i osobne brzmienie rezultatu. Nie obiecujemy natywnego renderera 3D.
- Osobny klucz lokalnego zapisu, odtwarzanie historii z weryfikacją osiągalności. Integracja z istniejącą pauzą i widocznością Arcade; brak ingerencji w fizykę orbitalną.

## Bramka jakości
- Test wszystkich 7569 uporządkowanych par (152 reakcji, 7417 braku reakcji), pełna osiągalność, odwrócone pary, wieloetapowe odkrycia, błędne zapisy i ponowne wczytanie.
- Przeglądarkowa kontrola animacji, sterowania myszą i dotykiem, grafu, historii, zachowania podczas meczu oraz regresja Solar Sandbox.
- Film indywidualny obejmuje również laboratorium reakcji; dotychczasowe kryteria rzeczywistych 30 FPS, oryginalnego audio i maksymalnie 20 MB pozostają obowiązujące.
