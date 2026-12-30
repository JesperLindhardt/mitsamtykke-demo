MitSamtykke 11.2 – første Supabase-login (test)

VIGTIGT
- Brug kun opdigtede testkonti og testoplysninger.
- Supabase Publishable key er offentlig og ligger i supabase-config.js.
- Ingen Secret key/service_role key må placeres i filer, GitHub eller browseren.
- Denne version synkroniserer IKKE lokale profiler, grænser, billeder, civilstand, aftaler eller intime oplysninger.
- Login er en teknisk test, ikke en produktionsklar sikkerhedsgodkendelse.

FØR DU TESTER
1. I Supabase åbner du SQL Editor → New query.
2. Åbn filen supabase/001_profiles_dev.sql fra ZIP-filen.
3. Kopiér hele SQL-indholdet ind i SQL Editor og tryk Run.
4. Kontroller, at tabellen public.ms_profiles er oprettet.
5. I Supabase: Authentication → URL Configuration. Sæt Site URL til din GitHub Pages-adresse (uden #/sti til en underside), og tilføj samme adresse under Redirect URLs hvis nødvendigt.
6. Authentication → Providers → Email: behold e-mailbekræftelse slået til.
7. Upload hele MitSamtykke-mappen til GitHub, og åbn appen.
8. Gå til Min profil & tryghed → Min profil. Nederst i toppen af profilsiden findes Supabase – testlogin.
9. Opret en testkonto med en e-mailadresse, du kan modtage testmail på, og en unik adgangskode. Del aldrig adgangskoden. Bekræft e-mailen, og log ind.

OM TABELLEN
SQL-scriptet opretter ms_profiles med user_id, display_name og profile_kind samt RLS-politikker, så en indlogget bruger kun kan læse/ændre sin egen række. Login-panelet opretter ikke automatisk en profilrække endnu. Det er næste udviklingstrin efter at Auth er testet.

FEJLFINDING
- Hvis appen viser, at Supabase ikke kunne indlæses, kontrollér internetforbindelse og at CDN-scriptet ikke blokeres.
- Hvis sign-up siger, at e-mailen allerede findes, prøv Log ind.
- Hvis bekræftelseslinket åbner forkert adresse, kontrollér Site URL og Redirect URLs i Supabase.
- Hvis SQL giver fejl, stop og send fejlteksten (uden nøgler/adgangskoder).

Versionsnummer: 11.2
