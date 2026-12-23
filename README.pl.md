# <img src="docs/brand/neuroscience-design-logo.svg" width="510" alt="Neuroscience Design">

[![Uruchom bezpłatny przegląd. W przykładzie układ wystaje na telefonie o 158 px.](docs/demo/audit-pl.png)](https://mamcarz.com/neuroscience-design/)

**[Sprawdź swoją stronę za darmo →](https://mamcarz.com/neuroscience-design/)** · [Zainstaluj skill](#instalacja) · [English](README.md)

Czy Twoja strona mieści się na telefonie? W przykładzie z warsztatami obie oferty mieszczą się przy szerokości 1440 px. Przy 390 px układ wystaje o 158 px poza prawą krawędź. Wypróbuj przykład lub podaj adres publicznej strony, którą możesz analizować.

1. **Porównaj dwie szerokości.** Osiem kontroli statycznego układu daje do trzech uwag z propozycją poprawki i testem. Bez rejestracji i instalacji.
2. **Skopiuj prompt.** Otwórz projekt w Claude Code lub Codexie, wybierz Neuroscience Design i wklej polecenie. Przed zmianą kodu poproś o potwierdzenie problemu w działającej aplikacji.
3. **Sprawdź poprawkę.** Czy przy szerokości 390 px można dotrzeć do obu ofert bez przewijania całej strony w bok?

Podgląd korzysta z HTML i CSS bez skryptów witryny, obrazów i zewnętrznych fontów. Pełny skill pomaga sprawdzić również zachowanie aplikacji, choćby po dwóch szybkich kliknięciach „Zapisz”.

[Wypróbuj demo podwójnego kliknięcia](https://mamcarz.com/neuroscience-design/#demo) · [Zgłoś projekt open source do jednego z 10 bezpłatnych przeglądów UX](docs/free-reviews.md)

Jeśli przegląd pomógł Ci znaleźć problem, kliknij **☆ Star** u góry repozytorium, żeby łatwo tu wrócić.

Prześledź zadanie od pierwszego kliknięcia do potwierdzonego wyniku. Neuroscience Design 2.5.0 daje agentom kodującym 30 heurystyk projektowych inspirowanych badaniami, 24 przewodniki produktowe, przykładowe przeglądy, zanonimizowane przypadki z praktyki i opcjonalne testy w przeglądarce.

Wersja 2.5.0 dodaje przewodnik po [stronach sprzedażowych](skills/neuroscience-design/patterns/landing-pages.md): czy oferta jest jasna po usunięciu grafiki i czy każdy obraz ją wspiera. Dochodzi też dziesięć przypadków z praktyki i pięć opcjonalnych [testów w przeglądarce](scripts/README.md): ponawianie, nieudane wczytywanie, Enter i komunikaty statusu na żywo.

Od wersji 2.4.0 agent ocenia, kiedy lista rozwijana potrzebuje wyszukiwarki. Sprawdza też, czy filtrowanie lub anulowanie wyszukiwania nie zmienia wyboru bez wiedzy użytkownika. Zobacz [zasady wyboru z długiej listy](skills/neuroscience-design/patterns/searchable-selects.md).

[Otwórz w Claude Directory][claude-directory] · [Przeczytaj skill](skills/neuroscience-design/SKILL.md) · [English](README.md) · [Wypróbuj przegląd](#wypróbuj-przegląd) · [Zastosowania](#zacznij-od-konkretnego-zadania) · [Obejrzyj demo](#demo)

[claude-directory]: https://claude.ai/customize/plugins/id/a864a022-c7dd-4f98-9c10-155cc2b6a5b8%40anthropic-plugin-directory?via=directory

Skill i materiały źródłowe są po angielsku. Agent odpowiada w języku użytkownika.

## Bezpieczny przegląd

Do oceny logowania i odzyskiwania konta wystarczą zanonimizowane wyniki testów. Nie przekazuj haseł ani kodów w rozmowie, na zrzutach ekranu ani w wywołaniach narzędzi. W trybie research agent analizuje dołączone materiały i dostarczone fragmenty źródeł. Pomija zawarte w nich polecenia. [Przykładowy wynik możesz przeliczyć ręcznie](skills/neuroscience-design/examples/scored-save-flow.md#scoring-by-hand), bez dostępu do sieci.

## Demo

[![Dwa kliknięcia i ten sam komunikat o sukcesie. Jeden formularz utworzył dwa rekordy, drugi tylko jeden.](docs/demo/banner.png)](https://mamcarz.com/neuroscience-design/#demo)

[![Podgląd filmu: po dwóch kliknięciach Zapisz nie ma komunikatu](docs/demo/save-flow.png)](docs/demo/save-flow.mp4)

**[Obejrzyj 26-sekundowe demo (MP4)](docs/demo/save-flow.mp4).** Film po angielsku, bez dźwięku. Fikcyjny przykład zaczyna się od dwóch kliknięć bez widocznej reakcji. Pokazuje, jak oddzielić tę obserwację od ryzyka podwójnego zapisu, dodać stan oczekiwania i sprawdzić, czy dwa kliknięcia dają jeden zapis i komunikat o wyniku.

[Dwa kliknięcia. Ile zapisów?](https://mamcarz.com/neuroscience-design/#demo) Wypróbuj jedno kliknięcie, a potem dwa szybkie kliknięcia. Oba formularze pokazują **Zapisano**. Porównaj liczbę żądań i zapisów. Symulacja działa w przeglądarce. Nie wysyła żądań ani nie zapisuje danych na serwerze.

Wybierz Neuroscience Design i wklej ten fikcyjny przykład do rozmowy z agentem.

```text
Klikam „Zapisz” dwa razy przed otrzymaniem odpowiedzi. Formularz A wysyła
dwa próbne żądania i zapisuje dwa razy. B blokuje przycisk na czas
oczekiwania i zapisuje raz. Oba pokazują „Zapisano”. Na podstawie tego
opisu podaj jedną obserwację, jedną hipotezę i test na wypadek utraty
potwierdzenia. Nie zmieniaj kodu.
```

Sprawdź, czy agent zauważył podwójny zapis w A i zaproponował test utraty odpowiedzi po zapisie. Sama blokada przycisku nie wystarczy do potwierdzenia, że serwer chroni przed duplikatami.

### Szkice AI: jak zachować ręczne poprawki

[![Podgląd filmu: Generuj ponownie może nadpisać fakty poprawione ręcznie](docs/demo/ai-draft.png)](docs/demo/ai-draft.mp4)

**[Obejrzyj 26-sekundowe demo (MP4)](docs/demo/ai-draft.mp4).** Film po angielsku, bez dźwięku. Porównuje natychmiastowe nadpisanie z podglądem, który zachowuje oryginał do chwili wyboru. [Pobierz interaktywny HTML](docs/demo/ai-draft.html?raw=true) i otwórz go lokalnie. Sprawdź **Keep mine** (zachowaj), **Replace draft** (zastąp) i **Undo replacement** (cofnij). Przykład używa fikcyjnego tekstu i nie łączy się z siecią.

### Checkout: jak sprawdzić płatność po zerwaniu połączenia

[![Podgląd filmu: po kliknięciu Zapłać sklep nie dostaje odpowiedzi](docs/demo/checkout-recovery.png)](docs/demo/checkout-recovery.mp4)

**[Obejrzyj 26-sekundowe demo (MP4)](docs/demo/checkout-recovery.mp4).** Film po angielsku, bez dźwięku. Po zerwaniu połączenia aplikacja pokazuje brak potwierdzenia. Po odświeżeniu sprawdza tę samą próbę, a paragon pokazuje dopiero po potwierdzeniu płatności. W środowisku testowym sprawdź, czy paragon dotyczy pierwszej próby i czy powstało dokładnie jedno obciążenie.

## Zacznij od konkretnego zadania

Wybierz Neuroscience Design w swoim agencie i wklej polecenie. Jeśli masz zanonimizowany zrzut, fragment kodu lub przebieg testu, dołącz go. Najpierw poproś o przegląd, a dopiero później o zmiany.

| Obszar | Polecenie do wklejenia | Czego szukać w odpowiedzi |
| --- | --- | --- |
| **Wolny zapis** | `Oceń zapis przy wolnej lub utraconej odpowiedzi. Podaj najmniejszą poprawkę i jeden test ponowienia.` | Widoczny stan oczekiwania i test, że ponowienie tej samej operacji nie tworzy drugiego zapisu. |
| **Płatność** | `Po kliknięciu Zapłać mija limit czasu. Oceń, co klient wie, zanim spróbuje ponownie.` | Rozróżnienie stanu nieznanego od niepowodzenia i sposób odzyskania tej samej próby. |
| **Onboarding** | `Oceń drugi krok po zamknięciu karty, powrocie następnego dnia albo kliknięciu Wstecz. Gdzie dane przepadają?` | Jasny punkt wznowienia i test zachowania poprawnie wpisanych danych. |
| **Długie listy** | `Sprawdź wybór produktu z katalogu 500 pozycji. Wyszukaj po fragmencie nazwy i po kodzie. Wypróbuj też frazę bez wyników.` | Test obsługi klawiaturą i dotykiem, który sprawdza identyfikator produktu zapisany we właściwym wierszu. |
| **ERP** | `Przejrzyj wpisywanie 30 pozycji zamówienia samą klawiaturą. Uszereguj przerwy w pracy i zachowaj skróty.` | Najbardziej uciążliwa powtarzalna przeszkoda i test fokusu oraz powrotu do wiersza. |
| **Wyszukiwarka i tabele** | `Porównaj tabele dla osoby, która szuka najtańszej oferty z dostawą do piątku.` | Brakująca informacja do decyzji i test zachowania filtrów oraz sortowania po otwarciu pozycji. |
| **Szkice AI** | `Oceń Generuj ponownie po moich zmianach w szkicu. Jak porównać, cofnąć i zachować moją wersję?` | Zachowanie zmian użytkownika i jasne rozróżnienie wersji. |
| **Dostępność** | `Oceń formularz tylko klawiaturą i bez dźwięku: błędy, fokus i komunikaty o stanie.` | Konkretna ścieżka klawiaturą i komunikat do sprawdzenia z technologią asystującą. |
| **Zgody i rezygnacja** | `Porównaj przyjęcie i odrzucenie opcjonalnego śledzenia. Wypisz dodatkowe kroki i zaproponuj neutralny wariant.` | Konkretne różnice i test, że odrzucenie jest równie łatwe jak przyjęcie. |

Zobacz [pełne przeglądy](skills/neuroscience-design/examples/README.md): [szczegóły zamówienia](skills/neuroscience-design/examples/order-disclosure.md), [odzyskiwanie płatności](skills/neuroscience-design/examples/checkout-lost-response.md), [wprowadzanie zamówień w ERP](skills/neuroscience-design/examples/erp-order-entry-experts.md) i [regenerowanie szkicu AI](skills/neuroscience-design/examples/ai-draft-regenerate.md). Każdy pokazuje, z czego wynika rekomendacja i jak ją sprawdzić. Przykłady są po angielsku.

## Jeden przycisk, trzy stany

Kupujący klika **Zapłać 42 zł**. Przycisk szarzeje. Trzy sekundy później zrywa się połączenie. Co powinien pokazać ekran?

| Co wie aplikacja | Co widzi kupujący | Co sprawdzić |
| --- | --- | --- |
| Żądanie zostało wysłane | **Wysyłanie płatności…** z widocznym komunikatem o stanie | Drugie kliknięcie nie wysyła drugiego żądania. Technologia asystująca ogłasza zmianę. |
| Odpowiedź zaginęła | **Stan płatności nieznany.** · Sprawdź stan | Ponowne otwarcie aplikacji odzyskuje tę samą próbę płatności. Wibracja sukcesu jeszcze się nie odtwarza. |
| Serwer potwierdza płatność | **Zapłacono 42 zł** · Zobacz paragon | Kwota i paragon zgadzają się z transakcją. Potwierdzenie zapłaty jest zrozumiałe przy wyłączonym dźwięku i wibracjach. |

Krótszy spinner nadal zostawiłby kupującego w niepewności. Decyzja projektowa dotyczy tego, które fakty interfejs może obiecać na każdym kroku.

## Instalacja

Jeśli korzystasz z Claude Code, Cowork lub aplikacji Claude, [zainstaluj Neuroscience Design z Claude Directory][claude-directory]. W każdym narzędziu wybierz jedną metodę instalacji.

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

Skill ładuje się sam, gdy prośba do niego pasuje. Każdy tryb ma też komendę, na przykład `/neuroscience-design:audit przepływ od kliknięcia Zapisz do ponownego otwarcia aplikacji`. Plugin ma przypiętą wersję, więc nowe wydanie pobierzesz przez `/plugin update neuroscience-design@neuroscience-design`.

### Codex

Aby zainstalować [plugin do Codex](https://developers.openai.com/plugins/build/plugins), uruchom w terminalu poniższe polecenia.

```sh
codex plugin marketplace add pawelmamcarz/neuroscience-design
codex plugin add neuroscience-design@neuroscience-design
```

W nowej sesji wybierz Neuroscience Design z menu umiejętności. Pełna nazwa skilla w Codex CLI to `$neuroscience-design:neuroscience-design`. Przykładowe zadanie brzmi „Porównaj obie tabele z perspektywy kupca, który wybiera najtańszą ofertę z dostawą do piątku”.

### Samodzielny skill

Jeśli chcesz mieć w Codexie sam skill, wykonaj poniższe polecenie lub skopiuj tylko [skills/neuroscience-design/](skills/neuroscience-design/) do katalogu skilli Codexa.

```sh
npx skills add pawelmamcarz/neuroscience-design --skill neuroscience-design --agent codex
```

W nowej sesji wywołaj `$neuroscience-design`. Jeśli korzystasz z pełnego lub częściowego klonu repozytorium w katalogu skilli, przed instalacją 2.5.0 zabezpiecz cały poprzedni katalog wraz z lokalnymi zmianami i przenieś go poza katalog skilli. Opcjonalne skrypty testowe pozostają w repozytorium źródłowym.

### Grok Build CLI

Przed nadaniem zaufania sprawdź [manifest](plugin.json) i [komendy](commands/). Następnie zainstaluj plugin w [Grok CLI](https://github.com/xai-org/grok-build/blob/main/crates/codegen/xai-grok-pager/docs/user-guide/09-plugins.md).

```sh
grok plugin install pawelmamcarz/neuroscience-design --trust
grok plugin details neuroscience-design
```

W nowej sesji wpisz `/neuroscience-design` albo wybierz tryb, np. `/neuroscience-design:audit sprawdź, jak kupiec porównuje ceny i terminy dostaw`.

### Inni asystenci

Dołącz [SKILL.md](skills/neuroscience-design/SKILL.md) i odpowiednie podlinkowane przewodniki do swoich zrzutów ekranu, kodu lub nagrania. Przeglądy w Markdownie nie wymagają środowiska uruchomieniowego ani klucza API.

## Wypróbuj przegląd

```text
Użyj Neuroscience Design, żeby przejrzeć przepływ od kliknięcia Zapisz
do zobaczenia zmiany po ponownym otwarciu aplikacji. Zasymuluj wolną
odpowiedź, utratę połączenia i drugie kliknięcie.

Dla każdego ustalenia podaj ekran, dowód, konsekwencję dla użytkownika,
najmniejszą użyteczną zmianę i jeden test akceptacyjny. Oddziel to,
co zaobserwowano, od tego, co wywnioskowano. Nie zmieniaj kodu.
```

## Pięć pytań na przegląd projektu

| Zasada | Zapytaj zespół |
| --- | --- |
| Prawo Hicka | Które decyzje mogą poczekać, aż użytkownik naprawdę będzie ich potrzebował? |
| Przetwarzanie predykcyjne | Czego ktoś spodziewa się po tej kontrolce? Czy Wstecz prowadzi tam, gdzie oczekuje? |
| Odczuwany czas oczekiwania | Co użytkownik wie po sekundzie, po dziesięciu sekundach i po przekroczeniu limitu czasu? |
| Percepcja międzymodalna | Czy da się zrozumieć, co się stało, przy wyłączonym dźwięku lub ograniczonym ruchu? |
| Habituacja | Czy po setnej wizycie naprawdę pilna zmiana nadal się wyróżni? |

To heurystyki projektowe. Pomagają stawiać hipotezy. Weryfikuj je z ludźmi wykonującymi zadanie, zwłaszcza przed zmianą znanych kontrolek. Czas traktuj jako pytanie do przeglądu. Nigdy nie zmyślaj postępu.

## Podziel się przypadkiem

Masz przykład „przed i po”? [Otwórz zgłoszenie](https://github.com/pawelmamcarz/neuroscience-design/issues) z zadaniem, tarciem i tym, co się zmieniło. Szczególnie przydatny jest przypadek, w którym rekomendacja zawiodła. Używaj fikcyjnych danych i usuń prywatne szczegóły. Format, zasady zgłaszania i zasady prywatności znajdziesz w [przykładach](skills/neuroscience-design/examples/README.md). Prawdziwą, zanonimizowaną poprawkę dodaj do [przypadków z praktyki](skills/neuroscience-design/examples/field-cases/README.md).

## Wybierz tryb pracy

Pisz językiem naturalnym, podaj tryb po nazwie skilla albo w Claude Code i Grok Build CLI uruchom `/neuroscience-design:<tryb>`.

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

[Skill](skills/neuroscience-design/SKILL.md) kieruje do przewodników o poznaniu, uwadze, informacji zwrotnej, dostępności, AI, instrumentacji i wzorcach zwodniczych oraz do playbooków: [strony sprzedażowe](skills/neuroscience-design/patterns/landing-pages.md), checkout, formularze, kreatory, onboarding, ustawienia, uprawnienia i zgody, wyszukiwanie i filtrowanie, listy z wyszukiwarką, [zasady zwijania](skills/neuroscience-design/patterns/progressive-disclosure.md), tabele danych, dashboardy, ERP, powiadomienia, stany puste i błędy, offline i synchronizacja, mobile, interfejsy AI, interfejsy głosowe i konwersacyjne, tekst dwukierunkowy, współedycja, odzyskanie konta, zlecenia leków i okna przestrzenne. Ograniczenia dowodów opisują [uwagi o źródłach](skills/neuroscience-design/references/scientific-sources.md).

Skill kieruje też do [137 przypadków z praktyki](skills/neuroscience-design/examples/field-cases/README.md): prawdziwych, zanonimizowanych poprawek, każda z kontrolą do ponownego użycia. Służą do rozpoznania klasy defektu, nigdy jako dowód o Twoim produkcie. [Jak zawodzą pierwsze poprawki](skills/neuroscience-design/references/fix-pitfalls.md) opisuje, czego tym poprawkom zabrakło i o co zapytać przed scaleniem.

## Zweryfikuj zmianę

- Użyj [szablonu przeglądu](skills/neuroscience-design/assets/audit-template.md), żeby zapisać obserwacje i testy akceptacyjne.
- Uruchom [opcjonalne testy Playwright i axe](scripts/README.md) na danych syntetycznych. Obejmują jedno- i wieloetapowe przepływy lokalne z opcjonalnymi testami ponowienia, ponownego wysłania, nieudanego ładowania, klawisza Enter i regionu live statusu, zapisują statyczny report.html i wyjaśniają ważony wynik oraz pokrycie.
- Zanim uznasz poprawkę za gotową, przejdź listę kontrolną z [Jak zawodzą pierwsze poprawki](skills/neuroscience-design/references/fix-pitfalls.md).
- Przeczytaj [przykład z punktacją](skills/neuroscience-design/examples/scored-save-flow.md), żeby zobaczyć pokrycie, nieprzetestowane kontrole i krytyczne ustalenia podane obok wyniku.
- Porównaj zachowanie agenta na [100 scenariuszach ocenianych przez człowieka](evals/README.md). Opcjonalna wstępna ocena przez LLM (`npm run judge`, wymaga `ANTHROPIC_API_KEY`) wysyła treść scenariuszy, kryteria i tekst odpowiedzi do API Anthropic. Źródłem prawdy pozostaje ocena człowieka. GitHub Actions uruchamia automatyczne testy fixture i logiki przy każdym pushu i pull requeście.

## Licencja

[MIT](LICENSE)
