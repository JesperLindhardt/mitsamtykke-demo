MIT SAMTYKKE 9.0 – TESTPROTOTYPE

VIDEREFØRT FRA 8.3
- Eksisterende sider, navigation, almindelige samtykker, Intimt 18+, Mine grænser, arkiv, SOS og organisationsområde er bevaret i denne prototype.
- Eksisterende lokale data-nøgler er bevaret, så samme browserprofil kan fortsætte med tidligere 8.3-demodata.

NYT I 9.0
- Profilen har et civilstandsfelt: Ugift / Single, Gift, Registreret partner, Samlevende eller Ønsker ikke at oplyse.
- Civilstand er selvoplyst. Den er ikke verificeret og kan være forkert.
- Ved afsendelse af et intimt samtykke vises en bekræftelsesdialog, hvis afsenderens profil er Gift, Registreret partner eller Samlevende.
- Før modtageren ser indholdet af en intim anmodning, vises afsenderens selvoplyste civilstand eller beskeden: "Denne bruger har ikke oplyst sin civilstand."
- Modtageren kan vælge at åbne anmodningen eller sige nej tak.
- Lokalt demoarkiv gemmer afsenderens civilstandsoplysning, om advarslen blev bekræftet, og tidspunktet hvor modtageren valgte at åbne oplysningen/anmodningen.

TEST
1. Upload alle filer fra ZIP-filen til roden af dit GitHub-repository og vælg Commit changes.
2. Åbn appen og gå til Min profil. Udfyld navn og bruger-ID, vælg fx "Gift", og gem profilen.
3. Gå til Intimt 18+, bekræft 18+-demofeltet, udfyld en demo-modtager, vælg mindst ét aftalepunkt og markér frivillighed.
4. Tryk Opret intim demo-anmodning. Bekræftelsesdialogen for civilstand skal vises. Vælg Ja.
5. Modtagerens visning skal først vise civilstandsoplysningen. Vælg "Ja, vis samtykket" for at se detaljerne.
6. Gentag med "Ønsker ikke at oplyse" eller tom civilstand. Modtageren skal se "Denne bruger har ikke oplyst sin civilstand."
7. Test også "Ugift / Single": afsenderadvarslen vises ikke, men modtageren får oplysningen som selvoplyst.
8. Test almindelige samtykker og de øvrige eksisterende sider for at kontrollere, at 8.3-funktionerne fortsat virker.

VIGTIGE BEGRÆNSNINGER
Dette er fortsat kun en frontend-testprototype. Data gemmes lokalt i browseren. Der er ingen synkronisering mellem personer/enheder, sikker backend, rigtig modtager-notifikation, MitID-integration, reel identitets- eller alderskontrol eller manipulationssikker hændelseslog.
Modtagerens forvisning er derfor kun en lokal demonstration. Den sender ikke oplysninger sikkert til en anden person.
Profilverificering og aldersverificering er ikke implementeret; profilen viser fortsat, at oplysningerne ikke er verificeret.
En lokal registrering er ikke juridisk dokumentation eller garanti for bevisværdi. Et tryk på "Ja" er ikke i sig selv bevis for utroskab, juridisk gyldigt samtykke eller samtykke til seksuel aktivitet.
Brug kun opdigtede testoplysninger. Indtast ikke CPR-numre, følsomme oplysninger eller rigtige intime aftaler.

FØR EN RIGTIG LANCERING
Der skal udvikles en sikker backend med separate konti, server-side adgangskontrol, sikker modtagerlevering, autentificering, alderssikring, dataminimering, slette- og opbevaringsfrister samt en sikker og dokumenteret hændelseslog.
Civilstandsoplysninger og oplysninger knyttet til Intimt 18+ kræver en konkret GDPR-vurdering, herunder vurdering af behandlingsgrundlag og eventuel behandling af særlige kategorier af personoplysninger. Få juridisk og sikkerhedsfaglig rådgivning før reel brug.
Identitetskontrol, MitID, civilstandsverificering og aldersverificering er ikke inkluderet i denne version.


MITsamtykke 9.0.1 – sikker navigation
- Appens Tilbage-knap fra Intimt 18+ og anmodningsvisningen går nu til forsiden.
- Når Intimt 18+ åbnes igen, starter området forfra ved aldersbekræftelsen.
- En tidligere aktiv anmodning genåbnes ikke via appens interne tilbage-/frem-navigation.
- Dette er fortsat en lokal frontend-prototype; det er ikke en erstatning for serverbaseret adgangskontrol.


MitSamtykke 9.2 – navigation og slutdato
- Browser-/telefonens tilbage-navigation fra den oprettede samtykkevisning føres til forsiden og genåbner ikke den tidligere anmodning via appens visning.
- "Angivet slutdato" viser nu et datofelt i almindeligt samtykke, Intimt 18+ og organisationsanmodninger.
- Slutdato er påkrævet, når denne mulighed vælges, og datoer før dags dato afvises.
- Stadig en lokal frontend-prototype; sikker serverbaseret adgangskontrol og dokumentation kræver backend.
