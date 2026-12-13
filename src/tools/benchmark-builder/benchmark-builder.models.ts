import _ from 'lodash';

export { computeAverage, computeVariance, arrayToMarkdownTable };

function computeAverage({ data }: { data: number[] }) {
  if (data.length === 0) {
    return 0;
  }

  return _.sum(data) / data.length;
}

function computeVariance({ data }: { data: number[] }) {
  const mean = computeAverage({ data });

  const squaredDiffs = data.map(value => (value - mean) ** 2);

  return computeAverage({ data: squaredDiffs });
}

function arrayToMarkdownTable({ data, headerMap = {} }: { data: Record<string, unknown>[]; headerMap?: Record<string, string> }) {
  if (!Array.isArray(data) || data.length === 0) {
    return '';
  }

  const headers = Object.keys(data[0]);
  const rows = data.map(obj => Object.values(obj));

  const headerRow = `| ${headers.map(header => headerMap[header] ?? header).join(' | ')} |`;
  const separatorRow = `| ${headers.map(() => '---').join(' | ')} |`;
  const dataRows = rows.map(row => `| ${row.map(value => String(value).replace(/\\/g, '\\\\').replace(/\|/g, '\\|').replace(/[\r\n]+/g, ' ')).join(' | ')} |`).join('\n');

  return `${headerRow}\n${separatorRow}\n${dataRows}`;
}

export interface Suite {
  title: string
  data: (number | null)[]
}

export function rankSuites(suites: Suite[], higherIsBetter: boolean) {
  return suites.flatMap(({ title, data }) => {
    const samples = data.filter((n): n is number => n !== null && Number.isFinite(n)).sort((a, b) => a - b);
    if (!samples.length) {
      return [];
    }

    const mid = Math.floor(samples.length / 2);
    const median = samples.length % 2 ? samples[mid] : (samples[mid - 1] + samples[mid]) / 2;
    return [{
      title,
      size: samples.length,
      mean: computeAverage({ data: samples }),
      median,
      variance: computeVariance({ data: samples }),
    }];
  }).sort((a, b) => higherIsBetter ? b.mean - a.mean : a.mean - b.mean);
}
