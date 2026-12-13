import { ValidationErrorsIBAN, getCountrySpecifications } from 'ibantools';

export { getFriendlyErrors };

const ibanErrorToMessage = {
  [ValidationErrorsIBAN.NoIBANProvided]: 'No IBAN provided',
  [ValidationErrorsIBAN.NoIBANCountry]: 'No IBAN country',
  [ValidationErrorsIBAN.WrongBBANLength]: 'Wrong BBAN length',
  [ValidationErrorsIBAN.WrongBBANFormat]: 'Wrong BBAN format',
  [ValidationErrorsIBAN.ChecksumNotNumber]: 'Checksum is not a number',
  [ValidationErrorsIBAN.WrongIBANChecksum]: 'Wrong IBAN checksum',
  [ValidationErrorsIBAN.WrongAccountBankBranchChecksum]: 'Wrong account bank branch checksum',
  [ValidationErrorsIBAN.QRIBANNotAllowed]: 'QR-IBAN not allowed',
};

function getFriendlyErrors(errorCodes: ValidationErrorsIBAN[]) {
  return errorCodes.map(errorCode => ibanErrorToMessage[errorCode]).filter(Boolean);
}

const specs = getCountrySpecifications();

export function inspectIbanInput(raw: string) {
  // Preserve unexpected characters for diagnostics, rather than silently deleting them.
  const compact = raw.replace(/[\s\u2010-\u2014-]/g, '').replace(/[a-z]/g, letter => letter.toUpperCase());
  const country = compact.slice(0, 2);
  const expected = specs[country]?.chars ?? undefined;
  const invalid = compact.search(/[^A-Z0-9]/);
  const masked = compact.length > 8 && invalid < 0
    ? `${country} •••• ${compact.slice(-4)}`
    : '••••';
  return { compact, country, expected, invalid, masked };
}
