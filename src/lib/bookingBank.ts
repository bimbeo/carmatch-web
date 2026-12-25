const cleanBankValue = (value: unknown) =>
  String(value ?? '')
    .replace(/\\[rn]/g, '')
    .trim();
const BANK_ID = cleanBankValue(import.meta.env.VITE_BANK_ID || 'MB');
const BANK_ACCOUNT_RAW = cleanBankValue(import.meta.env.VITE_BANK_ACCOUNT || '');
const BANK_ACCOUNT = BANK_ACCOUNT_RAW === '0399118989' ? '' : BANK_ACCOUNT_RAW;
const BANK_NAME = cleanBankValue(import.meta.env.VITE_BANK_ACCOUNT_NAME || 'CONG TY TNHH CAR MATCH');
const BANK_QR_ENABLED = Boolean(BANK_ACCOUNT);
function buildVietQR(amount: number, info: string): string {
  const encoded = encodeURIComponent(info);
  const name = encodeURIComponent(BANK_NAME);
  return `https://img.vietqr.io/image/${BANK_ID}-${BANK_ACCOUNT}-compact2.png?amount=${amount}&addInfo=${encoded}&accountName=${name}`;
}

export { BANK_ID, BANK_ACCOUNT, BANK_NAME, BANK_QR_ENABLED, buildVietQR };
