const domain = 'safelinks.protection.outlook.com';

export function decodeSafeLinksURL(safeLinksUrl: string) {
  const wrapper = new URL(safeLinksUrl.trim().replace(/&amp;/gi, '&'));
  if (wrapper.protocol !== 'https:' || wrapper.username || wrapper.password || wrapper.port
    || (wrapper.hostname !== domain && !wrapper.hostname.endsWith(`.${domain}`))) {
    throw new Error('Invalid SafeLinks URL provided');
  }

  const targets = wrapper.searchParams.getAll('url');
  const value = targets[0];
  if (targets.length !== 1 || !value || !/^https?:\/\//i.test(value) || /[\s\\]/.test(value)) {
    throw new Error('Expected one HTTP(S) destination');
  }
  const destination = new URL(value);
  if (destination.username || destination.password) {
    throw new Error('Unexpected user information in the destination');
  }
  return destination.href;
}
