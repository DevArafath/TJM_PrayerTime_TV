// Default settings. You can edit this file, or use admin.html and download a new copy.
window.PRAYER_SETTINGS = {
  "mosqueName": "Thaqwa Jummah Masjid",
  "hijriAdjustment": 0,
  "hijriDayChangesAtMaghrib": true,
  "hour12": true,
  "iqamahGapMinutes": { "fajr": 25, "dhuhr": 10, "asr": 10, "maghrib": 10, "isha": 10 },
  "jumuahIqamahGapMinutes": 40,

  "ramadan": {
    "mode": "auto",                      // auto | on | off
    "iqamahGapMinutes": { "fajr": 15, "maghrib": 20 },
    "ishaIqamahTime": "8:00 PM",
    "tarawihEnabled": true,
    "tarawihTime": "8:15 PM"
  },

  "eid": {
    "mode": "auto",                      // auto | on | off
    "name": "Eid Prayer",
    "times": [
      { "label": "Ladies", "time": "6:30 AM" },
      { "label": "Gents",  "time": "7:00 AM" }
    ]
  },

  "names": { "fajr": "Fajr", "sunrise": "Sunrise", "dhuhr": "Luhr", "asr": "Asr", "maghrib": "Maghrib", "isha": "Isha", "jumuah": "Jumu'ah", "tarawih": "Tarawih Prayer" },

  "announceSeconds": 30,                 // full-screen Iqamah message duration
  "salahMinutes": 12,                    // quiet screen after Iqamah
  "reminderSeconds": 20,
  "announcement": "",                    // if filled, shown instead of the reminders
  "reminders": [
    "Please switch off your mobile phones before entering the prayer hall.",
    "Straighten the rows and fill the gaps; it is part of perfecting the prayer.",
    "The most beloved deeds to Allah are the most consistent, even if small.",
    "O you who believe, remember Allah with much remembrance. (Qur'an 33:41)",
    "The best of you are those who learn the Qur'an and teach it."
  ]
};
