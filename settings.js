/*
  MOSQUE DISPLAY SETTINGS
  Edit this file to change mosque details and iqamah intervals.
  Times use 12-hour format (e.g. "8:00 PM") or 24-hour format ("20:00").
*/
const MOSQUE_SETTINGS = {
  mosqueName: "Thaqwa Jummah Masjid",
  hijriAdjustment: 0,
  hijriDayChangesAtMaghrib: true,
  hour12: true,

  // Minutes added to each Azan time to calculate Iqamah.
  iqamahGapMinutes: {
    fajr: 25,
    dhuhr: 10,
    asr: 10,
    maghrib: 10,
    isha: 10
  },

  // Used instead of the normal Dhuhr interval on Fridays.
  jumuahIqamahGapMinutes: 40,

  ramadan: {
    // "auto" detects Ramadan using the browser's Hijri calendar.
    // You can also use "on" or "off".
    mode: "auto",
    iqamahGapMinutes: { fajr: 15, maghrib: 20 },
    ishaIqamahTime: "8:00 PM",
    tarawihEnabled: true,
    tarawihTime: "8:15 PM"
  },

  eid: {
    // "auto" displays the Eid schedule on 1 Shawwal and 10 Dhul Hijjah.
    // Set mode to "on" to display it manually, or "off" to disable it.
    mode: "auto",
    name: "Eid Prayer",
    times: [
      { label: "Ladies", time: "6:30 AM" },
      { label: "Gents", time: "7:00 AM" }
    ]
  },

  names: {
    fajr: "Fajr",
    sunrise: "Sunrise",
    dhuhr: "Dhuhr",
    asr: "Asr",
    maghrib: "Maghrib",
    isha: "Isha",
    jumuah: "Jumu'ah",
    tarawih: "Tarawih Prayer"
  },

  footerMessage: "Please keep your mobile phones silent inside the Masjid"
};
