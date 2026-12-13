import { Buffer } from 'node:buffer';
import { expect, test } from '@playwright/test';

test.describe('Tool - JSON to CSV', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/json-to-csv');
  });

  test('Has correct title', async ({ page }) => {
    await expect(page).toHaveTitle('JSON to CSV - IT Tools');
  });

  test('Provided json is converted to csv', async ({ page }) => {
    await page.getByTestId('input').fill(`
[
  {'Age': 18.0, 'Salary': 20000.0, 'Gender': 'Male', 'Country': 'Germany', 'Purchased': 'N'},
  {'Age': 19.0, 'Salary': 22000.0, 'Gender': 'Female', 'Country': 'France', 'Purchased': 'N'},
]
    `);

    await expect(page.getByTestId('workbench-output')).toHaveValue(`
Age,Salary,Gender,Country,Purchased
18,20000,Male,Germany,N
19,22000,Female,France,N
   `.trim());
  });
});

test('pipe-separated output imports as JSON Lines with IDs intact', async ({ page }) => {
  await page.goto('/json-to-csv');
  const input = '[{"id":"001","a":"one|two"},{"id":"002","a":"line"}]';
  await page.getByTestId('input').fill(input);
  await page.getByLabel('Delimiter').selectOption('|');
  const output = page.getByTestId('workbench-output');
  await expect(output).toHaveValue('id|a\n001|"one|two"\n002|line');
  await expect(page.getByTestId('input')).toHaveValue(input);
  const csv = await output.inputValue();
  await page.goto('/csv-to-json');
  await page.getByTestId('csv-separator').selectOption('|');
  await page.getByTestId('csv-input').fill(csv);
  await page.getByLabel(/JSONL/).check();
  await expect(output).toHaveValue('{"id":"001","a":"one|two"}\n{"id":"002","a":"line"}');
});

test('projects nested columns, guards formula-like text and imports local JSONL', async ({ page }) => {
  await page.goto('/json-to-csv');
  await page.getByTestId('input').fill('{"data":[{"id":9007199254740993,"private":"omit","title":"=text"}]}');
  await page.getByRole('textbox', { name: /JSON Pointer/ }).fill('/data');
  await page.getByText(/Choose columns/).click();
  await page.getByLabel('"private"', { exact: true }).uncheck();
  await page.getByLabel(/Prefix formula-like/).check();
  const output = page.getByTestId('workbench-output');
  await expect(output).toHaveValue('id,title\n9007199254740993,\'=text');
  await page.getByLabel('Open local file').setInputFiles({
    name: 'input.jsonl', mimeType: 'text/plain', buffer: Buffer.from('{"a":1}\n{"a":2}'),
  });
  await expect(page.getByLabel('Read JSON Lines (JSONL)')).toBeChecked();
  await expect(output).toHaveValue('a\n1\n2');
});

test('keeps text by default and opts into conservative scalar detection', async ({ page }) => {
  await page.goto('/csv-to-json');
  const input = page.getByTestId('csv-input');
  await input.fill('id;active;age;memo\n001;true;24;');
  await page.getByRole('button', { name: 'Detect delimiter' }).click();
  const output = page.getByTestId('workbench-output');
  await expect(output).toHaveValue(/"age": "24"/);
  await page.getByLabel(/Infer numbers/).check();
  await page.getByLabel(/Empty fields as null/).check();
  await expect(output).toHaveValue(JSON.stringify([{ id: '001', active: true, age: 24, memo: null }], null, 2));
});
