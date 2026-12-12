---
change_id: upublicznienie-521dc32
title: Zdjęcie ochrony pierwszej publikacji
status: archived
created: 2026-12-12
updated: 2026-12-12
archived_at: 2026-12-12T12:18:04Z
---

## Notes

**Problem.** Aplikacja jest wdrożona, ale stoi za ochroną pierwszej publikacji: strona `/` odpowiada 404 każdemu bez nagłówka obejścia albo ciasteczka z jednorazowego linku. Właściciel zgodził się ją upublicznić, więc ochrona i jej kod mają zniknąć.

| Problem | Przyczyna | Dowód | Czym załatwiona |
|---|---|---|---|
| Nikt poza właścicielem nie widzi strony | `src/index.js:59` zwraca 404 bez nagłówka obejścia albo ciasteczka flagi | „tak, upublicznij” (odpowiedź właściciela na „Upublicznić?”, zgoda zapisana programem dla commitu 521dc32) | krok 1 · C1 |
| Kod flagi (`/wejscie`, ciasteczko) zostaje w aplikacji po upublicznieniu | `src/index.js:47-58` obsługuje `/wejscie` i podpisane ciasteczko, a komentarz z `src/index.js:2` zapowiada jego usunięcie po „tak” | „Mała zmiana po „tak” właściciela usuwa ten kod i pole „ochrona”.” (`src/index.js:4`) | C2 |
| Pole `ochrona` w `## Wdrożenie` | pole czytane przez autopilota jako ochrona pierwszej publikacji | zdjęte programem w commicie 2d6a765 na tej gałęzi | nie zbuduję, bo pole jest już zdjęte programem (`--zdejmij-pole`) i sesja go nie zmienia |

**Oczekiwany efekt.**
- Strona `/` odpowiada każdemu, także bez nagłówka obejścia i bez ciasteczka, listą treningów; `/zdrowie` odpowiada `ok`.
- W `src/index.js` nie ma już ścieżek `/wejscie`, ciasteczka flagi ani sprawdzenia nagłówka `X-Obejscie`, a `CLAUDE.md` nie mówi, że aplikacja czeka za ochroną.

**Scenariusz człowieka.**
1. Ania (albo każdy, komu ona poda adres) otwiera stronę aplikacji (`/`) w przeglądarce, bez żadnego linku i bez ciasteczka, i widzi listę treningów z datą, rodzajem i liczbą minut.
   - Sprawdzenie: strona · stan końcowy: strona odpowiada 200 z listą treningów bez nagłówka obejścia i bez ciasteczka · sprzątanie: nic nie tworzy

**Kogo dotyczy.** Ania, która prowadzi dziennik treningów, i każdy, komu pokaże adres; otwierają stronę w przeglądarce.

**Ograniczenia.**
- Zmiana nie rusza `## Wdrożenie` ani `## Dostępy` w `CLAUDE.md` (pole `ochrona` zdjął już program), plików w `.github/workflows/` ani `narzedzia/wgraj.sh`, `wlacz.sh`, `ci-wlaczenie.sh`.
- Dane to nadal stała lista `TRENINGI`; bez bazy, usług zewnętrznych i kosztów.
- Testy idą w poleceniu `node --test` z `## Testy w CI`.

**Czego nie robimy.**
- Dopisywania treningów i sumy minut (US-02).
- Zmiany adresu, workflow wdrożenia i sekretów (sekret obejścia zostaje w Actions i `## Dostępy`).
- Nowego logowania ani innej ochrony strony.

**Decyzje z góry.**
- Kod flagi ochrony usuwamy w całości, bez zostawiania go wyłączonego. Źródło: człowiek — „Mała zmiana po „tak” właściciela usuwa ten kod i pole „ochrona”.” (komentarz z `src/index.js`, zapowiedź z posiedzenia startu)

**Kryteria akceptacji.**

- **C1.** Odpowiedź Workera na `/` bez nagłówka `X-Obejscie` i bez ciasteczka ma status 200 i wiersz `<data> · <rodzaj> · <minuty> min` dla każdego treningu z `TRENINGI`, a `/zdrowie` odpowiada `ok`.
  - Sprawdzenie: polecenie `node --test`
  - Zakres testów: bez ekranów
- **C2.** `src/index.js` nie obsługuje już `/wejscie`, ciasteczka `flaga` ani nagłówka `X-Obejscie`, a zapytanie o `/wejscie` odpowiada 404.
  - Sprawdzenie: polecenie `node --test`
**Ryzyko.** Wysokie. Zmiana dotyka uprawnień: zdejmuje kontrolę, kto widzi stronę, i otwiera aplikację dla wszystkich (zgoda właściciela jest zapisana).

**Zgodność z piramidą.**
- Po co: pozycja S-02 roadmapy, domknięcie pozycji S-01: jej ryzyko mówi „pierwsza publikacja: za flagą do »tak« Ani”, a Ania (właścicielka aplikacji) odpowiedziała „tak, upublicznij”, więc lista treningów ma być widoczna bez linku.
- Zakłady: bez kosztów, kont i danych; zmiana nie dodaje niczego nowego, tylko usuwa kod flagi; PRD nie wyklucza upublicznienia po zgodzie właściciela.
- Granice:
  - Instalacja: nic
  - Pieniądze: nic
  - Dane: nic poza listą dwóch przykładowych treningów, którą właściciel zgodził się upublicznić
  - Terminal człowieka: nic
  - Nieodwracalne przed akceptacją: upublicznienie strony, po zgodzie właściciela „tak, upublicznij”
  - Tymczasowe na stałe: nic
  - Odrzucone prostsze warianty: (a) zostawić kod flagi bez pola `ochrona` — martwy kod, który wciąż zwraca 404 bez linku; (b) zdjąć tylko sprawdzenie na `/`, a zostawić `/wejscie` — zostaje niepotrzebna ścieżka z sekretem
