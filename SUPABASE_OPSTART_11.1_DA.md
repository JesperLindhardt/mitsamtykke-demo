# MitSamtykke 11.1 – første backendtrin (udvikling)

## Hvad denne version gør
11.1 opretter **ikke** automatisk en backend og ændrer ikke den eksisterende demo til cloud-app. Den tilføjer et begrænset, gennemgåeligt SQL-grundlag og en opsætningsvejledning til et separat Supabase-udviklingsprojekt. Den nuværende app fungerer fortsat lokalt som før.

## Før du begynder
- Brug kun et separat udviklingsprojekt og opdigtede testdata.
- Vælg en datacenterregion i EØS, hvis den er tilgængelig og passer til den senere data- og leverandørvurdering. Regionvalg alene gør ikke løsningen GDPR-compliant.
- Gennemgå Supabase' databehandleraftale, underdatabehandlere, backup/sletning, sikkerhed og vilkår, før personoplysninger behandles.
- Slå e-mailbekræftelse til i Auth under udvikling. Begræns tilladte redirect-URL'er til de domæner, der faktisk bruges.

## Trin 1 – opret udviklingsprojekt
1. Opret et Supabase-projekt fra din egen konto.
2. Notér projektets Project URL og **Publishable key** fra projektets API/Connect-indstillinger.
3. Del aldrig en Secret key eller tidligere service-role key. De må kun bruges på en kontrolleret server og må aldrig ind i GitHub eller browserkode.
4. Aktivér e-mailbekræftelse, og indstil Site URL/Redirect URLs til dit udviklingsdomæne.

## Trin 2 – opret den første tabel
1. Åbn SQL Editor i Supabase-projektet.
2. Åbn filen `supabase/001_profiles_dev.sql` fra denne ZIP.
3. Gennemlæs den, og kør den i udviklingsprojektet.
4. Kontrollér under Table Editor, at `ms_profiles` findes, og at RLS er aktiveret.

Tabellen indeholder kun `user_id`, `display_name`, `profile_kind` og tidsstempler. RLS-politikkerne begrænser hver bruger til sin egen række. Anonyme brugere får ingen tabeladgang.

## Trin 3 – test adgangsisolering (uden appintegration)
- Opret to testbrugere med forskellige e-mailadresser.
- Bekræft begge e-mailadresser.
- Test med bruger A, at A kan indsætte og læse sin egen profil.
- Log ud og ind som bruger B. B må ikke kunne læse, ændre eller slette A's række – heller ikke hvis A's `user_id` kendes.
- Test også, at en ikke-logget besøgende ikke kan læse tabellen.

Hvis en test ikke består, skal integrationen standses, indtil RLS og grants er rettet.

## Hvad vi bevidst IKKE gør i 11.1
- Ingen loginformular i den eksisterende app endnu.
- Ingen synkronisering eller migrering af lokal browserdata.
- Ingen lagring af almindelige/intime grænser, civilstand, fotos, invitationer eller samtykker i skyen.
- Ingen organisationsteams eller delte roller.
- Ingen rigtige brugere eller følsomme oplysninger.

Det er bevidst: Først skal projekt, identitetsflow og adgangsisolering testes uafhængigt. Derefter kan vi forbinde login til appen og først senere designe følsomme datatabeller med særskilt trusselsmodel og sikkerhedstest.

## Næste trin
Når Supabase-udviklingsprojektet er oprettet, og de to testbrugeres adgangsisolering er kontrolleret, kan næste version tilføje en separat login-/registreringsside, der bruger Supabase Auth. Supabase' Publishable key kan bruges i browseren sammen med korrekt RLS; Secret/service-role-nøgler må aldrig sendes til browseren.

## Officiel dokumentation
- Supabase initialisering: https://supabase.com/docs/reference/javascript/initializing
- Opret bruger: https://supabase.com/docs/reference/javascript/auth-signup
- Log ind: https://supabase.com/docs/reference/javascript/auth-signinwithpassword
- Sikkerhed og RLS: https://supabase.com/docs/guides/database/secure-data
- API-nøgler: https://supabase.com/docs/guides/getting-started/api-keys
