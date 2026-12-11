# Návod: jak upravit web mandulova.cz

Všechno jde udělat přímo na **github.com** v prohlížeči – není potřeba nic instalovat.
Repozitář: https://github.com/mandulaj/Project-Zimmerman

Po každém uložení („Commit changes“) GitHub web sám **zkontroluje a sestaví**. Trvá to asi
2 minuty. Když je všechno v pořádku, nová verze se objeví na mandulova.cz. Když je někde chyba
(překlep v údajích nahoře, chybějící fotka…), **web zůstane beze změny** – nic se nerozbije – a
GitHub pošle e-mail s červeným ✗. Stav je vidět na záložce **Actions**.

---

## 1. Nový článek

1. Otevři složku `src/content/articles`.
2. Otevři soubor `_sablona.md`, klikni na ikonu **Copy raw file** (dvě stránky) – zkopíruje se celý text.
3. Vrať se do složky `src/content/articles` → **Add file → Create new file**.
4. Název souboru = adresa článku: malá písmena, bez háčků a mezer, slova spojená pomlčkou, na konci
   `.md`. Např. `pik-pobedy-2024.md` → článek bude na `mandulova.cz/clanky/pik-pobedy-2024`.
5. Vlož zkopírovanou šablonu a přepiš ji:
   - `title:` název článku (v uvozovkách),
   - `date:` datum vydání ve tvaru `2024-06-15` (nebo jen `year: 2024`),
   - `cover:` úvodní fotka (viz bod 2), řádky s `#` jsou jen poznámky – můžeš je smazat,
   - rozhovor označ řádkem `tags: [rozhovor]` (bez něj je to článek),
   - pod druhou čárou `---` je text článku. Odstavce odděluj prázdným řádkem.
6. Dole **Commit changes…** → nech „Commit directly to the main branch“ → **Commit changes**.

Perex (úryvek v seznamu článků) se vytvoří sám ze začátku textu. Barva karty se přidělí sama.

## 2. Fotky do článku

1. Ve složce `src/assets/articles` → **Add file → Upload files**.
2. Do horního políčka s cestou dopiš název nové složky – stejný jako soubor článku, např.
   `pik-pobedy-2024` – a přetáhni fotky. **Commit changes.**
   - Fotky klidně v plném rozlišení z foťáku/mobilu, web je sám zmenší, odstraní z nich GPS a jiná
     data a přidá copyright.
   - Formát **JPG nebo PNG** (fotky z iPhonu ve formátu HEIC nejdřív převeď na JPG).
   - Názvy souborů bez mezer a háčků, např. `foto-1.jpg`.
3. V článku pak:
   - úvodní fotka: `cover: ../../assets/articles/pik-pobedy-2024/foto-1.jpg`
   - fotka v textu (na samostatném řádku):
     `![Popisek pod fotkou](../../assets/articles/pik-pobedy-2024/foto-2.jpg)`
   - popisek je nepovinný: `![](../../assets/articles/pik-pobedy-2024/foto-3.jpg)`

Fotky z článků se samy objeví i v **Galerii** (jako album článku).

## 3. Úprava existujícího článku

Otevři soubor v `src/content/articles`, klikni na tužku (**Edit**), uprav, **Commit changes**.
Anglický překlad se při změně automaticky neupraví – dej vědět Kubovi.

## 4. Fotka do galerie (mimo články)

1. Nahraj ji do `src/assets/gallery` (**Add file → Upload files**).
2. Uprav `src/data/gallery.json` a přidej položku (pozor na čárky mezi položkami):
   ```json
   { "file": "2024_Pamir.jpg", "title": "Pamír", "title_en": "Pamirs", "year": 2024 },
   ```

## 5. Chystaná akce (přednáška, křest…)

Uprav `src/data/events.ts` – v souboru je ukázka. Akce se ukáže na `mandulova.cz/akce` a na hlavní
stránce; po datu konání sama zmizí.

## 6. Video nebo rozhovor z rádia

Udělej nový článek (bod 1) a do údajů nahoře přidej:
- video z YouTube: `youtube: W7XYwPlA0SE` (to, co je v odkazu za `watch?v=`), `tags: [rozhovor, video]`,
- záznam (soubor .mp3/.m4a nahraj do složky `public/audio`): `audio: /audio/nazev-souboru.m4a`, `tags: [rozhovor, audio]`,
- délku v minutách: `duration: 25`.

Video se z YouTube načte až po kliknutí. Jako úvodní fotku (`cover:`) můžeš dát náhled videa.

---

### Když se něco nepovede

- Záložka **Actions** → červený ✗ → rozklikni → krok **Check** nebo **Build** napíše, kde je chyba
  (např. `title: Required` = chybí název, `Could not find requested image` = špatná cesta k fotce).
- Oprav soubor a ulož znovu. Do té doby běží na webu poslední funkční verze.
- Chceš si to nejdřív vyzkoušet bez zveřejnění? Při ukládání zvol **Create a new branch … and start
  a pull request**. GitHub web zkusí sestavit (zelená ✓ = v pořádku) a teprve tlačítkem
  **Merge pull request** se změna zveřejní.
- Článek, který ještě nemá být vidět: přidej do údajů nahoře `draft: true`.
