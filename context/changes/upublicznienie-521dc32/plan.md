# Zdjęcie ochrony pierwszej publikacji Implementation Plan

## Overview

Usuwamy z Workera cały kod flagi pierwszej publikacji (`/wejscie`, ciasteczko `flaga`, nagłówek `X-Obejscie`, bramkę 404 na `/`), żeby `/` odpowiadał każdemu listą treningów, i porządkujemy to, co o fladze mówią testy, startery lokalne i `CLAUDE.md`. Problem i kryteria C1, C2 są w `change.md`; ustalenia kodu w `research.md`.

**Co usuwa albo zastępuje.** Kod flagi ochrony w `src/index.js` (`WAZNOSC_S`, `podpis`, `wazny`, `ciasteczko`, obsługa `/wejscie`, `/wejscie/<znak>`, odczyt `env.OBEJSCIE`, bramka 404 na `/`) razem z jego komentarzem nagłówkowym; w starterach lokalnych przekazywanie sekretu `OBEJSCIE` i nagłówka `X-Obejscie`; w `CLAUDE.md` zdanie o pierwszej publikacji za flagą i opis sekretu w instancji lokalnej. Zastępuje je zwykła ścieżka `/` bez kontroli.

## Części

- Worker — `src/index.js`
- Testy — `test/strona.test.js`
- Startery lokalne i sprawdzenie na żywo — `narzedzia/lokalnie.js`, `narzedzia/na_zywo.js`
- Dokumentacja projektu — `CLAUDE.md` (poza `## Wdrożenie` i `## Dostępy`)

Zmienia układ: nie

## Current State Analysis

Stan kodu i numery linii: `research.md`, „Detailed Findings”. Dodatkowo sprawdzone w kodzie: `fetch(request, env = {})` po zmianie nie używa `env`; `BRAK` zostaje, bo obsługuje końcowe 404 (`src/index.js:63`); `instancja` w `narzedzia/lokalnie.js` jest wołana przez `na_zywo.js` z trzecim argumentem `env`, który Worker po zmianie ignoruje. W repo nie ma `.claude/locked-tests`, a `test/` ma jeden plik, `strona.test.js`.

## Desired End State

`/` odpowiada 200 z wierszami `<data> · <rodzaj> · <minuty> min` bez nagłówka i bez ciasteczka, `/zdrowie` odpowiada `ok`, `/wejscie` i `/wejscie/<cokolwiek>` odpowiadają 404, a `src/index.js` nie zawiera słów `obejscie`, `flaga`, `wejscie`. Startery lokalne nie wysyłają ani nie ustawiają obejścia. `node --test` przechodzi.

### Key Discoveries:

- `src/index.js:59` to jedyna bramka; po jej usunięciu `/` zwraca `html(strona(TRENINGI))` (`src/index.js:60-62`), a `/wejscie` wpada w końcowe 404 (`src/index.js:63`), więc C2 nie wymaga osobnego kodu odmowy.
- Obecny test strony (`test/strona.test.js:5-15`) wysyła nagłówek i `env`, więc nie dowodzi C1.

## Decyzje planu

| Decyzja | Wybór | Uzasadnienie |
|---|---|---|
| Czy `na_zywo.js` przestaje wysyłać `X-Obejscie` do lokalnej instancji, a `lokalnie.js` przekazywać `OBEJSCIE` (Open Question z research) | Tak, oba pliki; `CLAUDE.md` linia 22 dostaje nowy opis | Scenariusz człowieka to wejście „bez nagłówka i bez ciasteczka”, więc sprawdzenie na żywo ma to dowodzić; zakazy zmiany z `change.md` nie obejmują tych plików. |
| Nagłówki `NA_ZYWO_OBEJSCIE_NAGLOWEK` i `NA_ZYWO_CIASTECZKO` w `na_zywo.js` | Zostają bez zmian | Ustawia je autopilot dla wersji pod adresem; Worker je ignoruje, a usunięcie łamałoby wzór startera. |
| Parametr `env` w `instancja` (`lokalnie.js`) i w `fetch` | `instancja` zachowuje `env = {}`, `na_zywo.js` i `lokalnie.js` nie podają sekretu; `fetch(request)` traci argument `env` | Podpis `instancja` jest wzorem startera używanym przez inne projekty; `fetch` nie ma już po co przyjmować `env`. |
| Test C2 | Osobne przypadki: `/wejscie` → 404, `/wejscie/<znak>` → 404 (także z nagłówkiem i ciasteczkiem), `/` z `X-Obejscie` i z ciasteczkiem `flaga` → to samo 200 | Kryterium C2 mówi o ścieżce, ciasteczku i nagłówku; zachowanie sprawdza się przez odpowiedź, bez czytania źródła. |
| `.github/workflows/wgranie.yml` (`--var OBEJSCIE`), `## Dostępy`, `## Wdrożenie`, `context/foundation/infrastructure.md:6`, `context/foundation/test-plan.md:15` | Bez zmian | Zakaz z `change.md` (workflow, sekcje CLAUDE.md); dokumenty fundamentu to decyzje sesji głównej, a nie część oczekiwanego efektu tej zmiany. |

