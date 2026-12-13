function parseDate(value) {
  if (!value) return null;
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null;
    return { year: value.getFullYear(), month: value.getMonth(), day: value.getDate() };
  }
  const match = String(value).slice(0, 10).match(/^(\\d{4})-(\\d{2})-(\\d{2})$/);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const check = new Date(Date.UTC(year, month, day));
  if (check.getUTCFullYear() !== year || check.getUTCMonth() !== month || check.getUTCDate() !== day) return null;
  return { year, month, day };
}

function addMonthsClamped(date, months) {
  const targetMonth = date.month + months;
  const year = date.year + Math.floor(targetMonth / 12);
  const month = ((targetMonth % 12) + 12) % 12;
  const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return { year, month, day: Math.min(date.day, lastDay) };
}

function formatPatientAge(dobValue, asOfValue = new Date()) {
  const dob = parseDate(dobValue);
  const asOf = parseDate(asOfValue);
  if (!dob || !asOf) return null;

  const dobUtc = Date.UTC(dob.year, dob.month, dob.day);
  const asOfUtc = Date.UTC(asOf.year, asOf.month, asOf.day);
  if (dobUtc > asOfUtc) return null;

  let totalMonths = (asOf.year - dob.year) * 12 + asOf.month - dob.month;
  if (asOf.day < dob.day) totalMonths -= 1;

  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;
  const monthAnchor = addMonthsClamped(dob, totalMonths);
  const anchorUtc = Date.UTC(monthAnchor.year, monthAnchor.month, monthAnchor.day);
  const days = Math.round((asOfUtc - anchorUtc) / 86400000);

  const unit = (count, singular) => count + ' ' + singular + (count === 1 ? '' : 's');
  return [unit(years, 'year'), unit(months, 'month'), unit(days, 'day')].join(', ');
}

module.exports = { formatPatientAge };
