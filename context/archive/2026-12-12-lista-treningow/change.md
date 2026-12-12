---
change_id: lista-treningow
title: Lista treningów na stronie
status: archived
created: 2026-12-12
updated: 2026-12-12
archived_at: 2026-12-12T12:04:24Z
---

## Notes

**Problem.** Ania zapisuje treningi w notatkach i nie widzi ich w jednym miejscu. Strona pod adresem aplikacji ma już listę dwóch treningów, ale nic nie dowodzi, że lista jest w odpowiedzi strony, a sprawdzenie na żywo „strona” zalicza ją po samym tytule „Dziennik treningów”, więc pusta lista też by przeszła.

| Problem | Przyczyna | Dowód | Czym załatwiona |
|---|---|---|---|
| Ania nie widzi swoich treningów w jednym miejscu | treningi są w notatkach, a strona nie jest jeszcze sprawdzana jako ich lista | „Chcę widzieć swoje treningi na jednej stronie i dopisywać nowe.” (`context/foundation/start.md`, Opis właściciela); `src/index.js:12` | krok 1 · C1 |
| Sprawdzenie na żywo przepuszcza stronę bez listy | starter szuka tylko tytułu strony | `narzedzia/na_zywo.js:24` | krok 1 · C2 |
| Ania chce też dopisywać nowe treningi | pierwsza wersja z PRD (US-01) tylko pokazuje listę | „…i dopisywać nowe.” (`context/foundation/start.md`, Opis właściciela) | nie zbuduję, bo PRD i roadmapa mają w tym kawałku tylko listę (US-01); dopisywanie wymaga osobnej pozycji roadmapy |

**Oczekiwany efekt.**
- Strona `/` w odpowiedzi pokazuje każdy trening jako wiersz z datą, rodzajem i liczbą minut.
- Sprawdzenie na żywo „strona” przechodzi tylko wtedy, gdy odpowiedź strony ma te wiersze.

**Scenariusz człowieka.**
1. Ania otwiera stronę aplikacji pod jej adresem (`/`) i widzi listę swoich treningów: przy każdym datę, rodzaj i liczbę minut.
   - Sprawdzenie: strona · stan końcowy: strona odpowiada 200 z listą treningów · sprzątanie: nic nie tworzy

**Kogo dotyczy.** Ania, która prowadzi dziennik treningów; otwiera stronę w przeglądarce. Strona to jedna lista tekstu, bez układu zależnego od rozdzielczości.

**Ograniczenia.**
- Zmiana nie rusza `## Wdrożenie` ani `## Dostępy` w `CLAUDE.md`, plików w `.github/workflows/` ani kodu ochrony pierwszej publikacji (`/wejscie`, ciasteczko flagi).
- Dane to stała lista `TRENINGI` w `src/index.js`; bez bazy, bez usług zewnętrznych, bez kosztów.
- Testy idą w poleceniu `node --test` z `## Testy w CI`.

**Czego nie robimy.**
- Dopisywania nowych treningów, sumy minut (US-02) i zmiany adresu.
- Zdejmowania ochrony pierwszej publikacji: robi to dopiero „tak” Ani na „Upublicznić?”.

**Decyzje z góry.**
- Kawałek pokazuje listę z istniejącej stałej `TRENINGI` i dodaje tylko test oraz dokładniejsze sprawdzenie na żywo. Źródło: agent — roadmapa S-01 i stan kodu (technika)

**Kryteria akceptacji.**

- **C1.** Odpowiedź strony `/` (z nagłówkiem obejścia ochrony) ma dla każdego treningu z `TRENINGI` wiersz z datą, rodzajem i liczbą minut w postaci `<data> · <rodzaj> · <minuty> min`.
  - Sprawdzenie: polecenie `node --test`
  - Zakres testów: bez ekranów
- **C2.** Sprawdzenie na żywo `strona` (`narzedzia/na_zywo.js`) zapisuje „przeszło” tylko wtedy, gdy odpowiedź strony 200 zawiera wiersze treningów w postaci `<data> · <rodzaj> · <minuty> min`, a przy odpowiedzi bez nich „nie przeszło”.
  - Sprawdzenie: weryfikator — czyta `narzedzia/na_zywo.js` i widzi, że warunek „przeszło” wymaga wierszy treningów w treści odpowiedzi, a nie tylko tytułu; sprawdzenie nie da się wykonać poleceniem w teście, bo starter uruchamia tylko skrypt autopilota
**Ryzyko.** Niskie. Zmiana dodaje test i zaostrza sprawdzenie na żywo dla strony, która tylko czyta stałą listę, i nie dotyka danych, logowania, zależności ani publicznego API.

**Zgodność z piramidą.**
- Po co: pozycja S-01 roadmapy: Ania widzi listę swoich treningów pod adresem aplikacji (US-01).
- Zakłady: bez bazy, usług i kosztów; pierwsza publikacja zostaje za ochroną do „tak” Ani; nic z wykluczeń PRD (dopisywanie, suma) nie wchodzi.
- Granice:
  - Instalacja: nic
  - Pieniądze: nic
  - Dane: nic
  - Terminal człowieka: nic
  - Nieodwracalne przed akceptacją: nic
  - Tymczasowe na stałe: nic
  - Odrzucone prostsze warianty: (a) sama zmiana tekstu strony bez testu — nie dowodzi, że lista jest w odpowiedzi; (b) sprawdzenie na żywo po samym tytule — przepuszcza stronę bez listy
- Najbliżej konfliktu: zakres pierwszej wersji (tylko lista), przechodzi, bo dopisywanie i suma zostają poza kawałkiem.
- Niezależny przegląd: brak konfliktów; usunięte po uwadze „bez tego”: osobne kryterium pilnujące zakresu plików (C3)

## Zatrzymania autopilota

- czas: 2026-12-12 12:02 · krok: implement · powód: odmowa uprawnień: Bash: sed -i 's/^status: implementing/status: implemented/' context/changes/lista-treningow/change.md; git add context/changes/lista-treningow/plan.md context/changes/lista-treningow/change.md context/changes/lista-treningow/runs/2026-12-12-120000-goal-implement.md; git status --p… · zrobiono: przyjęcie · skutek: krok przyjęty, łańcuch dalej
