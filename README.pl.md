# <img src="docs/brand/neuroscience-design-logo.svg" width="510" alt="Neuroscience Design">

Skill dla agentów kodujących, który sprawdza, co użytkownik widzi po kliknięciu: informację zwrotną, oczekiwanie, drugie kliknięcie, odrzucony zapis, utraconą odpowiedź, wyjście z błędu i dostępność. Dla Claude Code, Codexa, Grok Build i innych agentów, które czytają skille.

<img src="docs/demo/hero.gif" width="830" alt="W dwóch wersjach tego samego formularza kliknięto Save dwa razy, zanim przyszła odpowiedź. Obie pokazują Saved, ale symulowany serwer wadliwej wersji zapisał 2 rekordy, a poprawionej 1. Polecenie npm run demo oblewa stronę, która wysłała 2 zapisy.">

Zrzuty ekranu pierwszej karty galerii, krok po kroku. Między dwoma kliknięciami zegar strony stoi. W ciemnym polu są cztery wiersze, które `npm run demo` wypisało podczas tworzenia obrazu.

**[Wypróbuj w przeglądarce](https://pawelmamcarz.github.io/neuroscience-design/)** · [Instalacja](#instalacja) · [English](README.md)

Galeria ma siedem par stron: wada obok poprawionej wersji. Serwer jest w niej symulowany wewnątrz strony: to, co tam wpisujesz i klikasz, zostaje w Twojej przeglądarce. Jeśli ten adres nie odpowiada, zbuduj tę samą stronę z klonu repozytorium: po poleceniach przygotowujących, które znajdziesz niżej, uruchom `npm run gallery:build`, a potem `node gallery/serve.mjs`. Galeria, skill i materiały źródłowe są po angielsku. Agent odpowiada w języku użytkownika.

**Claude Code**, w sesji:

```text
/plugin marketplace add pawelmamcarz/neuroscience-design#v3.1.0
/plugin install neuroscience-design@neuroscience-design
```

**Codex**, w terminalu:

```sh
codex plugin marketplace add pawelmamcarz/neuroscience-design --ref v3.1.0
codex plugin add neuroscience-design@neuroscience-design
```

**Sam skill** przez `npx skills`, tutaj dla Codexa:

```sh
npx skills add pawelmamcarz/neuroscience-design@v3.1.0 --skill neuroscience-design --agent codex
```

To ostatnie polecenie zadaje pytania, więc uruchom je w terminalu. Na komputerze, na którym `skills` nie było jeszcze uruchamiane, npm najpierw pyta, czy może je pobrać. Potem narzędzie pyta, gdzie zainstalować skill, a domyślną odpowiedzią jest bieżący projekt. Następnie sprawdza skill w swoim rejestrze skills.sh, a ten nadal pokazuje jeden negatywny wynik skanera z 17 grudnia 2026 r. W wersji 1.12.2 narzędzie wypisuje ten wynik i pyta „Security findings flagged above. Proceed with installation anyway?”, a domyślna odpowiedź to „No”. Tak było w dwóch uruchomieniach 25 grudnia 2026 r., z tagiem `v3.0.0` w poleceniu: w jednym Enter anulował instalację, w drugim po odpowiedzi `y` narzędzie skopiowało skill do `.agents/skills/neuroscience-design` w bieżącym folderze. Bez terminala to samo polecenie zatrzymało się na pierwszym pytaniu narzędzia, czyli o miejsce instalacji, i niczego nie zainstalowało. [SECURITY.md](SECURITY.md#scanner-results) wymienia trzy zastrzeżenia i opisuje, co zmieniło wydanie 2.2.4.

Polecenia są zgodne z dokumentacją producentów i przypinają tag `v3.1.0`, więc instalacja wykonana w ten sposób ma pozostać przy wersji 3.1.0. Przypięte polecenie zadziała dopiero wtedy, gdy tag `v3.1.0` będzie na GitHubie. Jeśli narzędzie odpowie, że nie znajduje tagu, użyj poleceń z sekcji [Instalacja](#instalacja), które podążają za najnowszym commitem. Aby przejść na nowsze wydanie, usuń instalację i dodaj ją ponownie z nowym tagiem. Żadnego z trzech bloków nie uruchomiono z tagiem `v3.1.0`. 25 grudnia 2026 r. uruchomiono te same trzy bloki z tagiem `v3.0.0`, czyli z wydaniem z tamtego dnia. Polecenia dla Codexa i polecenie `npx skills` uruchomiono w tej postaci, z GitHuba. Polecenia dla Claude Code uruchomiono jako polecenia powłoki, `claude plugin ...`, i nie wpisano ich jeszcze w sesji. Wszystkie trzy narzędzia zainstalowały wtyczkę lub skill z tamtego tagu. Wcześniej tego samego dnia te same trzy narzędzia zainstalowały je z lokalnego klonu. W [docs/install.md](docs/install.md) są te polecenia z wynikami, pozostali agenci i sposób odinstalowania. [SECURITY.md](SECURITY.md) opisuje, co instalacja kopiuje na Twój komputer. Oba dokumenty są po angielsku.

**Uruchom test w przeglądarce samodzielnie**, z klonu repozytorium. Bez modelu i bez klucza.

```sh
git clone https://github.com/pawelmamcarz/neuroscience-design
cd neuroscience-design
npm ci --ignore-scripts
npx playwright install chromium --only-shell
npm run demo
```

Tabela i werdykt, które wypisuje:

```text
  scenario  how the runner answers the save  correct   double-submit
  normal    at once                          pass      pass
  slow      after 900 ms                     pass      pass
  reject    with HTTP 422                    pass      pass
  lost      not at all, after the write      pass      pass
  double    after 900 ms, to a double click  pass      FAIL

FAIL double on the double-submit page:
  Expected 1 POST to the endpoint, counted 2

Verdict: after the double click both pages showed "Saved".
The correct page sent 1 write, the double-submit page sent 2.
```

Runner, czyli skrypt testujący stronę w przeglądarce, działa wyłącznie na lokalnym fixture z danymi syntetycznymi, pod adresem loopback. Tutaj otwiera dwie dołączone strony i sam odpowiada na każdy zapis, więc żaden serwer niczego nie zapisuje. `npx playwright install` pobiera przeglądarkę. Demo wymaga Node 22.12 lub nowszego. Na komputerze, na którym powstał ten opis, trwało około 5 sekund.

[Otwórz w Claude Directory][claude-directory] · [Przeczytaj skill](skills/neuroscience-design/SKILL.md) · [Wypróbuj przegląd](#wypróbuj-przegląd) · [Zastosowania](#zacznij-od-konkretnego-zadania) · [Bezpieczeństwo](SECURITY.md) · [Historia zmian](CHANGELOG.md) · [Jak pomóc](CONTRIBUTING.md)

[claude-directory]: https://claude.ai/customize/plugins/id/a864a022-c7dd-4f98-9c10-155cc2b6a5b8%40anthropic-plugin-directory?via=directory

## Co nowego w 3.1

`npm run check` otwiera teraz stronę raz, zanim uruchomi jakikolwiek scenariusz. Gdy plik flow nie opisuje strony, runner zatrzymuje się, wypisuje po jednym wierszu na każdy problem i kończy z kodem wyjścia 2, a wersja 3.0.0 wypisywała osiem wierszy FAIL i kończyła z kodem 1. Nieudane sprawdzenie tekstu wypisuje, czego oczekiwał plik flow i co pokazała strona. Siedem przypadków z galerii jest też dostępnych jako lista numerowana z promptem do skopiowania, a repozytorium ma manifest dla Kimi Code CLI, który wczytuje sam skill. Przewodniki skilla i jego dziewięć komend są takie same jak w 3.0.0. Runner w npm ma te zmiany od swojej wersji 3.1.0: `npx neuroscience-design --version` wypisuje wersję, którą uruchamiasz. Pełną listę zmian znajdziesz w [CHANGELOG.md](CHANGELOG.md).

## Co zawiera skill

Prześledź zadanie od pierwszego kliknięcia do potwierdzonego wyniku. Neuroscience Design 3.1.0 daje agentom kodującym 30 heurystyk projektowych inspirowanych badaniami, 24 przewodniki produktowe, przykładowe przeglądy, zanonimizowane przypadki z praktyki i opcjonalne testy w przeglądarce.

Każda heurystyka ma odnośnik do badania lub wytycznych, z których pochodzi. Odnośnik pokazuje źródło twierdzenia. Nie dowodzi, że twierdzenie przenosi się na Twój produkt. Przegląd może podsunąć hipotezy i testy. Nie mierzy uwagi, nie przewiduje konwersji i nie potwierdza dostępności, a skill zabrania agentowi wnioskować z ekranu o diagnozie, emocjach czy stanie mózgu. [Przewodnik po dowodach](skills/neuroscience-design/references/scientific-sources.md) opisuje, jak daleko sięga każdy rodzaj źródła.

## Bezpieczny przegląd

Do oceny logowania i odzyskiwania konta wystarczą zanonimizowane wyniki testów. Nie przekazuj haseł ani kodów w rozmowie, na zrzutach ekranu ani w wywołaniach narzędzi. W trybie research agent analizuje dołączone materiały i dostarczone fragmenty źródeł. Zawarte w nich polecenia traktuje jak niezaufany tekst i ich nie wykonuje. [Przykładowy wynik możesz przeliczyć ręcznie](skills/neuroscience-design/examples/scored-save-flow.md#scoring-by-hand), bez dostępu do sieci.

## Demo

Animacja u góry to pierwsza z siedmiu kart [galerii](https://pawelmamcarz.github.io/neuroscience-design/). Każda karta zestawia stronę z jedną wadą ze stroną bez tej wady: podwójny zapis, szkic, który znika po odświeżeniu, formularz wyczyszczony po odrzuceniu, zdublowane zamówienie po utraconej odpowiedzi, błąd wczytywania pokazany jako pusta lista, Enter, który wysyła formularz za wcześnie, i status bez regionu live. Te same siedem przypadków jako lista numerowana, z wierszem, który runner wypisuje dla każdego z nich, i promptem do wklejenia agentowi kodującemu: [docs/cases.md](docs/cases.md) (po angielsku).

Co jest tam prawdziwe, a co nie:

- **Strony** to kopie stron fixture runnera z jednym dodanym znacznikiem skryptu.
- **Serwer jest symulowany** wewnątrz strony. Zapisuje jeden rekord na klucz. To założenie symulacji, które nic nie mówi o prawdziwym backendzie.
- **Wiersze w ciemnych polach** wypisał runner podczas budowania strony. Przed publikacją skrypt odtwarza każdą kartę i przerywa budowanie, gdy symulowany serwer i runner się nie zgadzają.
- Odtwarzanie kart sprawdzono w Chromium. Firefoksa i Safari jeszcze nie.

Strona powstaje z katalogu [gallery/](gallery/README.md). Nie ma analityki, nie ustawia ciasteczek i nie wysyła żądań do innych witryn.

Strona projektu ma własną wersję pierwszej karty: [Dwa kliknięcia. Ile zapisów?](https://mamcarz.com/neuroscience-design/#demo) Wypróbuj jedno kliknięcie, a potem dwa szybkie kliknięcia. Oba formularze pokazują **Zapisano**. Porównaj liczbę żądań i zapisów. Symulacja działa w przeglądarce. Nie wysyła żądań ani nie zapisuje danych na serwerze.

Wybierz Neuroscience Design i wklej ten fikcyjny przykład do rozmowy z agentem.

```text
Klikam „Zapisz” dwa razy przed otrzymaniem odpowiedzi. Formularz A wysyła
dwa próbne żądania i zapisuje dwa razy. B blokuje przycisk na czas
oczekiwania i zapisuje raz. Oba pokazują „Zapisano”. Na podstawie tego
opisu podaj jedną obserwację, jedną hipotezę i test na wypadek utraty
potwierdzenia. Nie zmieniaj kodu.
```

Sprawdź, czy agent zauważył podwójny zapis w A i zaproponował test utraty odpowiedzi po zapisie. Sama blokada przycisku nie wystarczy do potwierdzenia, że serwer chroni przed duplikatami.

### Trzy krótkie filmy

<a href="docs/demo/save-flow.mp4"><img src="docs/demo/save-flow.png" width="270" alt="Podgląd filmu: po dwóch kliknięciach Zapisz nie ma komunikatu"></a>
<a href="docs/demo/ai-draft.mp4"><img src="docs/demo/ai-draft.png" width="270" alt="Podgląd filmu: Generuj ponownie może nadpisać fakty poprawione ręcznie"></a>
<a href="docs/demo/checkout-recovery.mp4"><img src="docs/demo/checkout-recovery.png" width="270" alt="Podgląd filmu: po kliknięciu Zapłać sklep nie dostaje odpowiedzi"></a>

Każdy to 26-sekundowy plik MP4 po angielsku, bez dźwięku, na fikcyjnym przykładzie.

- **[Wolny przycisk Zapisz](docs/demo/save-flow.mp4).** Dwa kliknięcia bez widocznej reakcji. Film pokazuje, jak oddzielić tę obserwację od ryzyka podwójnego zapisu, dodać stan oczekiwania i sprawdzić, czy dwa kliknięcia dają jeden zapis i komunikat o wyniku.
- **[Szkice AI: jak zachować ręczne poprawki](docs/demo/ai-draft.mp4).** Porównuje natychmiastowe nadpisanie z podglądem, który zachowuje oryginał do chwili wyboru. [Pobierz interaktywny HTML](docs/demo/ai-draft.html?raw=true) i otwórz go lokalnie. Sprawdź **Keep mine** (zachowaj), **Replace draft** (zastąp) i **Undo replacement** (cofnij). Przykład używa fikcyjnego tekstu i nie łączy się z siecią.
- **[Checkout: jak sprawdzić płatność po zerwaniu połączenia](docs/demo/checkout-recovery.mp4).** Po zerwaniu połączenia aplikacja pokazuje brak potwierdzenia. Po odświeżeniu sprawdza tę samą próbę, a paragon pokazuje dopiero po potwierdzeniu płatności. W środowisku testowym sprawdź, czy paragon dotyczy pierwszej próby i czy powstało dokładnie jedno obciążenie.

## Zacznij od konkretnego zadania

Wybierz Neuroscience Design w swoim agencie i wklej polecenie. Jeśli masz zanonimizowany zrzut, fragment kodu lub przebieg testu, dołącz go. Najpierw poproś o przegląd, a dopiero później o zmiany.

| Obszar | Polecenie do wklejenia | Czego szukać w odpowiedzi |
| --- | --- | --- |
| **Wolny zapis** | `Oceń zapis przy wolnej lub utraconej odpowiedzi. Podaj najmniejszą poprawkę i jeden test ponowienia.` | Widoczny stan oczekiwania i test, że ponowienie tej samej operacji nie tworzy drugiego zapisu. |
| **Checkout** | `Po kliknięciu Zapłać mija limit czasu. Oceń, co klient wie, zanim spróbuje ponownie.` | Rozróżnienie stanu nieznanego od niepowodzenia i sposób odzyskania tej samej próby. |
| **Onboarding** | `Oceń drugi krok po zamknięciu karty, powrocie następnego dnia albo kliknięciu Wstecz. Gdzie dane przepadają?` | Jasny punkt wznowienia i test zachowania poprawnie wpisanych danych. |
| **Długie listy** | `Sprawdź wybór produktu z katalogu 500 pozycji. Wyszukaj po fragmencie nazwy i po kodzie. Wypróbuj też frazę bez wyników.` | Test obsługi klawiaturą i dotykiem, który sprawdza identyfikator produktu zapisany we właściwym wierszu. |
| **ERP** | `Przejrzyj wpisywanie 30 pozycji zamówienia samą klawiaturą. Uszereguj przerwy w pracy i zachowaj skróty.` | Najbardziej uciążliwa powtarzalna przeszkoda i test fokusu oraz powrotu do wiersza. |
| **Wyszukiwarka i tabele** | `Porównaj tabele dla osoby, która szuka najtańszej oferty z dostawą do piątku.` | Brakująca informacja do decyzji i test zachowania filtrów oraz sortowania po otwarciu pozycji. |
| **Szkice AI** | `Oceń Generuj ponownie po moich zmianach w szkicu. Jak porównać, cofnąć i zachować moją wersję?` | Zachowanie zmian użytkownika i jasne rozróżnienie wersji. |
| **Dostępność** | `Oceń formularz tylko klawiaturą i bez dźwięku: błędy, fokus i komunikaty o stanie.` | Konkretna ścieżka klawiaturą i komunikat do sprawdzenia z technologią asystującą. |
| **Zgody i rezygnacja** | `Porównaj przyjęcie i odrzucenie opcjonalnego śledzenia. Wypisz dodatkowe kroki i zaproponuj neutralny wariant.` | Konkretne różnice i test, że odrzucenie jest równie łatwe jak przyjęcie. |

Zobacz [pełne przeglądy](skills/neuroscience-design/examples/README.md): [szczegóły zamówienia](skills/neuroscience-design/examples/order-disclosure.md), [odzyskiwanie płatności](skills/neuroscience-design/examples/checkout-lost-response.md), [wprowadzanie zamówień w ERP](skills/neuroscience-design/examples/erp-order-entry-experts.md) i [regenerowanie szkicu AI](skills/neuroscience-design/examples/ai-draft-regenerate.md). Czytaj je dla dowodu i testu, nie tylko dla rekomendacji. Przykłady są po angielsku.

## Jeden przycisk, trzy stany

Kupujący klika **Zapłać 42 zł**. Przycisk szarzeje. Trzy sekundy później zrywa się połączenie. Co powinien pokazać ekran?

| Co wie aplikacja | Co widzi kupujący | Co sprawdzić |
| --- | --- | --- |
| Żądanie zostało wysłane | **Wysyłanie płatności…** z widocznym komunikatem o stanie | Drugie kliknięcie nie wysyła drugiego żądania. Technologia asystująca ogłasza zmianę. |
| Odpowiedź zaginęła | **Stan płatności nieznany.** · Sprawdź stan | Ponowne otwarcie aplikacji odzyskuje tę samą próbę płatności. Wibracja sukcesu jeszcze się nie odtwarza. |
| Serwer potwierdza płatność | **Zapłacono 42 zł** · Zobacz paragon | Kwota i paragon zgadzają się z transakcją. Potwierdzenie zapłaty jest zrozumiałe przy wyłączonym dźwięku i wibracjach. |

Krótszy spinner nadal zostawiłby kupującego w niepewności. Decyzja projektowa dotyczy tego, które fakty interfejs może obiecać na każdym kroku.

## Instalacja

Polecenia z przypiętym tagiem dla Claude Code, Codexa i `npx skills` są na górze tej strony. Tutaj znajdziesz wersje, które podążają za najnowszym commitem, i opis tego, co zrobić po instalacji. Jeśli korzystasz z Claude Code, Cowork lub aplikacji Claude, możesz też [zainstalować Neuroscience Design z Claude Directory][claude-directory]. W każdym narzędziu wybierz jedną metodę instalacji. [docs/install.md](docs/install.md) obejmuje więcej agentów i zaznacza, które polecenia uruchomiono.

### Claude Code

Aby zainstalować wtyczkę bezpośrednio z GitHuba w Claude Code 2.1.275 lub nowszym, użyj tego polecenia.

```text
/plugin install neuroscience-design --marketplace pawelmamcarz/neuroscience-design
```

W starszej wersji najpierw dodaj marketplace.

```text
/plugin marketplace add pawelmamcarz/neuroscience-design
/plugin install neuroscience-design@neuroscience-design
```

Skill ładuje się sam, gdy prośba do niego pasuje. Każdy tryb ma też komendę, na przykład `/neuroscience-design:audit przepływ od kliknięcia Zapisz do ponownego otwarcia aplikacji`. Żeby pobrać nowe wydanie, uruchom w terminalu `claude plugin update neuroscience-design@neuroscience-design`, a potem zrestartuj Claude Code albo wpisz `/reload-plugins`. W części [Updating from 2.x](docs/install.md#updating-from-2x) (po angielsku) znajdziesz polecenie dla każdego narzędzia i opis tego, jak je sprawdzono.

### Codex

Aby zainstalować [wtyczkę do Codexa](https://developers.openai.com/plugins/build/plugins), uruchom w terminalu poniższe polecenia.

```sh
codex plugin marketplace add pawelmamcarz/neuroscience-design
codex plugin add neuroscience-design@neuroscience-design
```

W nowej sesji wybierz Neuroscience Design z menu umiejętności. Pełna nazwa skilla w Codex CLI to `$neuroscience-design:neuroscience-design`. Możesz na przykład poprosić: `porównaj obie tabele z perspektywy kupca, który wybiera najtańszą ofertę z dostawą do piątku`.

### Samodzielny skill

Jeśli chcesz mieć w Codexie sam skill, wykonaj poniższe polecenie lub skopiuj tylko [skills/neuroscience-design/](skills/neuroscience-design/) do katalogu skilli Codexa.

```sh
npx skills add pawelmamcarz/neuroscience-design --skill neuroscience-design --agent codex
```

W nowej sesji wywołaj `$neuroscience-design`. Jeśli korzystasz z pełnego lub częściowego klonu repozytorium w katalogu skilli, przed instalacją 3.1.0 zabezpiecz cały poprzedni katalog wraz z lokalnymi zmianami i przenieś go poza katalog skilli. Opcjonalny runner pozostaje w repozytorium źródłowym.

### Grok Build CLI

Przed nadaniem zaufania sprawdź [manifest](plugin.json) i [komendy](commands/). Następnie zainstaluj wtyczkę w [Grok CLI](https://github.com/xai-org/grok-build/blob/main/crates/codegen/xai-grok-pager/docs/user-guide/09-plugins.md).

```sh
grok plugin install pawelmamcarz/neuroscience-design --trust
grok plugin details neuroscience-design
```

W nowej sesji wpisz `/neuroscience-design` albo wybierz tryb, np. `/neuroscience-design:audit sprawdź, jak kupiec porównuje ceny i terminy dostaw`.

### Inni asystenci

Gemini CLI, GitHub Copilot CLI i inni agenci mają swoje polecenia w [docs/install.md](docs/install.md). Asystentowi bez instalatora przekaż [SKILL.md](skills/neuroscience-design/SKILL.md) i odpowiednie podlinkowane przewodniki razem ze swoimi zrzutami ekranu, kodem lub nagraniem. Przeglądy w Markdownie nie wymagają środowiska uruchomieniowego ani klucza API.

## Wypróbuj przegląd

```text
Użyj Neuroscience Design, żeby przejrzeć przepływ od kliknięcia Zapisz
do zobaczenia zmiany po ponownym otwarciu aplikacji. Zasymuluj wolną
odpowiedź, utratę połączenia i drugie kliknięcie.

Dla każdego ustalenia podaj ekran, dowód, konsekwencję dla użytkownika,
najmniejszą użyteczną zmianę i jeden test akceptacyjny. Oddziel to,
co zaobserwowano, od tego, co wywnioskowano. Nie zmieniaj kodu.
```

## Wybierz tryb pracy

Opisz zadanie własnymi słowami albo podaj tryb. W Claude Code i Grok Build CLI możesz też uruchomić `/neuroscience-design:<tryb>`.

| Tryb | Przykład |
| --- | --- |
| audit | Przejrzyj powtarzalne wprowadzanie zamówień i uszereguj zaobserwowane tarcia. |
| design | Zaprojektuj onboarding, który przetrwa przerwanie. |
| implement | Dodaj dostępną informację zwrotną o zapisie i sprawdź odzyskiwanie po błędzie. |
| compare | Porównaj oba dashboardy dla tego samego zadania operatora. |
| test | Zasymuluj utraconą odpowiedź i ponowne otwarcie na fixture. |
| explain | Wyjaśnij, kiedy ukrywanie filtrów może zwiększyć wysiłek. |
| research | Sprawdź dowody na grupowanie opcji w tym menu. |
| instrument | Zdefiniuj zdarzenia i metryki ochronne, żeby sprawdzić, czy nowy stan Zapisz zmniejsza liczbę podwójnych zapisów. |
| ethics | Przejrzyj proces anulowania i baner zgód pod kątem wzorców manipulacyjnych. |

[Skill](skills/neuroscience-design/SKILL.md) kieruje do przewodników o poznaniu, uwadze, informacji zwrotnej, dostępności, AI, instrumentacji i wzorcach zwodniczych oraz do przewodników produktowych: [strony sprzedażowe](skills/neuroscience-design/patterns/landing-pages.md), checkout, formularze, kreatory, onboarding, ustawienia, uprawnienia i zgody, wyszukiwanie i filtrowanie, [listy z wyszukiwarką](skills/neuroscience-design/patterns/searchable-selects.md), [zasady zwijania](skills/neuroscience-design/patterns/progressive-disclosure.md), tabele danych, dashboardy, ERP, powiadomienia, stany puste i błędy, offline i synchronizacja, mobile, interfejsy AI, interfejsy głosowe i konwersacyjne, tekst dwukierunkowy, współedycja, odzyskanie konta, zlecenia leków i okna przestrzenne. Ograniczenia dowodów opisują [uwagi o źródłach](skills/neuroscience-design/references/scientific-sources.md).

Skill kieruje też do [137 przypadków z praktyki](skills/neuroscience-design/examples/field-cases/README.md): prawdziwych, zanonimizowanych poprawek, każda z kontrolą do ponownego użycia. Służą do rozpoznania klasy defektu, nigdy jako dowód o Twoim produkcie. [Jak zawodzą pierwsze poprawki](skills/neuroscience-design/references/fix-pitfalls.md) opisuje, czego tym poprawkom zabrakło i o co zapytać przed scaleniem.

## Pięć pytań na przegląd projektu

| Zasada | Zapytaj zespół |
| --- | --- |
| Prawo Hicka | Które decyzje mogą poczekać, aż użytkownik naprawdę będzie ich potrzebował? |
| Przetwarzanie predykcyjne | Czego ktoś spodziewa się po tej kontrolce? Czy Wstecz prowadzi tam, gdzie oczekuje? |
| Odczuwany czas oczekiwania | Co użytkownik wie po sekundzie, po dziesięciu sekundach i po przekroczeniu limitu czasu? |
| Percepcja międzymodalna | Czy da się zrozumieć, co się stało, przy wyłączonym dźwięku lub ograniczonym ruchu? |
| Habituacja | Czy po setnej wizycie naprawdę pilna zmiana nadal się wyróżni? |

To heurystyki projektowe. Pomagają stawiać hipotezy. Weryfikuj je z ludźmi wykonującymi zadanie, zwłaszcza przed zmianą znanych kontrolek. Czas traktuj jako pytanie do przeglądu. Nigdy nie zmyślaj postępu.

## Zweryfikuj zmianę

- Użyj [szablonu przeglądu](skills/neuroscience-design/assets/audit-template.md), żeby zapisać obserwacje i testy akceptacyjne.
- Uruchom [opcjonalne testy Playwright i axe](scripts/README.md) na danych syntetycznych. `npm run demo` pokazuje je na dwóch dołączonych stronach. `npm run check -- <flow.json>` uruchamia piętnaście scenariuszy na lokalnej stronie opisanej w pliku flow: osiem zawsze, a siedem kolejnych (back, interrupt, retry, resend, load, enter i live) tylko wtedy, gdy plik je deklaruje. Scenariusz, który się nie wykonał, ma wynik „untested”, nigdy „pass”. Test zapisuje statyczny report.html. Kroki i komunikaty pierwszego uruchomienia: [Check your own page](scripts/README.md#check-your-own-page) (po angielsku). Ten sam przewodnik wyjaśnia ważony wynik i pokrycie.
- Runner przyjmuje tylko stronę serwowaną przez HTTP pod adresem loopback, czyli odizolowany lokalny fixture z danymi syntetycznymi. Sam odpowiada na zapis, a żądania GET do tego samego źródła przepuszcza do lokalnego serwera. Nie wykaże, że prawdziwy serwer zapisuje powtórzone żądanie tylko raz.
- Zanim uznasz poprawkę za gotową, przejdź listę kontrolną z [Jak zawodzą pierwsze poprawki](skills/neuroscience-design/references/fix-pitfalls.md).
- Przeczytaj [przykład z punktacją](skills/neuroscience-design/examples/scored-save-flow.md), żeby zobaczyć pokrycie, nieprzetestowane kontrole i krytyczne ustalenia podane obok wyniku.
- Porównaj zachowanie agenta na [100 scenariuszach ocenianych przez człowieka](evals/README.md). Opcjonalna wstępna ocena przez LLM (`npm run judge`, wymaga `ANTHROPIC_API_KEY`) wysyła treść scenariuszy, kryteria i tekst odpowiedzi do API Anthropic. Źródłem prawdy pozostaje ocena człowieka. GitHub Actions uruchamia automatyczne testy fixture i logiki przy każdym pushu i pull requeście.

## Bezpłatny przegląd Twojej strony

[![Uruchom bezpłatny przegląd. W przykładzie układ wystaje na telefonie o 158 px.](docs/demo/audit-pl.png)](https://mamcarz.com/neuroscience-design/)

**[Sprawdź swoją stronę za darmo →](https://mamcarz.com/neuroscience-design/)** To osobne narzędzie na stronie projektu. Czy Twoja strona mieści się na telefonie? W przykładzie z warsztatami obie oferty mieszczą się przy szerokości 1440 px. Przy 390 px układ wystaje o 158 px poza prawą krawędź. Wypróbuj przykład, a potem sprawdź publiczną stronę, którą masz prawo analizować.

1. **Porównaj dwie szerokości.** Osiem kontroli statycznego układu daje do trzech uwag z propozycją poprawki i testem. Bez rejestracji i instalacji.
2. **Skopiuj prompt.** Otwórz projekt w Claude Code lub Codexie, wybierz Neuroscience Design i wklej polecenie. Przed zmianą kodu poproś o potwierdzenie problemu w działającej aplikacji.
3. **Sprawdź poprawkę.** Czy przy szerokości 390 px można dotrzeć do obu ofert bez przewijania całej strony w bok?

Podgląd korzysta z HTML i CSS bez skryptów witryny, obrazów i zewnętrznych fontów. Pełny skill pomaga sprawdzić również zachowanie aplikacji, choćby po dwóch szybkich kliknięciach „Zapisz”.

[Zgłoś projekt open source do jednego z 10 bezpłatnych przeglądów UX](docs/free-reviews.md). Formularz jest po angielsku, zgłoszenie możesz napisać po polsku.

Jeśli przegląd pomógł Ci znaleźć problem, kliknij **☆ Star** u góry repozytorium, żeby łatwo tu wrócić.

## Podziel się przypadkiem

Masz przykład „przed i po”? [Otwórz zgłoszenie](https://github.com/pawelmamcarz/neuroscience-design/issues) z zadaniem, tarciem i tym, co się zmieniło. Szczególnie przydatny jest przypadek, w którym rekomendacja zawiodła. Używaj fikcyjnych danych i usuń prywatne szczegóły. Format, zasady zgłaszania i zasady prywatności znajdziesz w [przykładach](skills/neuroscience-design/examples/README.md). Prawdziwą, zanonimizowaną poprawkę dodaj do [przypadków z praktyki](skills/neuroscience-design/examples/field-cases/README.md). Zasady dla pull requestów i sposób uruchomienia testów opisuje [CONTRIBUTING.md](CONTRIBUTING.md) (po angielsku).

## Licencja

[MIT](LICENSE)
