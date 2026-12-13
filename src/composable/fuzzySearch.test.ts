import { describe, expect, it } from 'vitest';
import { ref } from 'vue';
import { useFuzzySearch } from './fuzzySearch';

describe('fuzzy search option sources', () => {
  it('uses the current options after the list changes without a new query', () => {
    const options = ref([{ label: 'Oranges' }]);
    const search = ref('kiwis');
    const { searchResult } = useFuzzySearch({ search, data: options, options: { keys: ['label'], filterEmpty: false } });
    expect(searchResult.value).toEqual([]);
    options.value = [{ label: 'Kiwis' }, { label: 'Lemons' }];
    expect(searchResult.value).toEqual([{ label: 'Kiwis' }]);
    search.value = '';
    expect(searchResult.value).toEqual(options.value);
  });
});
