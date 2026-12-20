THAQWA MASJID - PRAYER TIME TV DISPLAY
======================================

FILES
-----
index.html         Main display page
styles.css         Visual design and responsive layout
prayer-times.js    Your annual daily prayer timetable (MM-DD keys)
settings.js        Mosque name, iqamah gaps, Ramadan/Eid settings
app.js             Clock, countdown calculations and display logic

HOW TO USE
----------
1. Keep all five files in the same folder.
2. Open index.html in a modern browser, or host the folder on your web server.
3. For a mosque TV, use the browser's full-screen mode (F11 on most desktop browsers).
4. Keep the computer/TV device clock and timezone correctly set to Asia/Colombo.
5. Add all dates to prayer-times.js. The sample file currently contains only January 1-5
   from the example supplied, so other dates will show a timetable-missing message.
6. Edit settings.js to change the mosque name, iqamah intervals, Jumu'ah interval,
   Ramadan overrides, Eid prayer times and displayed prayer names.

IMPORTANT NOTES
---------------
- Prayer times are read by MM-DD, so the same timetable repeats every year.
- Iqamah time is calculated as Azan time + the configured gap.
- On Fridays, Dhuhr's normal gap is replaced by jumuahIqamahGapMinutes.
- During Ramadan, the configured Fajr/Maghrib gaps override normal gaps, and the
  configured Isha iqamah time is used.
- Ramadan/Eid automatic detection uses the browser's Islamic Umm al-Qura calendar.
  Local moon-sighting dates can differ. For exact local dates, set mode to "on" or "off"
  manually as needed.
- Hijri adjustment changes the displayed Hijri date and the automatic Ramadan/Eid
  detection date. It does not change Gregorian prayer-time lookup.
- Sunrise is displayed but does not have an iqamah countdown.
- For reliable offline use, replace the Google Fonts import in styles.css with local
  font files or remove the import. The layout itself does not require internet access.
- The sample prayer-times.js is intentionally incomplete because only five dates
  were included in the request. Add the remaining daily records before deployment.
