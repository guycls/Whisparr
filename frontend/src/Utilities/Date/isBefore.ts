import moment, { MomentInput, unitOfTime } from 'moment';

function isBefore(date: MomentInput, offsets: Record<string, number> = {}) {
  if (!date) {
    return false;
  }

  const offsetTime = moment();

  Object.keys(offsets).forEach((key) => {
    offsetTime.add(offsets[key], key as unitOfTime.DurationConstructor);
  });

  return moment(date).isBefore(offsetTime);
}

export default isBefore;
