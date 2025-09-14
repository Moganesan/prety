// Currency conversion utilities
export interface GeoLocation {
  ip?: string;
  country?: string | null;
}

export interface PricingPlan {
  title: string;
  prices: { monthly: string; yearly: string };
  features: string[];
  active?: boolean;
}

// USD to INR conversion rate (you might want to fetch this from an API for real-time rates)
const USD_TO_INR_RATE = 88.0;

export const convertUSDToINR = (usdAmount: number): number => {
  return Math.round(usdAmount * USD_TO_INR_RATE);
};

export const formatPrice = (amount: number, currency: 'USD' | 'INR'): string => {
  if (currency === 'INR') {
    return `₹${amount.toLocaleString('en-IN')}`;
  }
  return `$${amount}`;
};

export const getCurrencyFromLocation = (country?: string | null): 'USD' | 'INR' => {
  // Default to India (INR) if country is null or undefined
  if (!country || country === null) {
    return 'INR';
  }
  return country.toLowerCase() === 'india' ? 'INR' : 'USD';
};

export const getLocationBasedPricing = (plans: PricingPlan[], country?: string | null): PricingPlan[] => {
  // Default to India (INR) if country is null or undefined
  const isIndia = !country || country === null || country.toLowerCase() === 'india';
  
  if (!isIndia) {
    return plans;
  }

  return plans.map(plan => {
    if (plan.title.toLowerCase() === 'free') {
      return plan;
    }

    const newPrices = { ...plan.prices };
    
    // Convert monthly prices
    if (newPrices.monthly !== 'Free') {
      const monthlyMatch = newPrices.monthly.match(/\$(\d+)/);
      if (monthlyMatch) {
        const usdAmount = parseInt(monthlyMatch[1]);
        const inrAmount = convertUSDToINR(usdAmount);
        newPrices.monthly = `${formatPrice(inrAmount, 'INR')} / month`;
      }
    }
    
    // Convert yearly prices
    if (newPrices.yearly !== 'Free') {
      const yearlyMatch = newPrices.yearly.match(/\$(\d+)/);
      if (yearlyMatch) {
        const usdAmount = parseInt(yearlyMatch[1]);
        const inrAmount = convertUSDToINR(usdAmount);
        newPrices.yearly = `${formatPrice(inrAmount, 'INR')} / month`;
      }
    }

    return {
      ...plan,
      prices: newPrices
    };
  });
};