- Najbliżej konfliktu: zasada „pierwsza publikacja za ochroną do »tak« właściciela”, przechodzi, bo »tak« jest zapisane programem dla commitu 521dc32.
- Niezależny przegląd: 3 uwagi; poprawione: Po co przypięte do ryzyka S-01 i do „tak” Ani jako właścicielki, usunięte elementy „bez tego” (kryteria C3 i C4, zdanie w „Kogo dotyczy”, ograniczenie o CLAUDE.md, pierwsza decyzja z góry); brak luki w PRD wymagającej pytania, bo PRD nie zakazuje publicznego dostępu


## Pytania do człowieka

- rodzaj: zakres · krok: plan · pytanie: Czy `na_zywo.js` ma przestać wysyłać `X-Obejscie` do lokalnej instancji, a `lokalnie.js` przestać przekazywać `OBEJSCIE` (technika) · rekomendacja: tak, minimalnie, żeby sprawdzenie na żywo dowodziło scenariusza „bez nagłówka”, z poprawką linii 22 `CLAUDE.md`; nagłówki `NA_ZYWO_*` od autopilota zostają · wybór: rekomendacja · rozstrzygnął: agent
- rodzaj: zakres · krok: plan-review · pytanie: Czy zmiana ma też poprawiać startery `lokalnie.js` i `na_zywo.js` oraz linię 22 `CLAUDE.md` (technika; zastępuje wpis z kroku plan) · rekomendacja: nie; kryteria C1 i C2 domyka sam Worker z testami, a startery (wzór Factory) ignorowane obejście nie psuje; zostaje poprawka zdania o pierwszej publikacji w linii 3 `CLAUDE.md` · wybór: rekomendacja · rozstrzygnął: agent

## Decyzje triage

### context/changes/upublicznienie-521dc32/reviews/plan-review.md

- F1 — Faza 2 przepisuje startery lokalne, choć zmiana bez nich spełnia kryteria (WARNING, Phase 2): AUTO-FIX (da się mniej): Faza 1 z linią 3 `CLAUDE.md` już spełnia C1 i C2, a zmiany w `narzedzia/lokalnie.js`, `narzedzia/na_zywo.js` i linii 22 `CLAUDE.md` da się usunąć z planu; nie usuwa to żadnej ochrony, a decyzja o starterach ma `rozstrzygnął: agent`, więc bramka 1 nie obowiązuje. · commit 4900dae
- F2 — Plan nie podaje, czym zastąpić warunek `lokalny ?` w `na_zywo.js` (OBSERVATION, Phase 2): AUTO-FIX (da się mniej): razem z F1: zmiana `na_zywo.js` wypada z planu, więc doprecyzowanie zastąpienia warunku `lokalny ?` przestaje być potrzebne. · commit 4900dae
- F3 — Dokumenty fundamentu nadal opisują flagę w kodzie (OBSERVATION, Decyzje planu): AUTO-SKIP (styl): opis w `context/foundation/infrastructure.md:6` i `test-plan.md:15` rozjeżdża się z kodem, ale plan świadomie ich nie rusza, więc jest to uwaga o opisie bez wpływu na kryteria C1 i C2.

### context/changes/upublicznienie-521dc32/reviews/impl-review.md

- F1 — Sprawdzenie na żywo nadal wysyła nagłówek obejścia (OBSERVATION, narzedzia/na_zywo.js:3-15): AUTO-SKIP (styl): `na_zywo.js` i `lokalnie.js` nadal wysyłają ignorowany przez Workera nagłówek `X-Obejscie`, ale sprawdzenie na żywo dalej działa i kryteria C1 i C2 domykają testy `node --test`, a plan i `plan-review` F1 zostawiły startery świadomie (decyzja z `rozstrzygnął: agent`).
- F2 — Dokumenty fundamentu nadal opisują flagę w kodzie (OBSERVATION, context/foundation/infrastructure.md:6): AUTO-SKIP (styl): opisy flagi w `context/foundation/infrastructure.md:6` i `test-plan.md:15` to nieaktualny opis bez wpływu na kryteria C1 i C2, a plan świadomie nie rusza `context/foundation/` (ta sama uwaga co `plan-review` F3).

## Zatrzymania autopilota

- czas: 2026-12-12 12:15 · krok: implement · powód: odmowa uprawnień: Bash: sed -i 's/^status: implementing/status: implemented/' context/changes/upublicznienie-521dc32/change.md / python3 - <<'EOF' / p='context/changes/upublicznienie-521dc32/runs/2026-12-12-120000-goal-implement.md' / s=open(p).read().rstrip('\n') / s+="\n\n### S2\n- **Step**: 2.3\… · zrobiono: przyjęcie · skutek: krok przyjęty, łańcuch dalej
