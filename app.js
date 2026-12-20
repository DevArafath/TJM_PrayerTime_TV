(() => {
  "use strict";

  const prayerOrder = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"];
  const iqamaOrder = ["fajr", "dhuhr", "asr", "maghrib", "isha"];
  const $ = (id) => document.getElementById(id);
  const pad = (n) => String(n).padStart(2, "0");

  function dateKey(date) {
    return `${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  }

  function parseTime(value, date) {
    if (!value) return null;
    const match = String(value).trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
    if (!match) return null;
    let hours = Number(match[1]);
    const minutes = Number(match[2]);
    const suffix = (match[3] || "").toUpperCase();
    if (minutes > 59 || hours > 24) return null;
    if (suffix) {
      if (hours < 1 || hours > 12) return null;
      if (suffix === "AM" && hours === 12) hours = 0;
      if (suffix === "PM" && hours !== 12) hours += 12;
    }
    const result = new Date(date);
    result.setHours(hours, minutes, 0, 0);
    return result;
  }

  function addMinutes(date, minutes) {
    return new Date(date.getTime() + minutes * 60000);
  }

  function formatTime(date) {
    if (!date) return "--";
    return new Intl.DateTimeFormat(undefined, {
      hour: "numeric", minute: "2-digit", hour12: MOSQUE_SETTINGS.hour12
    }).format(date);
  }

  function formatCountdown(milliseconds) {
    const total = Math.max(0, Math.floor(milliseconds / 1000));
    const days = Math.floor(total / 86400);
    const hours = Math.floor((total % 86400) / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    const seconds = total % 60;
    return days > 0
      ? `${days}d ${pad(hours)}:${pad(minutes)}:${pad(seconds)}`
      : `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  }

  function getHijriParts(date) {
    try {
      const formatter = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {
        day: "numeric", month: "numeric", year: "numeric"
      });
      const parts = formatter.formatToParts(date);
      const get = (type) => Number(parts.find(p => p.type === type)?.value);
      return { day: get("day"), month: get("month"), year: get("year") };
    } catch (_) {
      return null;
    }
  }

  function shiftedHijriDate(date) {
    const shifted = new Date(date);
    shifted.setDate(shifted.getDate() + (Number(MOSQUE_SETTINGS.hijriAdjustment) || 0));
    return shifted;
  }

  function isRamadan(date) {
    const mode = MOSQUE_SETTINGS.ramadan?.mode || "off";
    if (mode === "on") return true;
    if (mode === "off") return false;
    return getHijriParts(shiftedHijriDate(date))?.month === 9;
  }

  function isEidDay(date) {
    const mode = MOSQUE_SETTINGS.eid?.mode || "off";
    if (mode === "off") return false;
    if (mode === "on") return true;
    const hijri = getHijriParts(shiftedHijriDate(date));
    return !!hijri && ((hijri.month === 10 && hijri.day === 1) ||
                       (hijri.month === 12 && hijri.day === 10));
  }

  function prayerDateTimes(date) {
    const source = PRAYER_DATA[dateKey(date)];
    if (!source) return null;
    const result = {};
    for (const key of prayerOrder) result[key] = parseTime(source[key], date);
    return result;
  }

  function getIqamaTime(prayer, date, times, ramadan) {
    if (prayer === "isha" && ramadan && MOSQUE_SETTINGS.ramadan.ishaIqamahTime) {
      return parseTime(MOSQUE_SETTINGS.ramadan.ishaIqamahTime, date);
    }
    let gap = Number(MOSQUE_SETTINGS.iqamahGapMinutes?.[prayer] || 0);
    if (ramadan && MOSQUE_SETTINGS.ramadan.iqamahGapMinutes?.[prayer] != null) {
      gap = Number(MOSQUE_SETTINGS.ramadan.iqamahGapMinutes[prayer]);
    }
    if (prayer === "dhuhr" && date.getDay() === 5) {
      gap = Number(MOSQUE_SETTINGS.jumuahIqamahGapMinutes ?? gap);
    }
    return times[prayer] ? addMinutes(times[prayer], gap) : null;
  }

  function buildEvents(now, type) {
    const events = [];
    // Look ahead two days so the countdown continues after the final prayer.
    for (let offset = 0; offset <= 2; offset++) {
      const date = new Date(now);
      date.setDate(date.getDate() + offset);
      const times = prayerDateTimes(date);
      if (!times) continue;
      const ramadan = isRamadan(date);
      const isFriday = date.getDay() === 5;
      const keys = type === "azan" ? prayerOrder.filter(k => k !== "sunrise") : iqamaOrder;

      for (const key of keys) {
        let eventTime;
        let eventName = MOSQUE_SETTINGS.names?.[key] || key;
        if (type === "azan") {
          eventTime = times[key];
        } else {
          eventTime = getIqamaTime(key, date, times, ramadan);
          if (key === "dhuhr" && isFriday) eventName = MOSQUE_SETTINGS.names?.jumuah || "Jumu'ah";
        }
        if (eventTime) events.push({ key, name: eventName, time: eventTime });
      }
    }
    return events.filter(event => event.time > now).sort((a, b) => a.time - b.time);
  }

  function renderClock(now) {
    $("liveClock").textContent = new Intl.DateTimeFormat(undefined, {
      hour: "numeric", minute: "2-digit", second: "2-digit",
      hour12: MOSQUE_SETTINGS.hour12
    }).format(now);

    $("gregorianDate").textContent = new Intl.DateTimeFormat(undefined, {
      weekday: "long", day: "numeric", month: "long", year: "numeric"
    }).format(now);

    const hijriDate = shiftedHijriDate(now);
    try {
      $("hijriDate").textContent = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {
        day: "numeric", month: "long", year: "numeric"
      }).format(hijriDate) + " AH";
    } catch (_) {
      $("hijriDate").textContent = "";
    }

    if (MOSQUE_SETTINGS.hijriDayChangesAtMaghrib) {
      const today = prayerDateTimes(now);
      if (today?.maghrib && now >= today.maghrib) {
        const tomorrow = new Date(now);
        tomorrow.setDate(tomorrow.getDate() + 1);
        try {
          $("hijriDate").textContent = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {
            day: "numeric", month: "long", year: "numeric"
          }).format(shiftedHijriDate(tomorrow)) + " AH";
        } catch (_) {}
      }
    }
  }

  function renderNext(type, now) {
    const events = buildEvents(now, type);
    const event = events[0];
    const nameId = type === "azan" ? "nextAzanName" : "nextIqamaName";
    const timeId = type === "azan" ? "nextAzanTime" : "nextIqamaTime";
    const countdownId = type === "azan" ? "azanCountdown" : "iqamaCountdown";
    if (!event) {
      $(nameId).textContent = "Timetable unavailable";
      $(timeId).textContent = "Add the date to prayer-times.js";
      $(countdownId).textContent = "--:--:--";
      return;
    }
    $(nameId).textContent = event.name;
    $(timeId).textContent = formatTime(event.time);
    $(countdownId).textContent = formatCountdown(event.time - now);
  }

  function renderTable(now) {
    const date = new Date(now);
    const times = prayerDateTimes(date);
    $("todayLabel").textContent = new Intl.DateTimeFormat(undefined, {
      weekday: "long", day: "numeric", month: "short"
    }).format(date).toUpperCase();

    if (!times) {
      $("prayerRows").innerHTML = `<tr><td colspan="4" class="loading">No prayer times found for ${dateKey(date)}. Add this date to prayer-times.js.</td></tr>`;
      return;
    }

    const ramadan = isRamadan(date);
    const rows = prayerOrder.map(key => {
      const name = MOSQUE_SETTINGS.names?.[key] || key;
      const azan = times[key];
      const iqama = iqamaOrder.includes(key) ? getIqamaTime(key, date, times, ramadan) : null;
      const active = iqama && now < iqama && now >= (azan || new Date(0));
      const passed = (iqama && now >= iqama) || (!iqama && azan && now >= azan);
      const remaining = iqama && iqama > now ? formatCountdown(iqama - now) : (iqama ? "Iqamah passed" : "—");
      const rowName = key === "dhuhr" && date.getDay() === 5
        ? (MOSQUE_SETTINGS.names?.jumuah || "Jumu'ah") : name;
      return `<tr class="${active ? "active" : ""} ${passed ? "passed" : ""}">
        <td>${rowName}</td>
        <td>${formatTime(azan)}</td>
        <td class="iqama-cell">${iqama ? formatTime(iqama) : "—"}</td>
        <td class="remaining-cell">${remaining}</td>
      </tr>`;
    }).join("");
    $("prayerRows").innerHTML = rows;
  }

  function renderSpecial(now) {
    const panel = $("specialPanel");
    if (isEidDay(now)) {
      const eid = MOSQUE_SETTINGS.eid;
      $("specialTitle").textContent = eid.name || "Eid Prayer";
      $("specialDetails").textContent = (eid.times || [])
        .map(item => `${item.label}: ${item.time}`).join("   •   ");
      panel.hidden = false;
      return;
    }
    if (isRamadan(now)) {
      const items = [];
      if (MOSQUE_SETTINGS.ramadan.tarawihEnabled && MOSQUE_SETTINGS.ramadan.tarawihTime) {
        items.push(`${MOSQUE_SETTINGS.names?.tarawih || "Tarawih"}: ${MOSQUE_SETTINGS.ramadan.tarawihTime}`);
      }
      $("specialTitle").textContent = "Ramadan Schedule";
      $("specialDetails").textContent = items.join("   •   ") || "Ramadan timetable active";
      panel.hidden = true; // Set false if you want the Ramadan panel displayed even without Tarawih.
      return;
    }
    panel.hidden = true;
  }

  function tick() {
    const now = new Date();
    renderClock(now);
    renderNext("azan", now);
    renderNext("iqama", now);
    renderTable(now);
    renderSpecial(now);
  }

  function init() {
    $("mosqueName").textContent = MOSQUE_SETTINGS.mosqueName || "Masjid";
    $("footerMessage").textContent = MOSQUE_SETTINGS.footerMessage || "";
    tick();
    setInterval(tick, 1000);
  }

  document.addEventListener("DOMContentLoaded", init);
})(); 
