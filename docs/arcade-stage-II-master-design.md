# NEXUS — Master Design etapu II

Zatwierdzone 20.12.2026 — 76 ustaleń. Pierwotna kolejność produkcji została zastąpiona aneksem poniżej; żadna z poniższych funkcji nie jest oznaczona jako wykonana.

## P06.4.1 — Color Switch

1. Endless, kampania, próba czasowa, codzienne wyzwanie i tryb specjalny; trening/relaks z checkpointami.
2. 250 poziomów kampanii.
3. 7 trudności.
4. 4 kolory jak w oryginale.
5. 25 przeszkód o indywidualnych mechanikach.
6. Precyzyjny silnik fizyczny i testy trajektorii.
7. Kontrolowana zmiana kolorów zapewniająca możliwość przejścia.
8. Ciągłe wykrywanie kolizji, także przy szybkich ruchach.
9. Proceduralny Endless, zweryfikowany bez niemożliwych układów.
10. Checkpointy tylko w treningu/relaksie.
11. Kliknięcie, dotyk, klawiatura z niskim opóźnieniem.
12. Liniowe odblokowywanie poziomów.
13. 50 skinów z indywidualnymi śladami.
14. Kolory, rozróżnialne wzory i symbole.
15. Premium NEXUS, efekty energetyczne i płynne transformacje.
16. Progresja, rekordy, osiągnięcia i kosmetyki.

## P06.4.2 — Fruit Ninja

1. Klasyczny, Zen, Arcade, wyzwania i trening.
2. 24 rodzaje owoców.
3. Szczegółowe modele 3D z indywidualnymi wnętrzami.
4. Geometryczne przecięcie zgodne z gestem.
5. Indywidualna masa, rotacja, trajektorie i fizyka fragmentów.
6. Mysz i wielodotyk.
7. Ciągłe wykrywanie szybkich gestów i wielu owoców.
8. Klasyczne wirtualne pułapki.
9. Kombinacje od 3 owoców, premie za długie kombinacje i precyzję.
10. Podwójne punkty, spowolnienie, zwiększony spawn i rzadkie bonusy specjalne.
11. Długość właściwa poszczególnym trybom.
12. 100 poziomów wyzwań.
13. Indywidualne efekty owoców, fragmenty i ślady gestów.
14. 10 autorskich animowanych scenerii.
15. 30 kosmetyków śladów gestu z indywidualnymi efektami.
16. Wyniki, kombinacje, celność, rekordy, osiągnięcia.

## P06.4.3 — Bouncy Ball

1. Automatyczne odbijanie jak w oryginale, precyzyjna kontrola pozioma.
2. Kampania, trening, Endless, edytor, próby czasowe.
3. 500 poziomów.
4. 10 światów.
5. 7 trudności.
6. Kamera adaptacyjna.
7. Strzałki, A/D, konfigurowalne przyciski dotykowe.
8. 25 rodzajów platform o odrębnych właściwościach.
9. Platformy ruchome i znikające, teleporty, przełączniki i grawitacja, wprowadzane stopniowo.
10. Wszystkie wymagane gwiazdy jako cel.
11. Precyzyjne odbicia, tarcie, kolizje zależne od powierzchni.
12. Checkpointy zależne od trudności i trybu.
13. Całkowicie liniowe odblokowywanie także między światami.
14. Pełny edytor, testowanie i zapis plansz.
15. Indywidualne modele platform, tła, efekty i muzyka dla każdego świata.
16. Rozwiązywalność, trajektorie, kolizje i rzeczywiste przejścia wszystkich poziomów.

## P06.4.4 — Solar Sandbox

1. 3D z opcjonalnym widokiem orbitalnym 2D.
2. Sandbox, Układ Słoneczny, scenariusze, wyzwania orbitalne i edukacja.
3. Grawitacja N-body, stabilny integrator.
4. Planety, gwiazdy, księżyce, asteroidy, komety, planety karłowate, gazowe olbrzymy i czarne dziury.
5. Adaptacyjny limit obiektów zależny od wydajności.
6. Presety i edytor masy, promienia, pozycji, prędkości.
7. Ręczne i automatyczne orbity, przewidywane trajektorie.
8. Adaptacyjne skale czasu, pauza, pojedynczy krok.
9. Zderzenia zależne od masy i prędkości, zachowanie pędu.
10. Promieniowanie gwiazd, przybliżona temperatura równowagowa.
11. Kamera 3D: obrót, zoom, śledzenie.
12. Masa, promień, prędkość, okres orbitalny, energia, pęd, temperatura, wykresy.
13. 20 scenariuszy, w tym układy podwójne i egzoplanety.
14. Lokalne zapisy bez sztucznego limitu, eksport i import.
15. Proceduralne planety, atmosfery, pierścienie i oświetlenie.
16. Testy orbit, zderzeń, energii, błędów numerycznych i wydajności.

