# Portfolio — ditalik54

Strona: **https://ditalik54.github.io/**

Tworzę działające aplikacje z pomocą AI i sprawdzam, czy naprawdę działają.

## Projekty

### NEXORA — [otwórz](https://ditalik54.github.io/nexora/)

Panel finansów osobistych z asystentem AI (React, Tailwind CSS, d3). 7 sekcji, interaktywne wykresy, budżety, cele i czat, który odpowiada na pytania o pieniądze, licząc odpowiedź z danych użytkownika — bez płatnego API. 31 testów end-to-end. Szczegóły: [`nexora/README.md`](nexora/README.md).

### Budżet domowy — [otwórz](https://ditalik54.github.io/budzet/)

Aplikacja do kontroli domowych finansów, działająca w przeglądarce, bez instalacji i bez serwera.

- wydatki i przychody w kategoriach, saldo miesiąca i procent odłożonych pieniędzy
- limity miesięczne na kategorie z ostrzeżeniem o przekroczeniu
- wykres wydatków według kategorii i porównanie ostatnich 6 miesięcy
- edycja, wyszukiwanie, filtr kategorii, usuwanie z opcją „Cofnij”
- import i eksport CSV (separator `;`, otwiera się w polskim Excelu)
- dane zapisywane w `localStorage`, układ działa na telefonie

Kod: [`budzet/index.html`](budzet/index.html) — jeden plik HTML, CSS i JavaScript bez bibliotek.

## Jak sprawdziłem, że działa

[`testy/test_budzet.py`](testy/test_budzet.py) otwiera aplikację w przeglądarce (Playwright) i sprawdza:
walidację formularza, dodawanie, edycję, usuwanie i cofanie, limity, eksport i import CSV
(z polskimi kwotami typu „1 200,50” i średnikami w opisie), zapis po odświeżeniu,
odporność na HTML w opisie oraz układ na ekranie 375 px.

```
pip install playwright && playwright install chromium
python testy/test_budzet.py
```

## Narzędzia

Claude (AI do pisania kodu), HTML/CSS/JavaScript, Playwright, GitHub Pages.
