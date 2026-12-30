# MitSamtykke 11.0 – testplan

## Versions- og regressionskontrol
- Kontrollér at 11.0 vises i sidens titel, bundtekst, manifest, dataeksport, historikeksport og udskriftsdokument.
- Kontrollér at service worker bruger en ny cacheversion.
- Test på computer og telefon efter en hård genindlæsning.
- Kontrollér at profil, grænser, invitationer, arkiv, Intimt 18+, dataeksport og lokal sletning fortsat fungerer som før.

## Sikkerhedsforståelse i den nuværende prototype
- Bekræft at Data & privatliv fortsat forklarer lokal lagring og begrænsninger.
- Brug kun opdigtede data.
- Del ikke invitationslinks med følsomt indhold.
- Behandl ikke demo-historik eller udskrifter som juridisk dokumentation.

## Før en rigtig backend må aktiveres
- Test to separate testkonti og to browsere/enheder.
- Test alle adgangsregler både med tilladte og afviste handlinger.
- Test at invitation ikke giver adgang før modtagerens identifikation og aktive valg.
- Test at afvisning og tilbagekaldelse registreres uden at overskrive tidligere hændelser.
- Test udløb, genbrug af invitationstoken, brute-force-begrænsning, sessionsudløb og kontogendannelse.
- Test eksport, sletning, backup-retention og gendannelse.
- Få uafhængig sikkerhedsgennemgang før pilot.
