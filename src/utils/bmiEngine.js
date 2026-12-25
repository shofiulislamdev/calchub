/**
 * Pure JavaScript BMI calculation, unit conversion, and WHO classification helpers.
 */

export const BMI_SCALE_MIN = 14;
export const BMI_SCALE_MAX = 40;

export const BMI_CATEGORIES = [
    {
        id: 'underweight',
        label: 'Underweight',
        range: '< 18.5',
        summary: 'Below the standard healthy weight range.',
        textClass: 'text-[#0369A1] dark:text-[#38BDF8]',
        barColor: '#38BDF8',
        dotClass: 'bg-[#0284C7] dark:bg-[#38BDF8]',
    },
    {
        id: 'normal',
        label: 'Normal weight',
        range: '18.5 – 24.9',
        summary: 'Within the healthy weight range for your height.',
        textClass: 'text-[#047857] dark:text-[#34D399]',
        barColor: '#10B981',
        dotClass: 'bg-[#059669] dark:bg-[#34D399]',
    },
    {
        id: 'overweight',
        label: 'Overweight',
        range: '25.0 – 29.9',
        summary: 'Slightly above the standard healthy weight range.',
        textClass: 'text-[#B45309] dark:text-[#FBBF24]',
        barColor: '#F59E0B',
        dotClass: 'bg-[#D97706] dark:bg-[#FBBF24]',
    },
    {
        id: 'obese',
        label: 'Obese',
        range: '30.0 or above',
        summary: 'Significantly above the standard healthy weight range.',
        textClass: 'text-[#B91C1C] dark:text-[#F87171]',
        barColor: '#EF4444',
        dotClass: 'bg-[#DC2626] dark:bg-[#F87171]',
    },
];

export function getBmiCategory(bmi) {
    if (bmi < 18.5) return BMI_CATEGORIES[0];
    if (bmi < 25) return BMI_CATEGORIES[1];
    if (bmi < 30) return BMI_CATEGORIES[2];
    return BMI_CATEGORIES[3];
}

/**
 * Computes BMI, category metadata, marker percentage on the 14–40 scale,
 * and the healthy weight range in the selected unit system.
 */
export function calculateBmi({ unit, heightCm, heightFt, heightIn, weightKg, weightLbs }) {
    let heightMeters = 0;
    let weightKilograms = 0;

    if (unit === 'metric') {
        const cm = Number(heightCm);
        const kg = Number(weightKg);
        if (!heightCm || !weightKg || Number.isNaN(cm) || Number.isNaN(kg)) {
            return { ok: false, reason: 'empty' };
        }
        if (cm <= 0 || kg <= 0) {
            return { ok: false, reason: 'invalid', message: 'Enter positive values for height and weight.' };
        }
        if (cm < 50 || cm > 272 || kg < 10 || kg > 500) {
            return { ok: false, reason: 'range', message: 'Enter realistic height (50–272 cm) and weight (10–500 kg).' };
        }
        heightMeters = cm / 100;
        weightKilograms = kg;
    } else {
        const ft = Number(heightFt || 0);
        const inches = Number(heightIn || 0);
        const lbs = Number(weightLbs);
        if ((!heightFt && !heightIn) || !weightLbs || Number.isNaN(ft) || Number.isNaN(inches) || Number.isNaN(lbs)) {
            return { ok: false, reason: 'empty' };
        }
        const totalInches = ft * 12 + inches;
        if (totalInches <= 0 || lbs <= 0 || inches < 0) {
            return { ok: false, reason: 'invalid', message: 'Enter positive values for height and weight.' };
        }
        if (totalInches < 20 || totalInches > 107 || lbs < 22 || lbs > 1100) {
            return { ok: false, reason: 'range', message: 'Enter realistic height and weight values.' };
        }
        heightMeters = totalInches * 0.0254;
        weightKilograms = lbs * 0.45359237;
    }

    const bmiValue = weightKilograms / (heightMeters * heightMeters);
    if (!Number.isFinite(bmiValue) || bmiValue <= 0) {
        return { ok: false, reason: 'invalid', message: 'Unable to calculate BMI from these values.' };
    }

    const rounded = Math.round(bmiValue * 10) / 10;
    const category = getBmiCategory(rounded);
    const clamped = Math.min(BMI_SCALE_MAX, Math.max(BMI_SCALE_MIN, rounded));
    const markerPercent =
        ((clamped - BMI_SCALE_MIN) / (BMI_SCALE_MAX - BMI_SCALE_MIN)) * 100;

    const minHealthyKg = 18.5 * heightMeters * heightMeters;
    const maxHealthyKg = 24.9 * heightMeters * heightMeters;

    const healthyRange =
        unit === 'metric'
            ? `${minHealthyKg.toFixed(1)} – ${maxHealthyKg.toFixed(1)} kg`
            : `${(minHealthyKg * 2.20462262).toFixed(0)} – ${(maxHealthyKg * 2.20462262).toFixed(0)} lbs`;

    const expressionSummary =
        unit === 'metric'
            ? `${Number(heightCm)} cm · ${Number(weightKg)} kg`
            : `${Number(heightFt || 0)}'${Number(heightIn || 0)}" · ${Number(weightLbs)} lbs`;

    return {
        ok: true,
        bmi: rounded,
        formatted: rounded.toFixed(1),
        category,
        markerPercent,
        healthyRange,
        expressionSummary,
    };
}
