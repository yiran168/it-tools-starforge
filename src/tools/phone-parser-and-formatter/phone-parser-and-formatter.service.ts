import { type CountryCode, parsePhoneNumberFromString, validatePhoneNumberLength } from 'libphonenumber-js/max';

export function inspectPhone(raw: string, country: CountryCode) {
  const text = raw.trim();
  if (!text) {
    return { parsed: undefined, issue: undefined };
  }
  const value = text.replace(/^tel:/i, '').trim();
  // Do not silently extract just the first number from a longer paragraph.
  const parsed = parsePhoneNumberFromString(value, { defaultCountry: country, extract: false });
  const lengthIssue = validatePhoneNumberLength(value, country);
  const issue = !parsed
    ? lengthIssue ?? 'NOT_A_NUMBER'
    : lengthIssue ?? (parsed.isValid() ? undefined : 'INVALID_PATTERN');
  return { parsed, issue } as const;
}

export function phoneHint(issue: ReturnType<typeof inspectPhone>['issue'], zh: boolean) {
  switch (issue) {
    case 'TOO_SHORT': return zh ? '号码过短，请补全号码或检查默认地区。' : 'Too short. Check the number and default country.';
    case 'TOO_LONG': return zh ? '号码过长，分机号请使用 ext. 标注。' : 'Too long. Use ext. before an extension.';
    case 'INVALID_COUNTRY': return zh ? '无法识别国际区号，请检查 + 后的数字。' : 'Unknown calling code. Check the digits after +.';
    case 'INVALID_LENGTH': return zh ? '号码长度不符合当地规则。' : 'This length is not valid for the region.';
    case 'INVALID_PATTERN': return zh ? '号码长度可能正确，但前缀或格式不符合当地规则。' : 'Possible length, but the prefix or pattern does not match the region.';
    case 'NOT_A_NUMBER': return zh ? '请输入一个电话号码，可包含分机号。' : 'Enter one phone number, optionally with an extension.';
    default: return '';
  }
}
