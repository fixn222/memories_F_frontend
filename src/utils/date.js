import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

export function formatMemoryDate(date) {
  if (!date) return 'Unknown date';
  return dayjs(date).format('MMMM D, YYYY');
}

export function formatShortDate(date) {
  if (!date) return 'Unknown date';
  return dayjs(date).format('MMM D, YYYY');
}

export function formatClock(date) {
  if (!date) return '';
  return dayjs(date).format('h:mm A');
}

export function timeAgo(date) {
  if (!date) return 'just now';
  return dayjs(date).fromNow();
}

export default dayjs;
