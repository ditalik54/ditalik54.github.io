# NEXORA — panel finansów osobistych z asystentem AI

**Demo:** https://ditalik54.github.io/nexora/

Interaktywny dashboard finansowy w stylu nowoczesnych produktów fintech/SaaS: ciemny granatowy interfejs, fioletowe akcenty, wykresy i asystent AI. To projekt do portfolio — wszystkie dane są przykładowe (EUR).

![Podgląd](preview.png)

## Co działa

- **Overview** — saldo, przychody i wydatki z porównaniem do poprzedniego miesiąca, stopa oszczędzania, wykres wydatków (7D / 30D / 6M), podział na kategorie, ostatnie transakcje, budżety, cele i wnioski AI
- **Transactions** — wyszukiwanie, filtry (typ, kategoria, okres), sortowanie, usuwanie z „Undo”, eksport CSV
- **Analytics** — przychody vs. wydatki, miesięczny bilans, trend salda, kategorie vs. średnia, top sprzedawcy
- **Budgets** — limity z prognozą na koniec miesiąca, edycja, nowe budżety
- **Financial Goals** — tworzenie celów, wpłaty, plan „ile odkładać miesięcznie”
- **AI Assistant** — czat z podpowiedziami i historią pytań; odpowiedzi to karty z werdyktem, prognozą i wskazówkami
- **Settings** — profil, powiadomienia, eksport, przywracanie danych demo i pusty stan
- Responsywność: komputer, tablet, telefon (menu w szufladzie)

## Asystent AI bez płatnego API

Asystent nie wysyła danych na zewnątrz. Odpowiedzi są **liczone z danych użytkownika** w przeglądarce, np. na pytanie
„Can I afford to spend €300 on a new phone this month?” sprawdza przychód, wydatki w tym miesiącu, rachunki,
które jeszcze zostały do zapłaty, typowe dzienne wydatki do końca miesiąca i wpływ na budżet „Shopping”.
W interfejsie jest to jasno oznaczone jako tryb demo.

## Technologie

React 19, Tailwind CSS 4, ikony Lucide (`react-icons/lu`), wykresy na d3 (`d3-shape`, `d3-scale`), esbuild.
Wykresy zrobiłem jako własne komponenty React na d3 zamiast Recharts — z podpowiedziami po najechaniu, przełączaniem zakresu i podświetlaniem.

```
src/
  App.jsx          układ, nawigacja, stan aplikacji (localStorage)
  data.js          przykładowe dane i obliczenia
  ai.js            logika asystenta
  charts.jsx       wykresy: AreaChart, BarsChart, Donut, Ring, Sparkline
  ui.jsx           komponenty: Card, Button, Tabs, Modal, Progress…
  pages/           Overview, Transactions, Analytics, Budgets, Goals, Assistant, Settings
build.mjs          budowanie (esbuild + Tailwind)
tests/             test end-to-end w przeglądarce
```

## Testy

`tests/test_nexora.py` (Playwright) przechodzi przez aplikację jak użytkownik — **31 sprawdzeń**: nawigacja po 7 sekcjach,
zakładki wykresu, walidacja i dodanie transakcji, wyszukiwanie, usuwanie i „Undo”, filtry, eksport CSV, edycja budżetu,
nowy cel i wpłata, 3 odpowiedzi asystenta, puste stany, przywracanie danych, zapis po odświeżeniu oraz brak przewijania w bok na tablecie i telefonie.

```
node build.mjs
python -m http.server 8766 --directory dist &
python tests/test_nexora.py
```
