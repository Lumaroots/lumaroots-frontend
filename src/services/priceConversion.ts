/**
 * Price conversion service
 * Handles EUR → USD → MNT conversion
 * 
 * Note: For testnet, USD/MNT rate is 1:1
 * For mainnet, this will be fetched from oracle
 */

// Fixed exchange rates (update periodically or use API for production)
export const EXCHANGE_RATES = {
  EUR_TO_USD: 1.16, // 1 EUR = 1.16 USD (sync with contract.ts)
  MNT_TO_USD: 1.00, // 1 MNT = 1 USD (testnet mock rate)
};

export interface PriceData {
  eur: number;
  usd: number;
  mnt: number;
}

/**
 * Convert EUR price to MNT
 * @param priceEUR - Price in EUR from TreeNation API
 * @returns Price in EUR, USD, and MNT
 */
export function convertEURtoMNT(priceEUR: number): PriceData {
  // Step 1: Convert EUR to USD
  const priceUSD = priceEUR * EXCHANGE_RATES.EUR_TO_USD;
  
  // Step 2: Convert USD to MNT (1:1 on testnet)
  const priceMNT = priceUSD / EXCHANGE_RATES.MNT_TO_USD;
  
  return {
    eur: priceEUR,
    usd: priceUSD,
    mnt: priceMNT,
  };
}

/**
 * Format MNT price for display
 * @param mnt - MNT amount
 * @returns Formatted string
 */
export function formatMNT(mnt: number): string {
  return mnt.toFixed(2);
}

/**
 * Format USD price for display
 * @param usd - USD amount
 * @returns Formatted string
 */
export function formatUSD(usd: number): string {
  return usd.toFixed(2);
}

/**
 * Format EUR price for display
 * @param eur - EUR amount
 * @returns Formatted string
 */
export function formatEUR(eur: number): string {
  return eur.toFixed(2);
}
