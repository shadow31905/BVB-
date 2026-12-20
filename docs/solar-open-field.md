# P06.4.4 — Otwarta przestrzeń reakcji

## Zmiana zatwierdzonego projektu
Inspiracja swobodą eksperymentowania w People Playground (bez kopiowania assetów lub treści). Przestrzeń reakcji jest pierwszym widokiem laboratorium, a dotychczasowa komora A+B pozostaje dodatkową metodą. Fizyczna symulacja grawitacyjna nadal jest oddzielnym trybem.

## Rzeczywista implementacja
- 87 znanych typów, 16 początkowych i 71 do odkrycia. 152 wcześniejsze reguły binarne oraz 16 dodatkowych jawnych sekwencji 3–5 składników. Bez wymuszania nowych wyników dla wszystkich permutacji i bez losowej zmiany reguł.
- 64 niezależne instancje obiektów na mapie 1600×900. Stały krok 1/120 s, prędkość, odbicie od granic i sprężyste rozdzielanie w przypadku braku reakcji. Detekcja czasu kontaktu ruchomych obiektów, nie tylko końcowych pozycji.
- Gracz może wybrać składnik i umieścić go na mapie albo przeciągnąć go z katalogu. Przeciągnięcie obiektu jest świadomą operacją kinematyczną: kontakt ręczny zachodzi przy zwolnieniu, a po puszczeniu obiekty mogą poruszać się i reagować w symulacji.
- Kierunek ręczny: obiekt docelowy jest bazą, przenoszony obiekt dodatkiem. Automatyczny kontakt: wolniejszy obiekt jest bazą; w przypadku równej prędkości starszy obiekt, a potem ID. Remis czasu kontaktu rozstrzygany w stabilnej kolejności obiektów.
- Jawne sekwencje wieloskładnikowe rozpoczynają się parami, których nie ma w regułach binarnych. Zgodny prefiks dołącza składnik bez zużywania go. Kolejny kontakt rozszerza prefiks. Pełny wzorzec tworzy rezultat. Błędna kolejność rozłącza składniki bez utraty obiektów. Użytkownik może rozłączyć lub usunąć obiekt samodzielnie.
- Zasady przykładowe (fikcyjne): pył → woda → skała → grawitacja daje planetę skalistą; grawitacja → woda → pył → skała daje planetę oceaniczną. Nie jest to rzeczywista astronomia ani chemia.
- Zrealizowane sterowanie, kamera, krok, pauza, inspektor, ślad przemian, historia i wspólny katalog. Zapisy odkryć migrują dotychczasowy format bez resetowania; mapa zapisuje się niezależnie.
- Limit 64 instancji jest decyzją projektową dla obecnego renderera Canvas i algorytmu kontaktów, nie obietnicą 60/120 FPS na każdym urządzeniu.

## Testy
Weryfikacja silnika: 11094 asercje, 168 rzeczywistych reguł kontaktowych, 324 permutacje zestawów, deterministyczne powtórzenie, zapisywanie niepełnego klastra, anulowanie, ruch, odbicia, pauza i limit. Poprzednie testy silnika reakcji i grawitacji pozostają obowiązujące. Browser acceptance i film mają oddzielne zadania CI; wymagają potwierdzenia wyników przed integracją wspólnej gałęzi.
