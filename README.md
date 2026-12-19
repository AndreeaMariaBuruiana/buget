# Buget

Web app pentru iPhone (PWA): cardul de pregătiri golit în fiecare luni (cheltuit, XTB, Tradeville în savings), cash-ul împărțit la început de lună pe facturi și borcane, cheltuieli, facturi, calendarul de ședințe și ținta de avere.

**Datele nu sunt în acest repository.** Stau doar pe telefon (localStorage). Aplicația pornește goală; datele se încarcă dintr-un fișier de backup (`.json`) importat pe telefon.

## Instalare pe iPhone
1. Deschizi adresa în **Safari**.
2. **Share → Add to Home Screen**.
3. La prima pornire: **Importă fișierul de date** (din Files / iCloud Drive).

## Bine de știut
- Fă din când în când **Setări → Salvează backup**. Dacă ștergi aplicația de pe ecranul principal, iOS îi șterge și datele.
- După o actualizare, aplicația o folosește de la următoarea pornire. Dacă se schimbă lista de fișiere, actualizează `APP_FILES` și `CACHE` din `sw.js`.
