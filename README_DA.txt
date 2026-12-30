MitSamtykke 11.1 – teknisk grundstruktur og forberedelse

Bygger videre på den testede MitSamtykke 10.5.

Nyt i 10.8:
- Hver ny demoanmodning får en unik reference med ekstra tilfældig del, så samtidige oprettelser ikke så let får samme ID.
- Det oprindelige aftaleindhold gemmes som et struktureret snapshot ved oprettelsen: reference, tidspunkt, profilreference, modtager, metode, type, beskrivelse, betingelser, gyldighed og delte grænser.
- Arkivet har en særskilt fold-ud-visning af det oprindelige aftaleindhold. Det er adskilt fra senere status/hændelser.
- Hændelsesloggen gemmer også hændelsestype, status på tidspunktet, reference og en lokal demo-aktør.
- Svar, tilbagekaldelse, udløb og forslag/accept af ændret gyldighed registreres med tydeligere hændelsesmetadata og tidsstempler.
- JSON-eksport af historikken omfatter nu samtlige demo-poster, oprindeligt snapshot og hændelseslog – ikke kun en flad liste over hændelser.
- Udskriftsdokumentet viser version 10.8.
- App- og service worker-cache er versionsopdateret.

Bevarede funktioner:
Privat- og virksomhedsprofiler, profilskift, almindelige samtykker, Intimt 18+, grænser og præferenceafkrydsninger, demo-profilerne Sofie og Mikkel, arkiv, søgning, deling/team, organisationer, SOS, profiladvarsler fra 10.5 og navigationen fra 10.4.1.

Vigtigt:
Dette er fortsat en lokal browserprototype. Snapshot og historik kan ikke betragtes som manipulationssikker eller juridisk dokumentation. Data deles ikke mellem enheder og er ikke beskyttet af serverbaseret adgangskontrol. MitID, sikker serverlogin, rigtige invitationer, fælles organisationsdata og reelle notifikationer er ikke implementeret. Brug kun opdigtede testdata – ikke rigtige eller følsomme samtykker.

Testforslag:
1. Opret et almindeligt demo-samtykke, og kontrollér reference og oprettelseshistorik i arkivet.
2. Åbn “Se oprindeligt aftaleindhold” og kontrollér modtager, type, beskrivelse, betingelser og gyldighed.
3. Simulér modtagers accept eller afvisning; kontrollér at hændelsen og status vises i loggen.
4. Tilbagekald en accepteret demo-aftale; kontrollér at tilbagekaldelsen tilføjes uden at overskrive det oprindelige snapshot.
5. Foreslå en ændret gyldighed og simulér accept; kontrollér at ændringshændelser vises.
6. Udskriv/gem PDF og eksportér JSON-historikken; kontrollér at reference og oprindeligt indhold er med.
7. Test både computer og telefon, og genindlæs med Ctrl+F5 hvis browseren viser gammel kode.

Teknisk kontrol udført:
- JavaScript syntakstjek med node --check.
- ZIP-struktur og filintegritet kontrolleret.
- Ingen fuld browser-/mobiltest udført af assistenten; brugerens test er nødvendig.


MIT SAMTYKKE 10.8 – INVITATIONER OG DELING
- Invitationssiden er nu synlig direkte i hovedmenuen som “Invitationer”.
- Knapperne og vejledningen viser tydeligt rækkefølgen: opret invitation, kopiér link, del link.
- Invitationslink indeholder en læsbar invitationsvisning med afsendernavn, valgfri modtager og formål.
- QR-kode kan bruges til at åbne samme invitationslink.
- Modtageren kan afvise eller fortsætte uden at afvisning kræver en begrundelse.
- At åbne eller fortsætte fra invitationen er ikke accept af samtykke.
- VIGTIGT: Dette er stadig en lokal prototype. Der er ingen server, login-baseret modtageridentifikation, fælles database eller tilbagemelding til afsenderen. Modtagerens afvisning er kun lokal på den enhed. Linkets indhold er ikke krypteret; del aldrig følsomme oplysninger i invitationsformålet. QR-koden genereres via en ekstern QR-tjeneste.


10.8: Invitationer er flyttet frem i hovedmenuen og fremhævet på forsiden med både en genvejsknap og et særskilt kort. Deling og QR-kode fungerer fortsat som lokal demo; invitationer synkroniseres ikke via en server.


