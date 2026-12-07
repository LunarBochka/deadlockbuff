export function getWinRate(wins: number, matches: number) {
  return matches > 0 ? Math.round((wins / matches) * 100) : 0; // возвращает процент побед или ноль
}

export function formatDuration(seconds: number) {
  const minutes = Math.floor(seconds / 60); // вычисляет полные минуты
  const remaining = seconds % 60; // находит оставшиеся секунды
  return `${minutes}:${remaining.toString().padStart(2, '0')}`; // добавляет ноль перед одной цифрой
}

export function formatMatchDate(timestamp: number) {
  if (!Number.isFinite(timestamp) || timestamp <= 0) return 'Дата неизвестна'; // проверяет корректность Unix-времени
  const date = new Date(timestamp * 1000); // преобразует секунды в миллисекунды
  if (Number.isNaN(date.getTime())) return 'Дата неизвестна'; // отсекает некорректную дату
  return date.toLocaleString('ru-RU', { // форматирует дату для русских
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatNetWorth(netWorth: number) {
  if (netWorth >= 10000) return `${(netWorth / 1000).toFixed(1)}k`; // сокращает крупные значения до тысяч
  return netWorth.toLocaleString('ru-RU'); // добавляет разделители разрядов
}

export function getHeroInitials(name?: string) {
  return name?.slice(0, 2).toUpperCase() || '?'; // возвращает первые буквы или знак-заполнитель
}
