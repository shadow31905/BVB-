# BVB / NEXUS

Repozytorium kodu gry. Aktualna wersja: `current.json` (P05.6).

Kompilacja lokalna: `python3 build_current.py`. Kompilacja WWW: `python3 build_web.py` (katalog `dist`, stały adres `/`, skrypt gry z hashem treści).

Nowe zmiany gry zapisuj na gałęzi `development`. CI sprawdza mechaniki, moduły, jakość techniczną planet oraz zachowanie postępu przy wymianie wersji pod tym samym adresem. Dopiero pomyślna weryfikacja pozwala opublikować sprawdzony commit na `main`. Hosting wyłącznie GitHub Pages. Wdrożenie jest domyślnie wyłączone; uruchomienie wymaga świadomego włączenia Pages (Source: GitHub Actions) i zmiennej repozytorium `NEXUS_PAGES_ENABLED=true`. Prywatne repozytorium nie oznacza prywatnej strony Pages. Raporty i filmy przekazywane w czacie, nie w kodzie gry.

Nie zmieniaj kluczy zapisu ani identyfikatorów przedmiotów bez zgodnej migracji. Zapis pozostaje w przeglądarce pod tym samym originem; przeniesienie na inny adres lub urządzenie wymaga migracji/eksportu danych. Nie czyść localStorage podczas aktualizacji.
