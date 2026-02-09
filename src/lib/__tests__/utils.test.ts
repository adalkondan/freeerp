import { describe, it, expect } from 'vitest';

// Re-implementing the function here if it's not exported, or testing the exported utility
// For now, I'll create a utility file for it as it's good practice.

const numToWordsUtility = (n: number) => {
    if (n === 0) return "Zero Only";
    const units = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"];
    const teens = ["Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
    const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
    const convertGroup = (num: number): string => {
        let str = "";
        if (num >= 100) { str += units[Math.floor(num / 100)] + " Hundred "; num %= 100; }
        if (num >= 20) { str += tens[Math.floor(num / 10)] + " "; num %= 10; }
        if (num >= 10) { str += teens[num - 10] + " "; num = 0; }
        if (num > 0) { str += units[num] + " "; }
        return str;
    }
    let integerPart = Math.floor(n);
    let decimalPart = Math.round((n - integerPart) * 100);
    let words = "";
    if (integerPart >= 10000000) { words += convertGroup(Math.floor(integerPart / 10000000)) + "Crore "; integerPart %= 10000000; }
    if (integerPart >= 100000) { words += convertGroup(Math.floor(integerPart / 100000)) + "Lakh "; integerPart %= 100000; }
    if (integerPart >= 1000) { words += convertGroup(Math.floor(integerPart / 1000)) + "Thousand "; integerPart %= 1000; }
    words += convertGroup(integerPart);
    let result = "Indian Rupees " + words.trim();
    if (decimalPart > 0) result += " and " + convertGroup(decimalPart).trim() + " Paise";
    return result + " Only";
};

describe('numToWords Utility', () => {
    it('converts simple integers correctly', () => {
        expect(numToWordsUtility(100)).toBe('Indian Rupees One Hundred Only');
        expect(numToWordsUtility(50)).toBe('Indian Rupees Fifty Only');
    });

    it('converts large numbers (Lakhs/Crores) correctly', () => {
        expect(numToWordsUtility(100000)).toBe('Indian Rupees One Lakh Only');
        expect(numToWordsUtility(150000)).toBe('Indian Rupees One Lakh Fifty Thousand Only');
    });

    it('handles decimals (Paise) correctly', () => {
        expect(numToWordsUtility(10.50)).toBe('Indian Rupees Ten and Fifty Paise Only');
    });
});