## Wspólne wymagania

1. Zastąpiono aneksem: cztery niezależne gałęzie; wspólna integracja po weryfikacji.
2. Wierne zachowanie mechanik oryginałów, autorska oprawa i rozszerzenia.
3. 60 FPS z obsługą 120 FPS, stały krok fizyki.
4. Premium NEXUS, indywidualna identyfikacja.
5. Indywidualne efekty audio, autorska lub licencjonowana muzyka, regulacja, mute.
6. Regulowany podział ekranu, pauza rundy, zachowanie stanu, nagrody.
7. Punkty Arcade, darmowe kosmetyki, zero mikropłatności.
8. Pełny autosave, migracja i ochrona zapisów.
9. Testy mechanik, grafiki, urządzeń mobilnych, zapisów, integracji i regresji.
10. Rzeczywiste stabilne 30 FPS, bez sztucznego uzupełniania spadków i interpolacji, oryginalny dźwięk, maks. 20 MB.
11. Wszystkie funkcje, poprawki, powtórne testy, zweryfikowany film, brak znanych istotnych błędów.
12. Wspólna aktualizacja 8 minigier i pełna regresja Arcade.

## Bramka jakości etapu I

Minesweeper P06.3.6: testy #45 9/9, nagranie #45 ma 1205 sztucznie powielonych i 321 odrzuconych klatek. Przed Color Switch wymagany nowy film zweryfikowany pod kątem rzeczywistej częstotliwości rejestracji, bez maskowania braków klatek. Nie zmieniamy zatwierdzonej mechaniki Sapera ani stabilnej gałęzi main.


# Aneks zatwierdzony — 20.12.2026

24 dodatkowe ustalenia; łącznie 100 decyzji, z zastąpieniem poprzedniej zasady kolejności produkcji. Bramka etapu I: nagranie Sapera #3 uzyskało 1457 klatek, 30,0003 FPS źródłowo, zero dodanych i odrzuconych klatek, 3 548 715 bajtów, audio 48,566 s. Etap II odblokowany.

## Organizacja produkcji
1. Cztery niezależne gałęzie rozwijane równolegle.
2. Wspólna integracja po niezależnej weryfikacji czterech minigier.
3. Dynamiczne priorytety według testów i błędów.
4. Cztery filmy indywidualne oraz zbiorczy trailer.

## Color Switch
1. Indywidualne tempo przeszkody i poziomu.
2. Animowana zmiana koloru z efektem świetlnym i dźwiękowym.
3. Trzy gwiazdki, rekord czasu i efektywność skoków.
4. Zmienne wyzwania: limit skoków, rytm i nietypowe przeszkody.

## Fruit Ninja
1. Adaptacyjna liczba jednoczesnych owoców.
2. Kombinacje, mnożniki, precyzja i specjalne sekwencje.
3. Fizyka fragmentów, rotacja, indywidualne wnętrza i sok.
4. Zróżnicowane cele, ograniczenia i warunki wyzwań.
5. Trzy utracone owoce, odzyskanie szansy za wynik.

## Bouncy Ball
1. 50 poziomów na świat, rosnąca złożoność.
2. Krótkie zagadki oraz rozbudowane trasy.
3. Odbicia zależne od powierzchni i mechanik.
4. Medale czasowe, rekordy i duch najlepszej próby.
5. Edytor: konfiguracja, testowanie, cofanie, eksport i import.

## Solar Sandbox
1. Układy planetarne, wielogwiazdowe i większe struktury ograniczone wydajnością.
2. Jednostki rzeczywiste z przeliczaniem.
3. Adaptacyjny krok integracji i wybór precyzji.
4. Edycja podczas pauzy i symulacji, cofanie zmian.
5. Interaktywne wykresy, trajektorie i porównania.
6. Lekcje, eksperymenty i zadania z wyjaśnieniem wyników.
