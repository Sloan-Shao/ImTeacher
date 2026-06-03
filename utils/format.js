function pad(value) {
  return String(value).padStart(2, "0");
}

function formatDateTime(dateLike) {
  const date = new Date(dateLike);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function formatDuration(minutes) {
  if (!minutes) {
    return "0 分钟";
  }

  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours && mins) {
    return `${hours} 小时 ${mins} 分钟`;
  }
  if (hours) {
    return `${hours} 小时`;
  }
  return `${mins} 分钟`;
}

function formatLessonHours(minutes) {
  return (minutes / 60).toFixed(2).replace(/\.00$/, "");
}

function calcDurationMinutes(startTime, endTime) {
  const diff = new Date(endTime).getTime() - new Date(startTime).getTime();
  return Math.max(0, Math.ceil(diff / 60000));
}

module.exports = {
  calcDurationMinutes,
  formatDateTime,
  formatDuration,
  formatLessonHours
};
