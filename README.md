# BVB / NEXUS — V61 P05.5

Aktualna kompilacja: **P05.5 ORBIT INTEGRATED**. Orbita Premium jest jedynym menu głównym. Dziewięć planet, w tym Christmas Event. Architektura dawnej Metropolii nie jest uruchamiana w menu ani w modułach.

## Jedno źródło aktualnej gry

Repozytorium i gałąź main są źródłem kodu. Plik `current.json` wskazuje aktualną wersję, kolejność zmian oraz plik wejściowy. Nie trzeba importować kolejnych ZIP-ów do repozytorium.

Każda zmiana kodu uruchamia [NEXUS — current game](https://github.com/shadow31905/BVB-/actions/workflows/nexus-current.yml). Testy modułów i silnika odbywają się równolegle z tego samego commitu. Film MP4 jest tworzony dopiero po zaliczeniu obu zestawów testów i trafia do artefaktu `NEXUS-final-film`. Film jest przekazywany w czacie, a kod pozostaje w GitHubie. W kolejnych aktualizacjach należy dostosować testy i scenariusz filmu do zakresu zmiany; samo przejście obecnych testów nie oznacza sprawdzenia wszystkich mechanik.

## Odtworzenie pełnej gry

```sh
python3 build_current.py
```

Otwórz `BVB_NEXUS_V61_WEB_P05_5_ORBIT_INTEGRATED.html` w przeglądarce. Oryginał P05.3 przechowywany jest bezstratnie w 73 częściach; kompilacja stosuje kolejno aktualizacje P05.4 i P05.5. Zapis gracza i silnik rozgrywki zachowano.

## Weryfikacja

- [Odbiór menu i 11 modułów](https://github.com/shadow31905/BVB-/actions/runs/50530299555): 21/21 testów, 3 rozdzielczości, brak błędów JavaScript.
- [Test silnika i treningu](https://github.com/shadow31905/BVB-/actions/runs/50530469007): pomyślny; pomiar requestAnimationFrame w środowisku testowym 60,38 FPS.
- Archiwalny pełny HTML P05.5 jest dostępny w artefakcie poprzedniego odbioru. Nowe przebiegi nie publikują kopii gry; kod źródłowy i receptura kompilacji pozostają w repozytorium.

Repozytorium prywatne. Nie skonfigurowano publicznego hostingu.