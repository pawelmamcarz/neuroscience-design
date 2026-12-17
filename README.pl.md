# Neuroscience Design

**Checkout przeszedł wszystkie testy. Dlaczego klient kliknął „Zapłać” dwa razy?**

Prześledź zadanie od pierwszego kliknięcia do potwierdzonego wyniku. Neuroscience Design 2.2.2 daje agentom kodującym 30 heurystyk projektowych inspirowanych badaniami, 21 playbooków produktowych, przykładowe przeglądy i opcjonalne testy w przeglądarce.

[Przeczytaj skill](SKILL.md) · [English](README.md) · [Wypróbuj przegląd](#wypróbuj-przegląd) · [Zobacz przykład](#jeden-przycisk-trzy-stany)

Skill i materiały źródłowe są po angielsku. Agent odpowiada w języku użytkownika.

## Jeden przycisk, trzy stany

Kupujący klika **Zapłać 42 zł**. Przycisk szarzeje. Trzy sekundy później zrywa się połączenie. Co powinien pokazać ekran?

| Co wie aplikacja | Co widzi kupujący | Co sprawdzić |
| --- | --- | --- |
| Żądanie zostało wysłane | **Wysyłanie płatności…** z widocznym komunikatem o stanie | Drugie kliknięcie nie wysyła drugiego żądania. Technologia asystująca ogłasza zmianę. |
| Odpowiedź zaginęła | **Stan płatności nieznany.** · Sprawdź stan | Ponowne otwarcie aplikacji odzyskuje tę samą próbę płatności. Wibracja sukcesu jeszcze się nie odtwarza. |
| Serwer potwierdza płatność | **Zapłacono 42 zł** · Zobacz paragon | Kwota i paragon zgadzają się z transakcją. Potwierdzenie zapłaty jest zrozumiałe przy wyłączonym dźwięku i wibracjach. |

Krótszy spinner nadal zostawiłby kupującego w niepewności. Decyzja projektowa dotyczy tego, które fakty interfejs może obiecać na każdym kroku.

## Instalacja

### Claude Code

Zainstaluj plugin z tego repozytorium. Forma jednokrokowa wymaga Claude Code 2.1.275 lub nowszego.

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

Jeśli wolisz używać samego skilla na macOS lub Linuksie, pomiń instalację pluginu i wykonaj poniższe polecenia. Git pobierze do katalogu skilla tylko wybrane pliki. Dzięki temu w menu Codexa zobaczysz jeden wpis.

```sh
dir="$HOME/.codex/skills/neuroscience-design"
mkdir -p "$HOME/.codex/skills"
git clone --sparse https://github.com/pawelmamcarz/neuroscience-design.git "$dir"
git -C "$dir" sparse-checkout set --no-cone \
  '/SKILL.md' '/agents/' '/assets/' '/patterns/' '/examples/' '/references/' \
  '/scripts/' '/evals/' '/package*.json' '/LICENSE' '/.gitignore'
```

Jeśli masz już klon repozytorium w tym katalogu, zabezpiecz lokalne zmiany i pomiń wiersz z `git clone`. Wykonaj pozostałe polecenia, a następnie zaktualizuj skill przez `git -C "$dir" pull --ff-only`. W nowej sesji wywołaj `$neuroscience-design`.

### Grok Build CLI

Przed nadaniem zaufania sprawdź [manifest](plugin.json) i [komendy](commands/). Następnie zainstaluj plugin w [Grok CLI](https://github.com/xai-org/grok-build/blob/main/crates/codegen/xai-grok-pager/docs/user-guide/09-plugins.md).

```sh
grok plugin install pawelmamcarz/neuroscience-design --trust
grok plugin details neuroscience-design
```

W nowej sesji wpisz `/neuroscience-design` albo wybierz tryb, np. `/neuroscience-design:audit sprawdź, jak kupiec porównuje ceny i terminy dostaw`.

### Inni asystenci

Dołącz [SKILL.md](SKILL.md) i odpowiednie podlinkowane przewodniki do swoich zrzutów ekranu, kodu lub nagrania. Przeglądy w Markdownie nie wymagają środowiska uruchomieniowego ani klucza API.

## Wypróbuj przegląd

```text
Użyj $neuroscience-design, żeby przejrzeć przepływ od kliknięcia Zapisz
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

Masz przykład „przed i po”? [Otwórz zgłoszenie](https://github.com/pawelmamcarz/neuroscience-design/issues) z zadaniem, tarciem i tym, co się zmieniło. Szczególnie przydatny jest przypadek, w którym rekomendacja zawiodła. Używaj fikcyjnych danych i usuń prywatne szczegóły. Format, zasady zgłaszania i zasady prywatności znajdziesz w [przykładach](examples/README.md).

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

[Skill](SKILL.md) kieruje do przewodników o poznaniu, uwadze, informacji zwrotnej, dostępności, AI, instrumentacji i wzorcach zwodniczych oraz do playbooków: checkout, formularze, kreatory, onboarding, ustawienia, uprawnienia i zgody, wyszukiwanie i filtrowanie, tabele danych, dashboardy, ERP, powiadomienia, stany puste i błędy, offline i synchronizacja, mobile, interfejsy AI, interfejsy głosowe i konwersacyjne, tekst dwukierunkowy, współedycja, odzyskanie konta, zlecenia leków i okna przestrzenne. Ograniczenia dowodów opisują [uwagi o źródłach](references/scientific-sources.md).

## Zweryfikuj zmianę

- Użyj [szablonu przeglądu](assets/audit-template.md), żeby zapisać obserwacje i testy akceptacyjne.
- Uruchom [opcjonalne testy Playwright i axe](scripts/README.md) na danych syntetycznych. Obejmują jedno- i wieloetapowe przepływy lokalne, zapisują statyczny report.html i wyjaśniają ważony wynik oraz pokrycie.
- Przeczytaj [przykład z punktacją](examples/scored-save-flow.md), żeby zobaczyć pokrycie, nieprzetestowane kontrole i krytyczne ustalenia podane obok wyniku.
- Porównaj zachowanie agenta na [62 scenariuszach ocenianych przez człowieka](evals/README.md). Opcjonalna wstępna ocena przez LLM (`npm run judge`, wymaga `ANTHROPIC_API_KEY`) wysyła treść scenariuszy, kryteria i tekst odpowiedzi do API Anthropic. Źródłem prawdy pozostaje ocena człowieka. GitHub Actions uruchamia automatyczne testy fixture i logiki przy każdym pushu i pull requeście.

## Licencja

[MIT](LICENSE)
