<!-- PLAN-REVIEW-REPORT -->
# Plan Review: Zdjęcie ochrony pierwszej publikacji Implementation Plan

- **Plan**: context/changes/upublicznienie-521dc32/plan.md
- **Mode**: Deep
- **Date**: 2026-12-12
- **Verdict**: SOUND
- **Findings**: 0 critical, 1 warnings, 2 observations

## Grounding

Grounding: 6/6 paths ✓ (`src/index.js`, `src/odpowiedz.js`, `test/strona.test.js`, `narzedzia/lokalnie.js`, `narzedzia/na_zywo.js`, `CLAUDE.md`), symbole i linie (`src/index.js:59`, `:63`, `CLAUDE.md:3`, `:22`) ✓. Skanery: rule 10 exit 0 (brak rejestru ograniczeń), rule 4 exit 0, rule 9 exit 0; Progress↔Phase spójne (2 fazy, 6 wierszy Progress, każdy punkt Success Criteria ma wiersz). Krok 3: `node --test` dziś przechodzi (2 testy); wzorzec `--test-name-pattern` dopasowuje cztery planowane nazwy; żaden skrypt, workflow ani test poza planowanymi miejscami nie zależy od `/wejscie`, od 404 na `/` ani od `OBEJSCIE`.

Najmniejsza zmiana (Step 1): usunąć z `src/index.js` kod flagi razem z komentarzem, przepisać test strony tak, żeby wołał `/` bez nagłówka i ciasteczka oraz dodać test 404 na `/wejscie` (C1, C2), a w `CLAUDE.md` usunąć zdanie o pierwszej publikacji za flagą. Lean Execution: faza 1 i poprawka linii 3 `CLAUDE.md` to ta najmniejsza zmiana; reszta fazy 2 ją przekracza (F1).

## Findings

### F1 — Faza 2 przepisuje startery lokalne, choć zmiana bez nich spełnia kryteria

- **Severity**: ⚠️ WARNING
- **Location**: Phase 2 — `narzedzia/lokalnie.js`, `narzedzia/na_zywo.js`, `CLAUDE.md:22`
- **Detail**: C1 i C2 domyka faza 1 (Worker + testy `node --test`). Starter `na_zywo.js` jest wzorem Factory (nagłówek pliku: „według wzoru startera Factory”), a po usunięciu bramki jego nagłówek `X-Obejscie` i sekret w `env` są ignorowane przez Workera, więc nie szkodzą i nie psują kryterium. Zdanie z linii 22 `CLAUDE.md` pozostaje prawdziwe, dopóki startery się nie zmienią. Plan nie wskazuje zdarzenia, w którym mniejsza wersja zawiodła; powód („sprawdzenie na żywo ma dowodzić scenariusza bez nagłówka”) jest słaby, bo na adresie wdrożonym autopilot i tak wysyła `NA_ZYWO_OBEJSCIE_NAGLOWEK` (`## Wdrożenie`: „obejście ochrony: X-Obejscie obejscie”), a dowód „bez nagłówka” daje test C1 z fazy 1. Zmiana wzoru startera zwiększa też ryzyko rozjazdu z innymi projektami. Decyzja z `## Pytania do człowieka` (`rozstrzygnął: agent`) nie jest słowem człowieka. Plan zakłada też zmianę linii 22 i trzy pliki więcej niż trzeba.
- **Fix**: Usunąć z planu zmiany `narzedzia/lokalnie.js` i `narzedzia/na_zywo.js` oraz linię 22 `CLAUDE.md`; faza 2 zostaje przy usunięciu zdania z linii 3 `CLAUDE.md` (kryteria 2.3 i 2.4; 2.1 i 2.2 odpadają razem ze starterami, a wiersz `## Pytania do człowieka` o starterach zostaje jako historia decyzji z dopiskiem). Najmniej zmian: wiersze 2.1, 2.2 usunąć z Progress i Success Criteria, wiersze 2.3, 2.4 przenumerować na 2.1, 2.2.
  - Intent: within
- **Decision**: AUTO-FIX (da się mniej): Faza 1 z linią 3 `CLAUDE.md` już spełnia C1 i C2, a zmiany w `narzedzia/lokalnie.js`, `narzedzia/na_zywo.js` i linii 22 `CLAUDE.md` da się usunąć z planu; nie usuwa to żadnej ochrony, a decyzja o starterach ma `rozstrzygnął: agent`, więc bramka 1 nie obowiązuje.

### F2 — Plan nie podaje, czym zastąpić warunek `lokalny ?` w `na_zywo.js`

- **Severity**: 👁 OBSERVATION
- **Location**: Phase 2 — `narzedzia/na_zywo.js`
- **Detail**: `lokalny` jest użyte w liniach 10, 11, 12 i 15 (`narzedzia/na_zywo.js`), `randomUUID` w 6 i 10. Po usunięciu sekretu warunek startu instancji trzeba oprzeć na `process.env.PORT`, a import `randomUUID` usunąć; zostawienie referencji do `lokalny` dałoby `ReferenceError`. Kontrakt planu („Z `PORT` starter uruchamia instancję bez sekretu”) to pokrywa, więc to tylko doprecyzowanie.
- **Fix**: Dopisać w kontrakcie: `const serwer = process.env.PORT ? await instancja(process.env.PORT, process.env.HOST || "127.0.0.1") : null;`, nagłówki zaczynają od `{}`, import `randomUUID` znika (nieaktualne, gdy F1 usuwa zmiany starterów).
- **Decision**: AUTO-FIX (da się mniej): razem z F1: zmiana `na_zywo.js` wypada z planu, więc doprecyzowanie zastąpienia warunku `lokalny ?` przestaje być potrzebne.

### F3 — Dokumenty fundamentu nadal opisują flagę w kodzie

- **Severity**: 👁 OBSERVATION
- **Location**: Decyzje planu — `context/foundation/infrastructure.md:6`, `context/foundation/test-plan.md:15`
- **Detail**: Po zmianie `infrastructure.md:6` („Ochrona pierwszej publikacji: flaga w kodzie”) i `test-plan.md:15` („Treść za flagą widoczna bez ciasteczka”) opisują kod, którego już nie ma. Plan świadomie ich nie rusza (decyzje sesji głównej), więc to rozjazd opisu, a nie błąd planu.
- **Fix**: Zostawić w planie jak jest i zgłosić sesji głównej do poprawki fundamentu.
- **Decision**: AUTO-SKIP (styl): opis w `context/foundation/infrastructure.md:6` i `test-plan.md:15` rozjeżdża się z kodem, ale plan świadomie ich nie rusza, więc jest to uwaga o opisie bez wpływu na kryteria C1 i C2.