MIT SAMTYKKE 10.9 – DATA & PRIVATLIV
- Nyt menupunkt under “Min profil & tryghed”: Data & privatliv.
- Brugeren kan eksportere alle lokale MitSamtykke-data (localStorage-nøgler med ms-præfiks) til JSON.
- Brugeren kan slette lokale MitSamtykke-data fra den aktuelle browser/enhed efter en tydelig bekræftelse.
- Sletning fjerner ikke data på andre enheder og er ikke en serverbaseret kontosletning.
- Siden forklarer tydeligt lokal lagring og anbefaler kun opdigtede testdata.
- Cacheversion opdateret til 10.9.

Teknisk kontrol: JavaScript-syntaks og ZIP-integritet kontrolleret. Ingen fuld browsertest udført.


MIT SAMTYKKE 10.10 – VERSIONSOPRYDNING
- Versionsnummeret er nu ens i sidens titel, manifest, bundtekst, dataeksport, historikeksport og nye aftalesnapshots.
- Rettet ældre synlige 10.6-versionshenvisninger i brugerfladen.
- Service worker-cache og app.js-cacheparameter er opdateret for at mindske risikoen for, at browseren viser ældre filer.
- Ingen samtykke- eller profildata slettes eller ændres af versionsoprydningen.

Næste tekniske fase: forberedelse af en rigtig serverløsning. Den kræver valg og opsætning af backend, sikker autentifikation, serverbaseret adgangskontrol, kryptering, backup, logning og databeskyttelsesgennemgang. 10.10 er fortsat en lokal prototype og implementerer ikke disse serverfunktioner.

Teknisk kontrol: JavaScript-syntaks og ZIP-integritet kontrolleret. Ingen fuld browser-/mobiltest udført af assistenten.


MIT SAMTYKKE 11.1 – TEKNISK GRUNDSTRUKTUR
- Versionsnummeret er opdateret konsekvent til 11.1 i brugerflade, manifest, eksport, udskrift og service worker-cache.
- Tilføjet TEKNISK_GRUNDSTRUKTUR_11.1_DA.md med anbefalet målarkitektur, datadomæner, adgangsprincipper og implementeringsfaser.
- Tilføjet TESTPLAN_11.1_DA.md med regressionstest og sikkerhedskrav før en backendpilot.
- Anbefalet kandidatspor: Supabase (PostgreSQL, Auth og privat Storage), men ingen tjeneste er oprettet eller tilsluttet.
- Den eksisterende app er fortsat en lokal browserprototype. Ingen serverlogin, central database, synkronisering eller serverbaseret adgangskontrol er implementeret.
- Ingen lokale brugerdata migreres eller slettes af denne version.

Teknisk kontrol: JavaScript-syntaks, versionshenvisninger, manifest-JSON og ZIP-integritet kontrolleres. Ingen fuld browser-/mobiltest eller sikkerhedstest er udført.


MIT SAMTYKKE 11.1 – FØRSTE BACKENDTRIN (UDVIKLING)
- Versionsnummer opdateret til 11.1 i titel, bundtekst, manifest, eksport og service worker-cache.
- Tilføjet `supabase/001_profiles_dev.sql`: en minimal udviklingstabel til kontoejerens visningsnavn/profiltype med RLS-politikker, der begrænser adgang til egen række.
- Tilføjet `SUPABASE_OPSTART_11.1_DA.md` med trin til separat udviklingsprojekt og test af to brugeres adgangsisolering.
- Ingen Supabase-instans er oprettet eller tilsluttet af denne ZIP. Ingen loginformular, cloud-synkronisering eller datamigrering er implementeret.
- Ingen grænser, civilstand, billeder, invitationer eller samtykker gemmes i backend i dette trin.
- Brug kun opdigtede testkonti og testdata. Kør SQL kun i et separat udviklingsprojekt.
- Secret/service-role-nøgler må aldrig lægges i browserkode eller GitHub.

Teknisk kontrol: JavaScript-syntaks, manifest-JSON, versionshenvisninger og ZIP-integritet kontrolleres. SQL er gennemgået statisk, men ikke kørt mod en Supabase-instans. Ingen browser-, integration- eller penetrationstest udført.
