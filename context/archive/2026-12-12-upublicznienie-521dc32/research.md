# Research: zdjęcie ochrony pierwszej publikacji

## Detailed Findings

### Worker (`src/index.js`)

- `/zdrowie` odpowiada `ok` przed jakąkolwiek kontrolą (`src/index.js:42-44`), więc C1 w tej części już działa.
- Cała ochrona to: stałe `WAZNOSC_S`, `BRAK` (`:18-19`), funkcje `podpis`, `wazny`, `ciasteczko` (`:21-37`), odczyt `env.OBEJSCIE` i `robot` (`:45-46`), ścieżki `/wejscie` i `/wejscie/` (`:47-58`) oraz bramka w `:59` zwracająca 404.
- Po usunięciu bramki `/` zwraca `html(strona(TRENINGI))` (`:60-62`); inne ścieżki zostają 404 (`:63`), więc `/wejscie` odpowiada 404 bez osobnego kodu (C2). `BRAK` jest nadal potrzebne do tego końcowego 404.
- Komentarz nagłówkowy `:2-4` opisuje ochronę i zapowiada jej usunięcie, więc trzeba go przepisać. `fetch(request, env = {})` po zmianie nie używa `env`.
- `src/odpowiedz.js` (`html`) i `strona()` (`:12-16`) nie wymagają zmian.

### Testy (`test/strona.test.js`)

- Test „strona pokazuje każdy trening” (`:5-15`) wysyła nagłówek `x-obejscie` i `env.OBEJSCIE`, więc po zmianie nadal przechodzi, ale nie dowodzi C1 („bez nagłówka i bez ciasteczka”). Trzeba go zmienić na zapytanie bez nagłówka i bez `env`.
- Test `/zdrowie` (`:17-21`) pokrywa część C1 o `/zdrowie`.
- Brakuje testu C2: `GET /wejscie` → 404. Warto też sprawdzić, że `/wejscie/<cokolwiek>` jest 404 i że `/` z nagłówkiem `X-Obejscie` nie zmienia odpowiedzi.
- Pliku `.claude/locked-tests` nie ruszam.

### Narzędzia

- `narzedzia/lokalnie.js:2,30` przekazuje `OBEJSCIE` do Workera przez `env`. Po zmianie Worker go ignoruje, więc to martwy parametr, ale niegroźny.
- `narzedzia/na_zywo.js:3-5,10-16` ustawia losowy `X-Obejscie` i opcjonalne nagłówki/ciasteczko z `NA_ZYWO_*`. Sprawdzenie nadal przejdzie, bo Worker nagłówki ignoruje. Zgodnie ze scenariuszem człowieka (bez nagłówka i ciasteczka) lepiej, żeby starter ich nie wysyłał lokalnie. To decyzja planu: ograniczenia zakazują tylko `wgraj.sh`, `wlacz.sh`, `ci-wlaczenie.sh` i workflowów, a `lokalnie.js` i `na_zywo.js` nie są wymienione.
- `.github/workflows/wgranie.yml:25-26` nadal przekazuje `--var OBEJSCIE:...` do wersji. Po zmianie Worker go nie czyta; ograniczenia zabraniają dotykania workflowów, a sekret zostaje w Actions.

### Dokumentacja (`CLAUDE.md`)

- Linia 3, ostatnie zdanie: „Aplikacja nie była jeszcze opublikowana: pierwsza publikacja idzie za flagą (pole „ochrona”)” jest nieaktualne i trzeba je usunąć lub zastąpić (oczekiwany efekt, drugi punkt).
- Linia 22 mówi, że startery uruchamiają instancję z losowym sekretem `OBEJSCIE` w `X-Obejscie`. Jest prawdziwa, dopóki `na_zywo.js` i `lokalnie.js` się nie zmienią; po ich zmianie trzeba ją zaktualizować.
- `## Dostępy` (linia 28, ścieżka `obejscie`) i `## Wdrożenie` (linia 44, `obejście ochrony`) są objęte zakazem zmian. Pole `ochrona` już zdjęto (commit 2d6a765).

## Code References

- `src/index.js:2-4` — komentarz o fladze i jej usunięciu
- `src/index.js:18-37` — stałe i funkcje ochrony (`WAZNOSC_S`, `podpis`, `wazny`, `ciasteczko`); `BRAK` zostaje
- `src/index.js:45-58` — `robot`, `/wejscie`, `/wejscie/`, ciasteczko `flaga`
- `src/index.js:59` — bramka 404
- `src/index.js:60-63` — `/` i końcowe 404
- `test/strona.test.js:5-15` — test strony z nagłówkiem obejścia
- `narzedzia/na_zywo.js:10-17` — nagłówki obejścia w starterze
- `narzedzia/lokalnie.js:30` — `OBEJSCIE` w env instancji
- `CLAUDE.md:3,22` — zdania o ochronie do poprawy

## Architecture Insights

- Jeden Worker bez frameworka. Po zmianie `fetch` ma trzy gałęzie: `/zdrowie`, `/`, reszta 404. Testy wołają `worker.fetch(new Request(...))` bezpośrednio, więc C1 i C2 sprawdza się czysto w `node --test`.
- Decyzja z góry: kod flagi usuwamy w całości, bez wyłączonej wersji. Z wyjątkiem `BRAK`, który obsługuje zwykłe 404.
- Zmiana nie dotyka `## Wdrożenie`, `## Dostępy`, workflowów ani skryptów `wgraj.sh`/`wlacz.sh`/`ci-wlaczenie.sh`. Zostawiony `OBEJSCIE` w workflow i w `CLAUDE.md` jest więc zamierzony.
- Zakazu nie obejmują `na_zywo.js` i `lokalnie.js`: ich porządkowanie jest opcjonalne (spójność ze scenariuszem „bez nagłówka”), a nie wymagane przez C1/C2.

## Wcześniejsze zmiany tego problemu

- `lista-treningow` — dodała stronę i ochronę flagą (S-01); ta zmiana ją domyka (S-02). Nie jest to próba naprawy tego samego problemu, więc rule 9 nie wymaga uzasadnienia.

## Open Questions

- Czy `na_zywo.js` ma przestać wysyłać `X-Obejscie` z lokalną instancją (a `lokalnie.js` przestać przekazywać `OBEJSCIE`)? Rekomendacja: tak, minimalnie, żeby sprawdzenie na żywo dowodziło scenariusza „bez nagłówka”, ale wtedy trzeba też poprawić linię 22 `CLAUDE.md`. Nagłówki `NA_ZYWO_*` od autopilota mogą zostać, bo ich ustawia autopilot.
