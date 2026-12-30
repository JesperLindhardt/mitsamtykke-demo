# MitSamtykke 11.0 – teknisk grundstruktur

## Formål
11.0 er et forberedende trin fra lokal browserprototype mod en rigtig flerbruger-tjeneste. Den eksisterende demo er bevaret. Der er **ikke** tilføjet serverlogin, cloud-database eller synkronisering i denne version.

## Nuværende status – vigtigt
- Appen gemmer fortsat data i `localStorage` på den enkelte enhed.
- GitHub Pages leverer statiske filer; det er ikke en sikker backend.
- Invitationer, svar, historik og QR-flow er fortsat demo-funktioner og deles ikke sikkert mellem brugere/enheder.
- Historik og JSON-eksport er ikke manipulationssikre og må ikke bruges som juridisk bevis.
- Brug fortsat kun opdigtede testdata. Indtast ikke CPR-numre, rigtige intime oplysninger eller andre følsomme personoplysninger.

## Foreslået målarkitektur

1. **Klient** – den nuværende webapp/PWA. Klienten viser data og sender forespørgsler; den må aldrig selv afgøre, hvem der har adgang.
2. **Autentifikation** – en etableret identitets-/auth-tjeneste med e-mailbekræftelse, sikre sessionscookies/tokenhåndtering, mulighed for MFA og kontogendannelse.
3. **Backend/API** – validerer alle handlinger på serveren, håndhæver roller og ejerskab, opretter hændelser og sender invitationer/notifikationer.
4. **Database** – central relationsdatabase med eksplicit ejerskab, parter, status og hændelser. Klienten må aldrig have database-adgang med en privilegeret nøgle.
5. **Filopbevaring** – privat bucket til profilbilleder og eventuelle vedhæftninger; adgang via kortlivede, kontrollerede links. Undgå at gemme intime detaljer i filnavne eller URL'er.
6. **Drift** – krypteret transport, kryptering i hvile, hemmelighedshåndtering, sikkerhedskopier, overvågning, alarmer og dokumenteret beredskab.

### Anbefalet teknologispor til første rigtige backend
Supabase (PostgreSQL, Auth og privat Storage) er et realistisk første kandidatvalg til MitSamtykke, fordi appen allerede er en statisk webapp, og løsningen kan give database, login og adgangspolitikker samlet. Det er en **anbefaling – ikke en etableret eller tilsluttet tjeneste**. Før valg skal dataplacering, databehandleraftale, underdatabehandlere, slette-/backupadfærd, sikkerhed og omkostninger undersøges. Alternativer kan vurderes, før der oprettes produktionsdata.

## Foreslåede datadomæner

- `user_accounts`: auth-identitet og kontostatus. Adgangskoder håndteres kun af auth-leverandøren – aldrig i MitSamtykkes egne tabeller.
- `profiles`: privat- eller organisationsprofil, ejer, profiltype, synlighedsindstillinger og tidsstempler. Civilstand og profilbillede er selvoplyste metadata, ikke verificerede fakta.
- `profile_memberships`: organisations-/teammedlemskab med eksplicit rolle og begrænsede rettigheder.
- `boundary_sets`: brugerens almindelige/intime grænser, særskilt fra samtykkeindhold. Intime grænser må kun være tilgængelige for den rette kontoejer og må ikke kunne tilgås af organisationsprofiler.
- `invitations`: tilfældigt, uforudsigeligt token (kun hash gemmes), udløbstid, formål, afsender, målmodtager hvis kendt og status. URL'en må ikke indeholde følsomme detaljer.
- `consents`: samtykkets parter, specifikke omfang, status, oprettelses- og udløbstid. Et samtykke må kun registreres efter en udtrykkelig handling fra den relevante bruger.
- `consent_events`: append-only hændelser med aktør, handling, server-tidsstempel og reference til samtykket. Historiske hændelser overskrives ikke.
- `attachments`: metadata og privat filreference; adgang kontrolleres server-side. Samtykke til én fil eller ét billede må ikke udvides til andre filer.
- `audit_events`: sikkerhedsrelevante hændelser som login, ændring af adgangsrettigheder, eksport og sletning. Log aldrig adgangskoder, tokens eller unødvendigt følsomt indhold.

## Adgangsregler, der skal være sande

1. En bruger kan kun læse og ændre egne profiler og grænser, medmindre en eksplicit, begrænset organisationsrolle giver adgang.
2. Organisationsmedlemskab giver aldrig adgang til Intimt 18+ eller private intime grænser.
3. En invitation er ikke et samtykke. Åbning, scanning eller fortsættelse er ikke accept.
4. Kun den tiltænkte modtager, efter sikker identifikation og aktivt valg, kan acceptere eller afvise sin del.
5. Et nej kræver ingen begrundelse. Tilbagekaldelse skal være let tilgængelig og registreres som en ny hændelse.
6. Hver forespørgsel kontrolleres på serveren. Skjulte knapper eller klientkode er ikke adgangskontrol.
7. Privilegerede servernøgler må aldrig sendes til browseren eller gemmes i GitHub-repositoriet.
8. Eksport, kontolukning og sletning skal omfatte relevante data, kopier og definerede backup-perioder – med tydelig information om eventuelle lovlige undtagelser.

## Sikker rækkefølge for implementering

**Fase A – beslutning og design**
- Godkend backendleverandør og dataplacering.
- Kortlæg data, formål, behandlingsgrundlag, roller, opbevaring og sletning.
- Udarbejd trusselsmodel og vurder behov for konsekvensanalyse (DPIA).
- Fastlæg kontogendannelse, MFA, sessionspolitik og beredskab.

**Fase B – isoleret udviklingsmiljø**
- Opret separat udviklingsprojekt uden rigtige persondata.
- Implementér auth og server-side adgangskontrol først.
- Test negative adgangstilfælde: bruger A må aldrig kunne hente bruger B's profiler, grænser, invitationer eller samtykker ved at ændre ID'er.
- Test organisationsroller og blokering af Intimt 18+ for organisationer.

**Fase C – kontrolleret datamigrering**
- Design frivillig eksport/import fra lokal prototype.
- Vis præcis hvilke data der flyttes; importer ikke automatisk gamle demo- eller testprofiler.
- Kontrollér dubletter, ejerforhold og fejl før endelig bekræftelse.

**Fase D – sikkerhedsgennemgang før pilot**
- Uafhængig penetrationstest og kodegennemgang.
- Gennemgå databehandleraftaler, privatlivstekst, cookie-/trackingvalg og beredskab.
- Først derefter en begrænset pilot med rigtige brugere og klare support-/sletteprocedurer.

## Ikke mål for 11.0
Denne version opretter ikke et backend-projekt, ændrer ikke dataformatet i browseren og flytter ikke brugerdata. Den må ikke omtales som sikker cloudløsning eller produktionsklar tjeneste.