## What We're NOT Doing

- Dopisywania treningów i sumy minut (US-02).
- Zmiany `## Wdrożenie`, `## Dostępy`, `.github/workflows/`, `narzedzia/wgraj.sh`, `wlacz.sh`, `ci-wlaczenie.sh`, adresu i sekretów.
- Nowego logowania ani innej ochrony.
- Zmian w `context/foundation/` (infrastruktura, plan testów, roadmapa).
- Publikacji: wdraża ją osobny przepływ po scaleniu, nie ta zmiana.

## Implementation Approach

Dwie fazy. Faza 1 usuwa kod flagi i zamyka C1 i C2 testami (Worker + test). Faza 2 sprząta startery i dokumentację tak, żeby sprawdzenie na żywo i `CLAUDE.md` mówiły to samo co Worker; w niej pełne `node --test`.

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

## Phase 2: Startery i dokumentacja zgodne z Workerem

**Criteria**: C1

### Overview

Sprawdzenie na żywo i instancja lokalna nie podają obejścia, więc dowodzą scenariusza „bez nagłówka i bez ciasteczka”; `CLAUDE.md` przestaje mówić o fladze.

### Changes Required:

#### 1. Instancja lokalna

**File**: `narzedzia/lokalnie.js`

**Intent**: Przestać przekazywać `OBEJSCIE` do Workera przy uruchomieniu wprost i usunąć z komentarza nagłówkowego wzmiankę o sekrecie.

**Contract**: `instancja(port, host, env = {})` zachowuje podpis; uruchomienie wprost woła ją bez sekretu.

#### 2. Sprawdzenie na żywo

**File**: `narzedzia/na_zywo.js`

**Intent**: Nie generować losowego sekretu, nie przekazywać go do `instancja` i nie ustawiać `X-Obejscie` dla instancji lokalnej; zaktualizować komentarz nagłówkowy. Opcjonalne nagłówki i ciasteczko z `NA_ZYWO_*` zostają.

**Contract**: Z `PORT` starter uruchamia instancję bez sekretu i woła `/` bez nagłówków obejścia; wynik i plik wyniku bez zmian (`przeszło`, gdy 200 i wiersze treningów).

#### 3. Dokumentacja projektu

**File**: `CLAUDE.md`

**Intent**: Usunąć z linii 3 ostatnie zdanie o pierwszej publikacji za flagą i z linii 22 wzmiankę o losowym sekrecie `OBEJSCIE` i nagłówku `X-Obejscie` (startery uruchamiają tę samą instancję bez obejścia). Nie ruszać `## Wdrożenie` i `## Dostępy`.

**Contract**: Zmieniają się tylko linie 3 i 22 (sekcje wstępna i `## Uruchomienie lokalne`).

### Success Criteria:

#### Automated Verification:

- Sprawdzenie na żywo bez obejścia przechodzi na lokalnej instancji: `PORT=8791 NA_ZYWO_ADRES=http://127.0.0.1:8791 NA_ZYWO_WYNIK=/tmp/wynik-na-zywo-upublicznienie.json node narzedzia/na_zywo.js && grep -q '"wynik":"przeszło"' /tmp/wynik-na-zywo-upublicznienie.json`
- Startery nie mają już obejścia lokalnego: `! grep -n -e 'OBEJSCIE:' -e 'X-Obejscie' -e randomUUID narzedzia/na_zywo.js narzedzia/lokalnie.js`
- `CLAUDE.md` nie mówi o fladze w częściach poza zakazanymi: `! grep -n -e 'za flagą' -e 'losowym sekretem' CLAUDE.md`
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

- [ ] 1.1 Przypadki tej fazy przechodzą (cztery przypadki testów strony)
- [ ] 1.2 Kod flagi zniknął z Workera

### Phase 2: Startery i dokumentacja zgodne z Workerem

#### Automated

- [ ] 2.1 Sprawdzenie na żywo bez obejścia przechodzi na lokalnej instancji
- [ ] 2.2 Startery nie mają już obejścia lokalnego
- [ ] 2.3 CLAUDE.md nie mówi o fladze poza zakazanymi sekcjami
- [ ] 2.4 Pełny zestaw testów projektu przechodzi
