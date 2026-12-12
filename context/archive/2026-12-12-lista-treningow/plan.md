---
change_id: lista-treningow
---

# Lista treningów na stronie — plan

## Overview

Strona `/` już pokazuje wiersze z `TRENINGI`; zmiana dodaje dowód w teście (odpowiedź Workera z nagłówkiem obejścia) i zaostrza sprawdzenie na żywo `strona`, żeby wymagało wierszy treningów, a nie samego tytułu.

**Co usuwa albo zastępuje.** Nic, bo zmiana tylko zmienia istniejący test i warunek „przeszło” w `narzedzia/na_zywo.js` (zamiast samego tytułu wiersze `<data> · <rodzaj> · <minuty> min`).

## Części

- Test strony — `test/strona.test.js`
- Sprawdzenie na żywo — `narzedzia/na_zywo.js`

Zmienia układ: nie

## Decyzje planu

- Istniejący test „strona pokazuje każdy trening” wywołuje `strona()` wprost, więc zostaje zmieniony tak, by szedł przez `worker.fetch` na `/` z nagłówkiem `X-Obejscie`; to zastępuje test, nie dubluje go, bo C1 mówi o odpowiedzi strony.
- Sprawdzenie na żywo buduje oczekiwane wiersze z wzorca `<data> · <rodzaj> · <minuty> min` (regex na treści odpowiedzi), bez importu `TRENINGI`, bo na żywo sprawdza się też wersję pod adresem, której dane są jej własne.

## What We're NOT Doing

- Dopisywania treningów, sumy minut, zmiany adresu.
- Zmian w `## Wdrożenie`, `## Dostępy`, `.github/workflows/` i kodzie ochrony (`/wejscie`, ciasteczko).
- Zmian w `src/index.js`.

## Phase 1: Test odpowiedzi strony

**Criteria**: C1

### Changes Required:

**File**: `test/strona.test.js`
**Intent**: Test „strona pokazuje każdy trening” pobiera `/` przez `worker.fetch` z nagłówkiem obejścia i sekretem w `env`, oczekuje 200 i dla każdego treningu z `TRENINGI` wiersza `<data> · <rodzaj> · <minuty> min`.

### Success Criteria:

#### Automated Verification:

- [ ] `node --test --test-name-pattern="strona pokazuje każdy trening"`

## Phase 2: Sprawdzenie na żywo wymaga wierszy

**Criteria**: C2

### Changes Required:

**File**: `narzedzia/na_zywo.js`
**Intent**: Wynik „przeszło” tylko dla odpowiedzi 200, której treść ma co najmniej jeden wiersz w postaci `<data> · <rodzaj> · <minuty> min`; w przeciwnym razie „nie przeszło” z powodem, że brak wierszy treningów.

### Success Criteria:

#### Automated Verification:

- [ ] `node --check narzedzia/na_zywo.js`
- [ ] `node --test`

## Plan Changes

> Append-only. One entry per departure from the plan, written in the same commit as the phase. See `references/progress-format.md`.

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles.

### Phase 1: Test odpowiedzi strony

#### Automated

- [x] 1.1 Test odpowiedzi strony z wierszami treningów — e517001

### Phase 2: Sprawdzenie na żywo wymaga wierszy

#### Automated

- [x] 2.1 Sprawdzenie na żywo wymaga wierszy treningów — ed7c787
- [x] 2.2 Pełny zestaw testów — ed7c787
