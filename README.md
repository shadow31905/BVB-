# BVB / NEXUS — V61 P05.5

Aktualna kompilacja: **P05.5 ORBIT INTEGRATED**. Orbita Premium jest jedynym menu głównym. Dziewięć planet, w tym Christmas Event. Architektura dawnej Metropolii nie jest uruchamiana w menu ani w modułach.

## Odtworzenie pełnej gry

```sh
python3 build_current.py
```

Otwórz `BVB_NEXUS_V61_WEB_P05_5_ORBIT_INTEGRATED.html` w przeglądarce. Oryginał P05.3 przechowywany jest bezstratnie w 73 częściach; kompilacja stosuje kolejno aktualizacje P05.4 i P05.5. Zapis gracza i silnik rozgrywki zachowano.

## Weryfikacja

- [Odbiór menu i 11 modułów](https://github.com/shadow31905/BVB-/actions/runs/50530299555): 21/21 testów, 3 rozdzielczości, brak błędów JavaScript.
- [Test silnika i treningu](https://github.com/shadow31905/BVB-/actions/runs/50530469007): pomyślny; pomiar requestAnimationFrame w środowisku testowym 60,38 FPS.
- Pełny HTML dostępny również jako artefakt z przebiegu odbioru.

Repozytorium prywatne. Nie skonfigurowano publicznego hostingu.