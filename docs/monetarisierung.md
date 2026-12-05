# Monetarisierung – Stand und offene Punkte

Interne Notiz. Sie wird nicht auf der Website ausgeliefert.

## AdSense
- Publisher-ID: `ca-pub-9453281218636554`
  - steht als Standard in `lib/site.ts`
  - `ads.txt` und der Meta-Tag `google-adsense-account` werden beim Build erzeugt
- Offen: Prüfung durch Google abwarten. Danach in AdSense einen Anzeigenblock anlegen und seine ID als `NEXT_PUBLIC_ADSENSE_SLOT` setzen (bzw. in `lib/site.ts` eintragen).

## Awin (Affiliate-Netzwerk)
Das Konto ist angelegt. Benötigt werden die eigene Publisher-ID und je Programm die Advertiser-ID (`awinmid`).

Link-Format für Deeplinks:
`https://www.awin1.com/cread.php?awinmid=<ADVERTISER_ID>&awinaffid=<PUBLISHER_ID>&ued=<URL-kodierte Ziel-URL>`

| Programm | Zweck | Status |
|---|---|---|
| Trip.com EU | Hotels in der Nähe des Ziels | beworben bzw. bewerben |
| Ferienwohnungen DE | Ferienwohnungen | bewerben |
| tourist-online.de | Ferienwohnungen in Deutschland | bewerben |
| Jochen Schweizer | Erlebnisse, Tickets | merken, bewerben |
| Sixt | Mietwagen (Roadtrip-Planer) | beworben |
| Check24 | Mietwagen bzw. Vergleich | beworben |
| Fun-sport-vision | SUP/Wassersport (Badeseen-Atlas) | merken |
| Eurocamp | Camping (Badeseen-Atlas) | merken |

Nicht passend sind TUI, Robinson, TravelScout24, ab-in-den-urlaub, Nixwieweg und BestFewo: Pauschalreisen ins Ausland, schwache Zahlen oder sehr lange Auszahlungszeiten.

## Außerhalb von Awin
- **Booking.com:** nicht bei Awin. Prüfen, ob das eigene Partnerprogramm (Booking.com Affiliate Partner Programme) neue Seiten aufnimmt. Die Box „Übernachten in der Nähe“ unterstützt bereits die Booking-Partner-ID (`NEXT_PUBLIC_BOOKING_AID`).
- **Stay22:** Unterkunftskarte bzw. -links über mehrere Anbieter (u. a. Booking.com, Expedia). Gilt als einfach für neue Seiten.
- **GetYourGuide:** eigenes Partnerprogramm (partner.getyourguide.com)

## Später, ab mehr Besuchern
- Ezoic bzw. Mediavine/Raptive statt AdSense, ab etwa 10.000–50.000 Besuchern im Monat
- gesponserte Einträge oder Regionsseiten (Freizeitparks, Tourismusverbände)
- Newsletter „Ausflugstipp der Woche“
- digitale Produkte (PDF-Routen), Poster per Print-on-Demand
