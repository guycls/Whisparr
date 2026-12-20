function sortByName(a: { name?: string }, b: { name?: string }) {
  const nameA = a.name as string;
  const nameB = b.name as string;

  if (nameA < nameB) {
    return -1;
  }

  if (nameA > nameB) {
    return 1;
  }

  return 0;
}

export default sortByName;
