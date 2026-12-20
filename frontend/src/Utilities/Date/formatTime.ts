import moment, { MomentInput } from 'moment';

function formatTime(
  date: MomentInput,
  timeFormat: string | undefined,
  { includeMinuteZero = false, includeSeconds = false } = {}
) {
  if (!date) {
    return '';
  }

  const time = moment(date);

  if (includeSeconds) {
    timeFormat = (timeFormat as string).replace(/\(?:mm\)?/, ':mm:ss');
  } else if (includeMinuteZero || time.minute() !== 0) {
    timeFormat = (timeFormat as string).replace('(:mm)', ':mm');
  } else {
    timeFormat = (timeFormat as string).replace('(:mm)', '');
  }

  return time.format(timeFormat);
}

export default formatTime;
