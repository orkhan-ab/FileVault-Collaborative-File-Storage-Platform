import { useMemo, useState } from 'react';
import { buildFileComparator } from './fileSort.js';

export function useSort(sortModes) {
  const [sortIdx, setSortIdx] = useState(0);
  const cycleSort = () => setSortIdx(i => (i + 1) % sortModes.length);
  const mode = sortModes[sortIdx];
  const comparator = useMemo(() => buildFileComparator(mode.id), [mode.id]);
  return { sortIdx, mode, comparator, cycleSort, setSortIdx };
}
