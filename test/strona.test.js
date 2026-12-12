import { test } from "node:test";
import assert from "node:assert/strict";
import worker, { TRENINGI } from "../src/index.js";

test("strona pokazuje każdy trening bez nagłówka i bez ciasteczka", async () => {
  const odpowiedz = await worker.fetch(new Request("https://przyklad.invalid/"));
  assert.equal(odpowiedz.status, 200);
  const tekst = await odpowiedz.text();
  assert.ok(TRENINGI.length > 0);
  for (const t of TRENINGI) {
    assert.ok(tekst.includes(`${t.data} · ${t.rodzaj} · ${t.minuty} min`), `brak wiersza treningu ${t.data}`);
  }
});

test("punkt zdrowia odpowiada ok", async () => {
  const odpowiedz = await worker.fetch(new Request("https://przyklad.invalid/zdrowie"));
  assert.equal(odpowiedz.status, 200);
  assert.equal(await odpowiedz.text(), "ok");
});

test("ścieżka wejscie odpowiada 404", async () => {
  const naglowki = { "x-obejscie": "dowolny", cookie: "flaga=dowolny" };
  const zapytania = [
    new Request("https://przyklad.invalid/wejscie"),
    new Request("https://przyklad.invalid/wejscie/abc"),
    new Request("https://przyklad.invalid/wejscie/abc", { headers: naglowki }),
  ];
  for (const zapytanie of zapytania) {
    const odpowiedz = await worker.fetch(zapytanie);
    assert.equal(odpowiedz.status, 404, zapytanie.url);
  }
});

test("nagłówek i ciasteczko nie zmieniają odpowiedzi strony", async () => {
  const bez = await worker.fetch(new Request("https://przyklad.invalid/"));
  const z = await worker.fetch(new Request("https://przyklad.invalid/", {
    headers: { "x-obejscie": "dowolny", cookie: "flaga=dowolny" },
  }));
  assert.equal(z.status, 200);
  assert.equal(await z.text(), await bez.text());
});
