# Zdjęcie ochrony pierwszej publikacji Implementation Plan

## Overview

Usuwamy z Workera cały kod flagi pierwszej publikacji (`/wejscie`, ciasteczko `flaga`, nagłówek `X-Obejscie`, bramkę 404 na `/`), żeby `/` odpowiadał każdemu listą treningów, i porządkujemy to, co o fladze mówią testy i `CLAUDE.md`. Problem i kryteria C1, C2 są w `change.md`; ustalenia kodu w `research.md`.

**Co usuwa albo zastępuje.** Kod flagi ochrony w `src/index.js` (`WAZNOSC_S`, `podpis`, `wazny`, `ciasteczko`, obsługa `/wejscie`, `/wejscie/<znak>`, odczyt `env.OBEJSCIE`, bramka 404 na `/`) razem z jego komentarzem nagłówkowym; w `CLAUDE.md` zdanie o pierwszej publikacji za flagą. Zastępuje je zwykła ścieżka `/` bez kontroli.

## Części

- Worker — `src/index.js`
- Testy — `test/strona.test.js`
- Dokumentacja projektu — `CLAUDE.md` (poza `## Wdrożenie` i `## Dostępy`)

Zmienia układ: nie

## Current State Analysis

Stan kodu i numery linii: `research.md`, „Detailed Findings”. Dodatkowo sprawdzone w kodzie: `fetch(request, env = {})` po zmianie nie używa `env`; `BRAK` zostaje, bo obsługuje końcowe 404 (`src/index.js:63`); `instancja` w `narzedzia/lokalnie.js` jest wołana przez `na_zywo.js` z trzecim argumentem `env`, który Worker po zmianie ignoruje. W repo nie ma `.claude/locked-tests`, a `test/` ma jeden plik, `strona.test.js`.

## Desired End State

`/` odpowiada 200 z wierszami `<data> · <rodzaj> · <minuty> min` bez nagłówka i bez ciasteczka, `/zdrowie` odpowiada `ok`, `/wejscie` i `/wejscie/<cokolwiek>` odpowiadają 404, a `src/index.js` nie zawiera słów `obejscie`, `flaga`, `wejscie`. `CLAUDE.md` nie mówi już, że pierwsza publikacja idzie za flagą. `node --test` przechodzi.

### Key Discoveries:

- `src/index.js:59` to jedyna bramka; po jej usunięciu `/` zwraca `html(strona(TRENINGI))` (`src/index.js:60-62`), a `/wejscie` wpada w końcowe 404 (`src/index.js:63`), więc C2 nie wymaga osobnego kodu odmowy.
- Obecny test strony (`test/strona.test.js:5-15`) wysyła nagłówek i `env`, więc nie dowodzi C1.

## Decyzje planu

| Decyzja | Wybór | Uzasadnienie |
|---|---|---|
| Czy `na_zywo.js` przestaje wysyłać `X-Obejscie` do lokalnej instancji, a `lokalnie.js` przekazywać `OBEJSCIE` (Open Question z research) | Nie; `narzedzia/lokalnie.js`, `narzedzia/na_zywo.js` i linia 22 `CLAUDE.md` zostają bez zmian (poprawka z `plan-review` F1) | C1 i C2 domyka sam Worker z testami (`node --test`); startery to wzór Factory, a Worker po zmianie ignoruje ich nagłówek i sekret, więc nie psują kryteriów, a linia 22 pozostaje prawdziwa. |
| Nagłówki `NA_ZYWO_OBEJSCIE_NAGLOWEK` i `NA_ZYWO_CIASTECZKO` w `na_zywo.js` | Zostają bez zmian | Ustawia je autopilot dla wersji pod adresem; Worker je ignoruje, a usunięcie łamałoby wzór startera. |
| Parametr `env` w `instancja` (`lokalnie.js`) i w `fetch` | `lokalnie.js` i `na_zywo.js` bez zmian (nadal podają `env` jako trzeci argument `instancja`); `fetch(request)` traci argument `env`, nadmiarowy argument z `lokalnie.js` Worker ignoruje | Podpis `instancja` jest wzorem startera używanym przez inne projekty; `fetch` nie ma już po co przyjmować `env`. |
| Test C2 | Osobne przypadki: `/wejscie` → 404, `/wejscie/<znak>` → 404 (także z nagłówkiem i ciasteczkiem), `/` z `X-Obejscie` i z ciasteczkiem `flaga` → to samo 200 | Kryterium C2 mówi o ścieżce, ciasteczku i nagłówku; zachowanie sprawdza się przez odpowiedź, bez czytania źródła. |
| `.github/workflows/wgranie.yml` (`--var OBEJSCIE`), `## Dostępy`, `## Wdrożenie`, `context/foundation/infrastructure.md:6`, `context/foundation/test-plan.md:15` | Bez zmian | Zakaz z `change.md` (workflow, sekcje CLAUDE.md); dokumenty fundamentu to decyzje sesji głównej, a nie część oczekiwanego efektu tej zmiany. |

## What We're NOT Doing

