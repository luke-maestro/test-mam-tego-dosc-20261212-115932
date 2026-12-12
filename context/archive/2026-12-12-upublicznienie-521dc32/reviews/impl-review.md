<!-- IMPL-REVIEW-REPORT -->
# Implementation Review: Zdjęcie ochrony pierwszej publikacji

- **Plan**: context/changes/upublicznienie-521dc32/plan.md
- **Scope**: Phase 1–2 of 2
- **Date**: 2026-12-12
- **Verdict**: APPROVED
- **Findings**: 0 critical, 0 warnings, 2 observations

## Weryfikacja

- Faza 1, przypadki testów strony: `node --test --test-name-pattern='strona pokazuje|punkt zdrowia|wejscie|nie zmieniają odpowiedzi'` → bez przebiegu: bramka przed scaleniem (krok autopilota, żadnego `OK:` dla tej części; pełne `node --test` jest przyjęte z O5 niżej i obejmuje te przypadki).
- Faza 1, `! grep -n -i -e obejscie -e flaga -e wejscie src/index.js` → przechodzi (exit 0).
- Faza 2, `! grep -n -e 'za flagą' CLAUDE.md` → przechodzi (exit 0).
- Faza 2, `node --test` → przyjęte z O5 (`runs/2026-12-12-120000-goal-implement.md`), commit 4b0e305.
- C1 (`node --test`) → spełnione: `fetch` zwraca 200 i wiersz dla każdego `TRENINGI`, `/zdrowie` → `ok` (przyjęte z O5).
- C2 (`node --test`) → spełnione: `/wejscie` i `/wejscie/<znak>` (także z nagłówkiem i ciasteczkiem) wpadają w końcowe `BRAK()` → 404; w `src/index.js` nie ma `obejscie`, `flaga`, `wejscie`.
- Punkt 1 przeglądu (sekrety w CI): gałąź nie dodaje ani nie zmienia plików w `.github/workflows/` ani w `context/changes/upublicznienie-521dc32/chronione/.github/workflows/`; brak uwagi.
- Punkt 2 przeglądu (migracje bazy): gałąź nie dodaje migracji (brak bazy i katalogu migracji); brak uwagi.

## Findings

### F1 — Sprawdzenie na żywo nadal wysyła nagłówek obejścia

- **Severity**: 👁 OBSERVATION
- **Location**: narzedzia/na_zywo.js:3-15
- **Detail**: Starter `na_zywo.js` (i `lokalnie.js:2,30`) nadal przekazuje `OBEJSCIE` i wysyła `X-Obejscie`, a Worker je ignoruje. Sprawdzenie na żywo z `PORT` odpytuje więc `/` z nagłówkiem i nie dowodzi kroku „bez nagłówka i bez ciasteczka”; ten krok dowodzą testy `node --test` (C1). Plan i `plan-review` F1 przyjęły to świadomie.
- **Fix**: Zostawić jak w planie (startery to wzór Factory); ewentualnie poprawić w osobnej zmianie.
- **Decision**: AUTO-SKIP (styl): `na_zywo.js` i `lokalnie.js` nadal wysyłają ignorowany przez Workera nagłówek `X-Obejscie`, ale sprawdzenie na żywo dalej działa i kryteria C1 i C2 domykają testy `node --test`, a plan i `plan-review` F1 zostawiły startery świadomie (decyzja z `rozstrzygnął: agent`).

### F2 — Dokumenty fundamentu nadal opisują flagę w kodzie

- **Severity**: 👁 OBSERVATION
- **Location**: context/foundation/infrastructure.md:6
- **Detail**: „Ochrona pierwszej publikacji: flaga w kodzie…” oraz `context/foundation/test-plan.md:15` („Treść za flagą widoczna bez ciasteczka”) opisują usuniętą flagę. Plan świadomie ich nie rusza („What We're NOT Doing”); ta sama uwaga była w `plan-review` F3 (AUTO-SKIP).
- **Fix**: Zaktualizować oba opisy w decyzji sesji głównej.
- **Decision**: AUTO-SKIP (styl): opisy flagi w `context/foundation/infrastructure.md:6` i `test-plan.md:15` to nieaktualny opis bez wpływu na kryteria C1 i C2, a plan świadomie nie rusza `context/foundation/` (ta sama uwaga co `plan-review` F3).