- Dopisywania treningów i sumy minut (US-02).
- Zmiany `## Wdrożenie`, `## Dostępy`, `.github/workflows/`, `narzedzia/wgraj.sh`, `wlacz.sh`, `ci-wlaczenie.sh`, adresu i sekretów.
- Zmian w starterach `narzedzia/lokalnie.js` i `narzedzia/na_zywo.js` (wzór Factory; ignorowane obejście nie psuje kryteriów).
- Nowego logowania ani innej ochrony.
- Zmian w `context/foundation/` (infrastruktura, plan testów, roadmapa).
- Publikacji: wdraża ją osobny przepływ po scaleniu, nie ta zmiana.

## Implementation Approach

Dwie fazy. Faza 1 usuwa kod flagi i zamyka C1 i C2 testami (Worker + test). Faza 2 poprawia `CLAUDE.md` tak, żeby mówił to samo co Worker; w niej pełne `node --test`.

## Phase 1: Worker bez flagi i testy C1, C2

**Criteria**: C1, C2

### Overview

Usunięcie kodu flagi z `src/index.js` i testy, które dowodzą publicznego `/` i 404 na `/wejscie`.

### Changes Required:

#### 1. Worker

**File**: `src/index.js`

**Intent**: Usunąć całą ochronę: stałą `WAZNOSC_S`, funkcje `podpis`, `wazny`, `ciasteczko`, odczyt `env.OBEJSCIE` i `robot`, obie gałęzie `/wejscie`, bramkę 404 przed `/`. Przepisać komentarz nagłówkowy tak, żeby opisywał tylko stronę i punkt zdrowia.

**Contract**: `fetch(request)` ma trzy gałęzie: `/zdrowie` → 200 `ok` (bez zmian), `/` → `html(strona(TRENINGI))`, reszta → `BRAK()` (404). `BRAK`, `TRENINGI`, `strona` i eksporty zostają. W pliku nie ma słów `obejscie`, `flaga`, `wejscie`.

#### 2. Testy

**File**: `test/strona.test.js`

**Intent**: Zmienić test strony tak, żeby wołał `worker.fetch` bez nagłówka `x-obejscie`, bez ciasteczka i bez `env` (C1), i dodać przypadki C2: `/wejscie`, `/wejscie/<znak>` i `/wejscie/<znak>` z nagłówkiem `X-Obejscie` oraz ciasteczkiem `flaga` odpowiadają 404, a `/` z nagłówkiem `X-Obejscie` i z ciasteczkiem `flaga` odpowiada tak samo jak bez nich (200 z listą). Test `/zdrowie` zostaje.

**Contract**: Nazwy przypadków: „strona pokazuje każdy trening bez nagłówka i bez ciasteczka”, „punkt zdrowia odpowiada ok”, „ścieżka wejscie odpowiada 404”, „nagłówek i ciasteczko nie zmieniają odpowiedzi strony”.

### Success Criteria:

#### Automated Verification:

- Przypadki tej fazy przechodzą (oczekiwane cztery przypadki z nazw wyżej, każdy widoczny w wyniku jako `ok`): `node --test --test-name-pattern='strona pokazuje|punkt zdrowia|wejscie|nie zmieniają odpowiedzi'`
- Kod flagi zniknął z Workera: `! grep -n -i -e obejscie -e flaga -e wejscie src/index.js`

#### Manual Verification:

- Brak.

---

## Phase 2: Dokumentacja zgodna z Workerem

**Criteria**: C1

### Overview

`CLAUDE.md` przestaje mówić, że pierwsza publikacja idzie za flagą; pełny zestaw testów potwierdza Workera. Startery `narzedzia/lokalnie.js` i `narzedzia/na_zywo.js` oraz linia 22 `CLAUDE.md` zostają bez zmian (poprawka z `plan-review` F1: Worker ignoruje ich sekret i nagłówek, a kryteria C1 i C2 domyka faza 1).

### Changes Required:

#### 1. Dokumentacja projektu

**File**: `CLAUDE.md`

**Intent**: Usunąć z linii 3 ostatnie zdanie o pierwszej publikacji za flagą. Nie ruszać linii 22, `## Wdrożenie` i `## Dostępy`.

**Contract**: Zmienia się tylko linia 3 (sekcja wstępna).

### Success Criteria:

#### Automated Verification:

- `CLAUDE.md` nie mówi o pierwszej publikacji za flagą: `! grep -n -e 'za flagą' CLAUDE.md`
- Pełny zestaw testów projektu przechodzi: `node --test`

#### Manual Verification:

- Brak.

---

## Plan Changes

> Append-only. One entry per departure from the plan, written in the same commit as the phase. See `references/progress-format.md`.

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles. See `references/progress-format.md`.

### Phase 1: Worker bez flagi i testy C1, C2

#### Automated

- [x] 1.1 Przypadki tej fazy przechodzą (cztery przypadki testów strony) — 20165bc
- [x] 1.2 Kod flagi zniknął z Workera — 20165bc

### Phase 2: Dokumentacja zgodna z Workerem

#### Automated

- [x] 2.3 CLAUDE.md nie mówi o fladze poza zakazanymi sekcjami — 4b0e305
- [x] 2.4 Pełny zestaw testów projektu przechodzi — 4b0e305
