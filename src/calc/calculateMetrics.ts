import type { AssessmentInput, CalculatedMetrics, PatientBasic, SomatotypeResult, FiveComponentResult, IdealWeightResult, SegmentalAnalysis } from "../domain/types.js";

// ============================================================================
// CONSTANTES E VALORES DE REFERÊNCIA
// ============================================================================

// Valores de referência do Phantom (Ross & Wilson, 1974)
const PHANTOM = {
  height: 170.18,      // cm
  weight: 64.58,       // kg
  triceps: 15.4,       // mm
  subscapular: 17.2,   // mm
  suprailiac: 15.4,    // mm
  abdominal: 25.4,     // mm
  thigh: 27.0,         // mm
  calf: 16.0,          // mm
  biceps: 8.0,         // mm
  chest: 13.0,         // mm
  armRelaxed: 26.89,   // cm
  armFlexed: 29.41,    // cm
  forearm: 25.13,      // cm
  waist: 71.91,        // cm
  hip: 94.67,          // cm
  thighCirc: 55.82,    // cm
  calfCirc: 35.25,     // cm
  humerus: 6.48,       // cm
  femur: 9.52,         // cm
};

// Referência brasileira para ângulo de fase (Barbosa-Silva et al.)
const PHASE_ANGLE_REFERENCE = {
  M: { // Homens por faixa etária
    "18-29": { p5: 5.9, p50: 7.3, p95: 8.9 },
    "30-39": { p5: 5.7, p50: 7.2, p95: 8.7 },
    "40-49": { p5: 5.5, p50: 6.9, p95: 8.4 },
    "50-59": { p5: 5.2, p50: 6.6, p95: 8.1 },
    "60-69": { p5: 4.9, p50: 6.2, p95: 7.6 },
    "70+": { p5: 4.4, p50: 5.7, p95: 7.1 },
  },
  F: { // Mulheres por faixa etária
    "18-29": { p5: 5.2, p50: 6.4, p95: 7.8 },
    "30-39": { p5: 5.1, p50: 6.3, p95: 7.6 },
    "40-49": { p5: 4.9, p50: 6.1, p95: 7.4 },
    "50-59": { p5: 4.7, p50: 5.9, p95: 7.1 },
    "60-69": { p5: 4.4, p50: 5.5, p95: 6.7 },
    "70+": { p5: 4.0, p50: 5.1, p95: 6.2 },
  },
};

// ============================================================================
// FUNÇÕES AUXILIARES BÁSICAS
// ============================================================================

function calculateAge(birthDate: Date, assessmentDate: Date): number {
  const age = assessmentDate.getFullYear() - birthDate.getFullYear();
  const monthDiff = assessmentDate.getMonth() - birthDate.getMonth();
  const dayDiff = assessmentDate.getDate() - birthDate.getDate();

  if (monthDiff < 0 || (monthDiff === 0 && dayDiff < 0)) {
    return age - 1;
  }
  return age;
}

function getAgeRange(age: number): string {
  if (age < 30) return "18-29";
  if (age < 40) return "30-39";
  if (age < 50) return "40-49";
  if (age < 60) return "50-59";
  if (age < 70) return "60-69";
  return "70+";
}

// ============================================================================
// 1. ÍNDICES ANTROPOMÉTRICOS BÁSICOS
// ============================================================================

function calculateBMI(weightKg: number, heightM: number): number {
  return weightKg / (heightM * heightM);
}

function categorizeBMI(bmi: number): string {
  if (bmi < 18.5) return "baixo peso";
  if (bmi < 25) return "normal";
  if (bmi < 30) return "sobrepeso";
  if (bmi < 35) return "obesidade grau 1";
  if (bmi < 40) return "obesidade grau 2";
  return "obesidade grau 3";
}

function calculateWaistHeightRatio(waistCm: number, heightM: number): number {
  return waistCm / (heightM * 100);
}

function categorizeWaistHeightRisk(ratio: number): string {
  if (ratio < 0.4) return "muito baixo";
  if (ratio < 0.5) return "baixo";
  if (ratio < 0.55) return "moderado";
  if (ratio < 0.6) return "alto";
  return "muito alto";
}

function calculateWaistHipRatio(waistCm: number, hipCm: number): number {
  return waistCm / hipCm;
}

function categorizeWaistHipRisk(ratio: number, sex: "M" | "F" | "OUTRO"): string {
  if (sex === "M") {
    if (ratio < 0.90) return "baixo";
    if (ratio < 0.95) return "moderado";
    if (ratio < 1.0) return "alto";
    return "muito alto";
  } else {
    if (ratio < 0.80) return "baixo";
    if (ratio < 0.85) return "moderado";
    if (ratio < 0.90) return "alto";
    return "muito alto";
  }
}

/** Índice Ponderal (Rohrer): altura(cm) / peso^(1/3) */
function calculatePonderalIndex(heightM: number, weightKg: number): number {
  return (heightM * 100) / Math.pow(weightKg, 1/3);
}

/** Índice de Conicidade (Valdez, 1991) */
function calculateConicityIndex(waistCm: number, weightKg: number, heightM: number): number {
  return waistCm / (0.109 * Math.sqrt(weightKg / heightM));
}

// ============================================================================
// 2. COMPOSIÇÃO CORPORAL BÁSICA
// ============================================================================

function calculateFatMass(weightKg: number, bfPercent: number): number {
  return weightKg * (bfPercent / 100);
}

function calculateLeanMass(weightKg: number, fatMassKg: number): number {
  return weightKg - fatMassKg;
}

function calculateSMI(skeletalMuscleMassKg: number, heightM: number): number {
  return skeletalMuscleMassKg / (heightM * heightM);
}

function calculateFFMI(ffmKg: number, heightM: number): number {
  return ffmKg / (heightM * heightM);
}

/** FFMI ajustado para altura de 1.80m */
function calculateFFMIAdjusted(ffmKg: number, heightM: number): number {
  const ffmi = calculateFFMI(ffmKg, heightM);
  return ffmi + 6.1 * (1.8 - heightM);
}

function calculateFMI(fatMassKg: number, heightM: number): number {
  return fatMassKg / (heightM * heightM);
}

function calculateSMMWeightRatio(skeletalMuscleMassKg: number, weightKg: number): number {
  return skeletalMuscleMassKg / weightKg;
}

// ============================================================================
// 3. METABOLISMO BASAL (BMR) - MÚLTIPLAS FÓRMULAS
// ============================================================================

/** Mifflin-St Jeor (1990) - Mais precisa para população geral */
function calculateBMRMifflin(weightKg: number, heightM: number, age: number, sex: "M" | "F" | "OUTRO"): number {
  const heightCm = heightM * 100;
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return sex === "M" ? base + 5 : base - 161;
}

/** Cunningham (1991) - Para atletas/pessoas com composição conhecida */
function calculateBMRCunningham(ffmKg: number): number {
  return 500 + 22 * ffmKg;
}

/** Harris-Benedict Revisada (1984) */
function calculateBMRHarrisBenedict(weightKg: number, heightM: number, age: number, sex: "M" | "F" | "OUTRO"): number {
  const heightCm = heightM * 100;
  if (sex === "M") {
    return 88.362 + 13.397 * weightKg + 4.799 * heightCm - 5.677 * age;
  } else {
    return 447.593 + 9.247 * weightKg + 3.098 * heightCm - 4.330 * age;
  }
}

/** Katch-McArdle (1996) - Usa massa magra */
function calculateBMRKatchMcArdle(leanMassKg: number): number {
  return 370 + 21.6 * leanMassKg;
}

function calculateTDEE(bmr: number, activityLevel?: "SEDENTARIO" | "LEVE" | "MODERADO" | "INTENSO" | "ATLETA"): number {
  const factors: Record<string, number> = {
    SEDENTARIO: 1.2,
    LEVE: 1.375,
    MODERADO: 1.55,
    INTENSO: 1.725,
    ATLETA: 1.9,
  };
  return bmr * (activityLevel ? (factors[activityLevel] ?? 1.2) : 1.2);
}

// ============================================================================
// 4. ENERGIA DISPONÍVEL E RED-S
// ============================================================================

function calculateEnergyAvailability(intakeKcal: number, exerciseEEKcal: number, ffmKg: number): number {
  return (intakeKcal - exerciseEEKcal) / ffmKg;
}

function categorizeEA(ea: number): string {
  if (ea < 30) return "baixa (risco RED-S)";
  if (ea < 45) return "subótima";
  return "adequada";
}

function calculateREDSScore(ea: number | null): number {
  if (ea === null) return 0;
  if (ea < 30) return 3;
  if (ea < 45) return 1;
  return 0;
}

function categorizeREDSRisk(score: number): string {
  if (score === 0) return "baixo";
  if (score <= 2) return "moderado";
  return "alto";
}

// ============================================================================
// 5. HIDRATAÇÃO E ECW/TBW
// ============================================================================

function calculateECWTBWRatio(ecwL: number, tbwL: number): number {
  return ecwL / tbwL;
}

function categorizeECWTBWRisk(ratio: number): string {
  if (ratio < 0.36) return "desidratação";
  if (ratio <= 0.39) return "normal";
  if (ratio <= 0.40) return "atenção";
  return "edema/inflamação";
}

function calculateHydrationNeeds(weightKg: number, activityLevel?: string): number {
  const base = weightKg * 0.035; // 35ml/kg
  const factor = activityLevel === "INTENSO" || activityLevel === "ATLETA" ? 1.5 :
                 activityLevel === "MODERADO" ? 1.3 : 1.0;
  return base * factor;
}

// ============================================================================
// 6. ÂNGULO DE FASE - INTERPRETAÇÃO
// ============================================================================

function interpretPhaseAngle(phaseAngle: number, age: number, sex: "M" | "F" | "OUTRO"): { category: string; percentile: number; interpretation: string } {
  const sexKey = sex === "M" ? "M" : "F";
  const ageRange = getAgeRange(age);
  const ref = PHASE_ANGLE_REFERENCE[sexKey][ageRange as keyof typeof PHASE_ANGLE_REFERENCE["M"]];

  if (!ref) {
    return { category: "indeterminado", percentile: 50, interpretation: "Valores de referência não disponíveis" };
  }

  let percentile: number;
  let category: string;
  let interpretation: string;

  if (phaseAngle < ref.p5) {
    percentile = 5;
    category = "muito baixo";
    interpretation = "Indica possível desnutrição, sarcopenia ou condição catabólica. Avaliar necessidade de suporte nutricional intensivo.";
  } else if (phaseAngle < ref.p50) {
    percentile = 25;
    category = "abaixo da média";
    interpretation = "Integridade celular reduzida. Considerar otimização nutricional e avaliação de causas.";
  } else if (phaseAngle <= ref.p95) {
    percentile = 75;
    category = "normal";
    interpretation = "Boa integridade das membranas celulares. Estado nutricional adequado.";
  } else {
    percentile = 95;
    category = "acima da média";
    interpretation = "Excelente integridade celular. Comum em atletas bem nutridos.";
  }

  return { category, percentile, interpretation };
}

// ============================================================================
// 7. RISCO CARDIOMETABÓLICO
// ============================================================================

function calculateCardiometabolicScore(
  bmi: number | null,
  waistHeightRatio: number | null,
  bfPercent: number | null,
  visceralFatIndex: number | null,
  waistHipRatio: number | null,
  sex: "M" | "F" | "OUTRO"
): number {
  let score = 0;

  // IMC
  if (bmi !== null) {
    if (bmi >= 35) score += 3;
    else if (bmi >= 30) score += 2;
    else if (bmi >= 25) score += 1;
  }

  // Razão cintura/altura
  if (waistHeightRatio !== null) {
    if (waistHeightRatio >= 0.6) score += 3;
    else if (waistHeightRatio >= 0.55) score += 2;
    else if (waistHeightRatio >= 0.5) score += 1;
  }

  // % Gordura corporal
  if (bfPercent !== null) {
    const threshold = sex === "M" ? { high: 30, mod: 25, low: 20 } : { high: 38, mod: 32, low: 28 };
    if (bfPercent >= threshold.high) score += 3;
    else if (bfPercent >= threshold.mod) score += 2;
    else if (bfPercent >= threshold.low) score += 1;
  }

  // Gordura visceral
  if (visceralFatIndex !== null) {
    if (visceralFatIndex >= 15) score += 3;
    else if (visceralFatIndex >= 12) score += 2;
    else if (visceralFatIndex >= 10) score += 1;
  }

  // Razão cintura/quadril
  if (waistHipRatio !== null) {
    const threshold = sex === "M" ? { high: 1.0, mod: 0.95 } : { high: 0.90, mod: 0.85 };
    if (waistHipRatio >= threshold.high) score += 2;
    else if (waistHipRatio >= threshold.mod) score += 1;
  }

  return score;
}

function categorizeCardiometabolicRisk(score: number): string {
  if (score <= 2) return "baixo";
  if (score <= 5) return "moderado";
  if (score <= 8) return "alto";
  return "muito alto";
}

function calculateMetabolicAge(
  chronologicalAge: number,
  cardiometabolicRiskLevel: string | null,
  bfPercent: number | null,
  waistHeightRatio: number | null,
  sex: "M" | "F" | "OUTRO"
): number {
  let metabolicAge = chronologicalAge;

  if (cardiometabolicRiskLevel === "moderado") metabolicAge += 5;
  else if (cardiometabolicRiskLevel === "alto") metabolicAge += 10;
  else if (cardiometabolicRiskLevel === "muito alto") metabolicAge += 15;

  if (bfPercent !== null) {
    const threshold = sex === "M" ? 28 : 38;
    if (bfPercent >= threshold) metabolicAge += 3;
  }

  if (waistHeightRatio !== null && waistHeightRatio > 0.60) metabolicAge += 2;

  return Math.max(chronologicalAge - 5, metabolicAge); // Não pode ser muito menor que idade real
}

// ============================================================================
// 8. PROTOCOLOS DE % GORDURA - DOBRAS CUTÂNEAS
// ============================================================================

interface SkinfoldData {
  tricepsMm?: number | undefined;
  subscapularMm?: number | undefined;
  suprailiacMm?: number | undefined;
  abdominalMm?: number | undefined;
  thighMm?: number | undefined;
  chestMm?: number | undefined;
  midaxillaryMm?: number | undefined;
  calfMm?: number | undefined;
  bicepsMm?: number | undefined;
  supraespinalMm?: number | undefined;
}

/** Fórmula de Siri para converter densidade em %GC */
function siriFormula(density: number): number {
  return (495 / density) - 450;
}

/** Fórmula de Brozek para converter densidade em %GC */
function brozekFormula(density: number): number {
  return (457 / density) - 414.2;
}

/** Jackson & Pollock 7 dobras (1978) */
function calculateJP7(skinfolds: SkinfoldData, age: number, sex: "M" | "F" | "OUTRO"): number | null {
  const { chestMm, midaxillaryMm, tricepsMm, subscapularMm, abdominalMm, suprailiacMm, thighMm } = skinfolds;

  if (!chestMm || !midaxillaryMm || !tricepsMm || !subscapularMm || !abdominalMm || !suprailiacMm || !thighMm) {
    return null;
  }

  const S7 = chestMm + midaxillaryMm + tricepsMm + subscapularMm + abdominalMm + suprailiacMm + thighMm;

  let density: number;
  if (sex === "M") {
    density = 1.112 - 0.00043499 * S7 + 0.00000055 * S7 * S7 - 0.00028826 * age;
  } else {
    density = 1.097 - 0.00046971 * S7 + 0.00000056 * S7 * S7 - 0.00012828 * age;
  }

  return siriFormula(density);
}

/** Jackson & Pollock 3 dobras (1978) */
function calculateJP3(skinfolds: SkinfoldData, age: number, sex: "M" | "F" | "OUTRO"): number | null {
  let S3: number | null = null;
  let density: number;

  if (sex === "M") {
    // Homens: peito, abdome, coxa
    const { chestMm, abdominalMm, thighMm } = skinfolds;
    if (chestMm && abdominalMm && thighMm) {
      S3 = chestMm + abdominalMm + thighMm;
      density = 1.10938 - 0.0008267 * S3 + 0.0000016 * S3 * S3 - 0.0002574 * age;
      return siriFormula(density);
    }
  } else {
    // Mulheres: tríceps, supra-ilíaca, coxa
    const { tricepsMm, suprailiacMm, thighMm } = skinfolds;
    if (tricepsMm && suprailiacMm && thighMm) {
      S3 = tricepsMm + suprailiacMm + thighMm;
      density = 1.0994921 - 0.0009929 * S3 + 0.0000023 * S3 * S3 - 0.0001392 * age;
      return siriFormula(density);
    }
  }

  return null;
}

/** Guedes (1985) - Validado para brasileiros */
function calculateGuedes(skinfolds: SkinfoldData, sex: "M" | "F" | "OUTRO"): number | null {
  const { tricepsMm, suprailiacMm, abdominalMm, subscapularMm, thighMm } = skinfolds;

  if (sex === "M") {
    // Homens: tríceps, supra-ilíaca, abdome
    if (!tricepsMm || !suprailiacMm || !abdominalMm) return null;
    const density = 1.17136 - 0.06706 * Math.log10(tricepsMm + suprailiacMm + abdominalMm);
    return siriFormula(density);
  } else {
    // Mulheres: subescapular, supra-ilíaca, coxa
    if (!subscapularMm || !suprailiacMm || !thighMm) return null;
    const density = 1.1665 - 0.07063 * Math.log10(subscapularMm + suprailiacMm + thighMm);
    return siriFormula(density);
  }
}

/** Petroski (1995) - Validado para brasileiros */
function calculatePetroski(skinfolds: SkinfoldData, age: number, sex: "M" | "F" | "OUTRO"): number | null {
  if (sex === "M") {
    // Homens: 4 dobras - subescapular, tríceps, supra-ilíaca, panturrilha medial
    const { subscapularMm, tricepsMm, suprailiacMm, calfMm } = skinfolds;
    if (!subscapularMm || !tricepsMm || !suprailiacMm || !calfMm) return null;
    const sum = subscapularMm + tricepsMm + suprailiacMm + calfMm;
    const density = 1.10726863 - 0.00081201 * sum + 0.00000212 * sum * sum - 0.00041761 * age;
    return siriFormula(density);
  } else {
    // Mulheres: 4 dobras - subescapular, tríceps, supra-ilíaca, panturrilha medial
    const { subscapularMm, tricepsMm, suprailiacMm, calfMm } = skinfolds;
    if (!subscapularMm || !tricepsMm || !suprailiacMm || !calfMm) return null;
    const sum = subscapularMm + tricepsMm + suprailiacMm + calfMm;
    const density = 1.02902361 - 0.00067159 * sum + 0.00000242 * sum * sum - 0.00026073 * age - 0.00056009 * age + 0.00054649 * age;
    return siriFormula(density);
  }
}

/** Faulkner (1968) - 4 dobras */
function calculateFaulkner(skinfolds: SkinfoldData): number | null {
  const { tricepsMm, subscapularMm, suprailiacMm, abdominalMm } = skinfolds;
  if (!tricepsMm || !subscapularMm || !suprailiacMm || !abdominalMm) return null;

  const sum = tricepsMm + subscapularMm + suprailiacMm + abdominalMm;
  return sum * 0.153 + 5.783;
}

/** Deurenberg (1991) - Baseado no IMC */
function calculateDeurenberg(bmi: number, age: number, sex: "M" | "F" | "OUTRO"): number {
  const sexFactor = sex === "M" ? 1 : 0;
  return 1.2 * bmi + 0.23 * age - 10.8 * sexFactor - 5.4;
}

/** Slaughter (1988) - Para crianças e adolescentes */
function calculateSlaughter(skinfolds: SkinfoldData, sex: "M" | "F" | "OUTRO"): number | null {
  const { tricepsMm, calfMm } = skinfolds;
  if (!tricepsMm || !calfMm) return null;

  const sum = tricepsMm + calfMm;
  if (sex === "M") {
    return 0.735 * sum + 1.0;
  } else {
    return 0.610 * sum + 5.1;
  }
}

/** US Navy (circunferências) */
function calculateNavyBF(heightM: number, waistCm: number, neckCm: number, hipCm: number | undefined, sex: "M" | "F" | "OUTRO"): number | null {
  const heightCm = heightM * 100;

  if (sex === "M") {
    if (!waistCm || !neckCm) return null;
    return 495 / (1.0324 - 0.19077 * Math.log10(waistCm - neckCm) + 0.15456 * Math.log10(heightCm)) - 450;
  } else {
    if (!waistCm || !neckCm || !hipCm) return null;
    return 495 / (1.29579 - 0.35004 * Math.log10(waistCm + hipCm - neckCm) + 0.22100 * Math.log10(heightCm)) - 450;
  }
}

// ============================================================================
// 9. SOMATOTIPO HEATH-CARTER
// ============================================================================

function calculateSomatotype(
  heightM: number,
  weightKg: number,
  skinfolds: SkinfoldData,
  humerusCm: number | undefined,
  femurCm: number | undefined,
  armFlexedCm: number | undefined,
  calfCm: number | undefined
): SomatotypeResult | null {
  const { tricepsMm, subscapularMm, suprailiacMm, supraespinalMm, calfMm } = skinfolds;
  const heightCm = heightM * 100;

  // Verificar dados mínimos necessários
  if (!tricepsMm || !subscapularMm || !suprailiacMm) return null;

  // === ENDOMORFIA ===
  // Soma de tríceps + subescapular + supraespinal (ou supra-ilíaca)
  const sumEndo = tricepsMm + subscapularMm + (supraespinalMm ?? suprailiacMm);
  const sumEndoCorrected = sumEndo * (170.18 / heightCm); // Correção pela altura
  const endomorphy = -0.7182 + 0.1451 * sumEndoCorrected - 0.00068 * sumEndoCorrected * sumEndoCorrected + 0.0000014 * Math.pow(sumEndoCorrected, 3);

  // === MESOMORFIA ===
  let mesomorphy: number;
  if (humerusCm && femurCm && armFlexedCm && calfCm && tricepsMm && calfMm) {
    // Circunferência corrigida (descontando gordura)
    const armCorrected = armFlexedCm - (tricepsMm / 10);
    const calfCorrected = calfCm - (calfMm / 10);

    mesomorphy = 0.858 * humerusCm + 0.601 * femurCm + 0.188 * armCorrected + 0.161 * calfCorrected - 0.131 * heightCm + 4.5;
  } else {
    // Fórmula simplificada usando peso e altura
    mesomorphy = (weightKg / (heightCm / 100) / (heightCm / 100)) * 0.2 + 2;
  }

  // === ECTOMORFIA ===
  const HWR = heightCm / Math.pow(weightKg, 1/3); // Height-Weight Ratio
  let ectomorphy: number;
  if (HWR >= 40.75) {
    ectomorphy = 0.732 * HWR - 28.58;
  } else if (HWR > 38.25) {
    ectomorphy = 0.463 * HWR - 17.63;
  } else {
    ectomorphy = 0.1;
  }

  // Garantir valores mínimos de 0.1
  const endo = Math.max(0.1, Math.round(endomorphy * 10) / 10);
  const meso = Math.max(0.1, Math.round(mesomorphy * 10) / 10);
  const ecto = Math.max(0.1, Math.round(ectomorphy * 10) / 10);

  // Categorização do somatotipo
  const category = categorizeSomatotype(endo, meso, ecto);

  // Coordenadas para somatocarta
  const x = ecto - endo;
  const y = 2 * meso - (endo + ecto);

  return {
    endomorphy: endo,
    mesomorphy: meso,
    ectomorphy: ecto,
    category,
    x,
    y
  };
}

function categorizeSomatotype(endo: number, meso: number, ecto: number): string {
  const dominant = Math.max(endo, meso, ecto);
  const diff = 0.5;

  // Tipos puros
  if (endo >= meso + diff && endo >= ecto + diff) return "Endomorfo";
  if (meso >= endo + diff && meso >= ecto + diff) return "Mesomorfo";
  if (ecto >= endo + diff && ecto >= meso + diff) return "Ectomorfo";

  // Tipos híbridos
  if (Math.abs(endo - meso) < diff && endo > ecto && meso > ecto) return "Endo-Mesomorfo";
  if (Math.abs(meso - ecto) < diff && meso > endo && ecto > endo) return "Meso-Ectomorfo";
  if (Math.abs(endo - ecto) < diff && endo > meso && ecto > meso) return "Endo-Ectomorfo";

  // Central
  if (Math.abs(endo - meso) < diff && Math.abs(meso - ecto) < diff) return "Central";

  // Dominantes com secundário
  if (dominant === endo) {
    return meso > ecto ? "Endomorfo-Mesomorfo" : "Endomorfo-Ectomorfo";
  }
  if (dominant === meso) {
    return endo > ecto ? "Mesomorfo-Endomorfo" : "Mesomorfo-Ectomorfo";
  }
  return endo > meso ? "Ectomorfo-Endomorfo" : "Ectomorfo-Mesomorfo";
}

// ============================================================================
// 10. FRACIONAMENTO 5 COMPONENTES (Ross-Kerr/ISAK)
// ============================================================================

function calculateFiveComponents(
  heightM: number,
  weightKg: number,
  skinfolds: SkinfoldData,
  perimeters: { armRelaxedCm?: number | undefined; thighCm?: number | undefined; calfCm?: number | undefined; chestCm?: number | undefined },
  diameters: { humerusCm?: number | undefined; femurCm?: number | undefined; wristCm?: number | undefined }
): FiveComponentResult | null {
  const heightCm = heightM * 100;
  const { tricepsMm, subscapularMm, suprailiacMm, abdominalMm, thighMm, calfMm } = skinfolds;

  // Verificar dados mínimos
  if (!tricepsMm || !subscapularMm || !thighMm || !calfMm) return null;

  // Fator de correção de altura (método Phantom)
  const z = heightCm / PHANTOM.height;

  // === MASSA DE PELE ===
  // Superfície corporal (DuBois)
  const surfaceArea = 0.007184 * Math.pow(heightCm, 0.725) * Math.pow(weightKg, 0.425);
  const skinMassKg = surfaceArea * 2.07 / 1000; // ~2.07 kg/m² de densidade da pele

  // === MASSA ADIPOSA ===
  const sumSkinfolds = (tricepsMm ?? 0) + (subscapularMm ?? 0) + (suprailiacMm ?? 0) +
                       (abdominalMm ?? 0) + (thighMm ?? 0) + (calfMm ?? 0);
  // Kerr (1988) - usando z-scores
  const zSkinSum = (sumSkinfolds - 116.41) / 34.79; // valores médios Phantom
  const adiposeMassKg = ((zSkinSum * 5.85 + 25.6) / 100) * weightKg;

  // === MASSA ÓSSEA ===
  // Usando diâmetros ósseos quando disponíveis
  let boneMassKg: number;
  if (diameters.humerusCm && diameters.femurCm) {
    const boneScore = diameters.humerusCm * z + diameters.femurCm * z;
    boneMassKg = (boneScore / (PHANTOM.humerus + PHANTOM.femur)) * 10.49 * (heightCm / PHANTOM.height);
  } else {
    // Fórmula de Martin (1991)
    boneMassKg = 0.00006 * heightCm * heightCm * (diameters.wristCm ?? 5.5) * 400 / 1000;
  }

  // === MASSA RESIDUAL ===
  // ~24.1% do peso em homens, ~20.9% em mulheres (média ~22.5%)
  const residualMassKg = weightKg * 0.225;

  // === MASSA MUSCULAR ===
  // Por diferença
  const muscleMassKg = weightKg - adiposeMassKg - boneMassKg - residualMassKg - skinMassKg;

  return {
    adiposeMassKg: Math.max(0, adiposeMassKg),
    muscleMassKg: Math.max(0, muscleMassKg),
    boneMassKg: Math.max(0, boneMassKg),
    residualMassKg: Math.max(0, residualMassKg),
    skinMassKg: Math.max(0, skinMassKg)
  };
}

// ============================================================================
// 11. PESO IDEAL - MÚLTIPLAS FÓRMULAS
// ============================================================================

function calculateIdealWeights(heightM: number, sex: "M" | "F" | "OUTRO"): IdealWeightResult {
  const heightCm = heightM * 100;

  // Lorentz (1929)
  const lorentz = sex === "M"
    ? heightCm - 100 - ((heightCm - 150) / 4)
    : heightCm - 100 - ((heightCm - 150) / 2.5);

  // Devine (1974)
  const devine = sex === "M"
    ? 50 + 2.3 * ((heightCm / 2.54) - 60)
    : 45.5 + 2.3 * ((heightCm / 2.54) - 60);

  // Robinson (1983)
  const robinson = sex === "M"
    ? 52 + 1.9 * ((heightCm / 2.54) - 60)
    : 49 + 1.7 * ((heightCm / 2.54) - 60);

  // Miller (1983)
  const miller = sex === "M"
    ? 56.2 + 1.41 * ((heightCm / 2.54) - 60)
    : 53.1 + 1.36 * ((heightCm / 2.54) - 60);

  // Hamwi (1964)
  const hamwi = sex === "M"
    ? 48 + 2.7 * ((heightCm / 2.54) - 60)
    : 45.5 + 2.2 * ((heightCm / 2.54) - 60);

  // IMC 22 (centro da faixa saudável)
  const bmi22 = 22 * heightM * heightM;

  // Média
  const average = (lorentz + devine + robinson + miller + hamwi + bmi22) / 6;

  return {
    lorentz: Math.round(lorentz * 10) / 10,
    devine: Math.round(devine * 10) / 10,
    robinson: Math.round(robinson * 10) / 10,
    miller: Math.round(miller * 10) / 10,
    hamwi: Math.round(hamwi * 10) / 10,
    bmi22: Math.round(bmi22 * 10) / 10,
    average: Math.round(average * 10) / 10
  };
}

/** Calcula peso alvo baseado no %GC desejado */
function calculateTargetWeightByBF(currentWeightKg: number, currentBfPercent: number, targetBfPercent: number): number {
  const leanMass = currentWeightKg * (1 - currentBfPercent / 100);
  return leanMass / (1 - targetBfPercent / 100);
}

// ============================================================================
// 12. METAS DE COMPOSIÇÃO CORPORAL
// ============================================================================

interface CompositionGoals {
  fatToLoseKg: number;
  fatToLosePercent: number;
  muscleToGainKg: number;
  weightChangeNeededKg: number;
  weeksToGoal: number;
}

function calculateCompositionGoals(
  currentWeightKg: number,
  currentBfPercent: number,
  targetBfPercent: number | undefined,
  targetWeightKg: number | undefined,
  currentSMM: number | undefined
): CompositionGoals | null {
  if (!targetBfPercent && !targetWeightKg) return null;

  const currentFatMass = currentWeightKg * (currentBfPercent / 100);
  const currentLeanMass = currentWeightKg - currentFatMass;

  let targetWeight: number;
  let targetFatMass: number;

  if (targetBfPercent) {
    // Calcular peso alvo mantendo massa magra
    targetWeight = currentLeanMass / (1 - targetBfPercent / 100);
    targetFatMass = targetWeight * (targetBfPercent / 100);
  } else if (targetWeightKg) {
    targetWeight = targetWeightKg;
    // Assumir que mudança de peso é 75% gordura, 25% músculo
    const weightDiff = targetWeightKg - currentWeightKg;
    targetFatMass = currentFatMass + weightDiff * 0.75;
  } else {
    return null;
  }

  const fatToLoseKg = Math.max(0, currentFatMass - targetFatMass);
  const muscleToGainKg = currentSMM ? Math.max(0, (targetWeight * 0.45) - currentSMM) : 0;
  const weightChangeNeededKg = targetWeight - currentWeightKg;

  // Estimativa: 0.5-1kg/semana de perda de gordura saudável
  const weeksToGoal = Math.abs(weightChangeNeededKg) > 0
    ? Math.ceil(Math.abs(weightChangeNeededKg) / 0.5)
    : 0;

  return {
    fatToLoseKg: Math.round(fatToLoseKg * 10) / 10,
    fatToLosePercent: Math.round((fatToLoseKg / currentFatMass) * 1000) / 10,
    muscleToGainKg: Math.round(muscleToGainKg * 10) / 10,
    weightChangeNeededKg: Math.round(weightChangeNeededKg * 10) / 10,
    weeksToGoal
  };
}

// ============================================================================
// 13. ANÁLISE SEGMENTAR
// ============================================================================

function calculateSegmentalAnalysis(input: AssessmentInput): SegmentalAnalysis | null {
  const {
    leanMassRightArmKg, leanMassLeftArmKg,
    leanMassRightLegKg, leanMassLeftLegKg,
    leanMassTrunkKg
  } = input;

  // Verificar se temos dados segmentares
  if (!leanMassRightArmKg || !leanMassLeftArmKg || !leanMassRightLegKg || !leanMassLeftLegKg) {
    return null;
  }

  // Simetria dos braços (%)
  const armSymmetry = (Math.min(leanMassRightArmKg, leanMassLeftArmKg) /
                       Math.max(leanMassRightArmKg, leanMassLeftArmKg)) * 100;

  // Simetria das pernas (%)
  const legSymmetry = (Math.min(leanMassRightLegKg, leanMassLeftLegKg) /
                       Math.max(leanMassRightLegKg, leanMassLeftLegKg)) * 100;

  // Razão superior/inferior
  const upperMass = leanMassRightArmKg + leanMassLeftArmKg + (leanMassTrunkKg ?? 0) * 0.5;
  const lowerMass = leanMassRightLegKg + leanMassLeftLegKg + (leanMassTrunkKg ?? 0) * 0.5;
  const upperLowerRatio = upperMass / lowerMass;

  // Razão tronco/membros
  const limbsMass = leanMassRightArmKg + leanMassLeftArmKg + leanMassRightLegKg + leanMassLeftLegKg;
  const trunkLimbRatio = (leanMassTrunkKg ?? 0) / limbsMass;

  // Classificar equilíbrio
  const isArmSymmetric = armSymmetry >= 95;
  const isLegSymmetric = legSymmetry >= 95;
  const leanBalance = isArmSymmetric && isLegSymmetric
    ? "Equilibrado"
    : isArmSymmetric || isLegSymmetric
      ? "Levemente assimétrico"
      : "Assimétrico";

  return {
    leanBalance,
    armSymmetry: Math.round(armSymmetry * 10) / 10,
    legSymmetry: Math.round(legSymmetry * 10) / 10,
    upperLowerRatio: Math.round(upperLowerRatio * 100) / 100,
    trunkLimbRatio: Math.round(trunkLimbRatio * 100) / 100
  };
}

// ============================================================================
// 14. CIRCUNFERÊNCIAS CORRIGIDAS E ÁREA MUSCULAR
// ============================================================================

/** Circunferência do braço corrigida (sem gordura subcutânea) */
function calculateCorrectedArmCirc(armCircCm: number, tricepsMm: number): number {
  return armCircCm - (Math.PI * tricepsMm / 10);
}

/** Área muscular do braço (cm²) */
function calculateMuscleArmArea(armCircCm: number, tricepsMm: number): number {
  const correctedCirc = calculateCorrectedArmCirc(armCircCm, tricepsMm);
  return Math.pow(correctedCirc, 2) / (4 * Math.PI);
}

/** Área de gordura do braço (cm²) */
function calculateFatArmArea(armCircCm: number, tricepsMm: number): number {
  const totalArea = Math.pow(armCircCm, 2) / (4 * Math.PI);
  const muscleArea = calculateMuscleArmArea(armCircCm, tricepsMm);
  return totalArea - muscleArea;
}

// ============================================================================
// 15. INDICADORES PARA SUPLEMENTAÇÃO/FÁRMACOS
// ============================================================================

function assessSarcopeniaRisk(smi: number | null, age: number, sex: "M" | "F" | "OUTRO"): string {
  if (!smi) return "indeterminado";

  // Critérios do EWGSOP2 (2019)
  const cutoff = sex === "M" ? 7.0 : 5.5; // kg/m²

  if (smi < cutoff * 0.85) return "alto";
  if (smi < cutoff) return "moderado";
  return "baixo";
}

function assessOsteoporosisRisk(boneMass: number | null, weightKg: number, age: number, sex: "M" | "F" | "OUTRO"): string {
  if (!boneMass) return "indeterminado";

  // Estimativa simplificada baseada em % de massa óssea
  const bonePercent = (boneMass / weightKg) * 100;
  const expectedPercent = sex === "M" ? 15 : 12;

  if (bonePercent < expectedPercent * 0.8) return "alto";
  if (bonePercent < expectedPercent * 0.9) return "moderado";
  return "baixo";
}

function assessInflammationRisk(ecwTbwRatio: number | null): string {
  if (!ecwTbwRatio) return "indeterminado";

  if (ecwTbwRatio > 0.42) return "alto";
  if (ecwTbwRatio > 0.40) return "moderado";
  return "baixo";
}

function calculateProteinNeeds(weightKg: number, activityLevel: string | undefined, age: number, isAthlete: boolean): number {
  // Base: 0.8g/kg para sedentários
  let baseNeed = 0.8;

  // Ajuste por atividade
  if (activityLevel === "ATLETA" || isAthlete) {
    baseNeed = 1.6; // Até 2.2 para atletas de força
  } else if (activityLevel === "INTENSO") {
    baseNeed = 1.4;
  } else if (activityLevel === "MODERADO") {
    baseNeed = 1.2;
  } else if (activityLevel === "LEVE") {
    baseNeed = 1.0;
  }

  // Ajuste por idade (idosos precisam de mais)
  if (age > 65) {
    baseNeed += 0.2;
  }

  return Math.round(baseNeed * 10) / 10;
}

// ============================================================================
// 16. BODY COMPOSITION SCORE
// ============================================================================

function calculateBodyCompScore(
  bmi: number | null,
  waistHeightRatio: number | null,
  visceralFatIndex: number | null,
  smi: number | null,
  ecwTbwRatio: number | null,
  phaseAngle: number | null,
  sex: "M" | "F" | "OUTRO"
): number {
  let score = 100;

  // IMC (até -15 pontos)
  if (bmi !== null) {
    if (bmi >= 40) score -= 15;
    else if (bmi >= 35) score -= 12;
    else if (bmi >= 30) score -= 8;
    else if (bmi >= 27) score -= 4;
    else if (bmi < 18.5) score -= 5;
  }

  // Razão cintura/altura (até -10 pontos)
  if (waistHeightRatio !== null) {
    if (waistHeightRatio >= 0.65) score -= 10;
    else if (waistHeightRatio >= 0.60) score -= 7;
    else if (waistHeightRatio >= 0.55) score -= 4;
  }

  // Gordura visceral (até -15 pontos)
  if (visceralFatIndex !== null) {
    if (visceralFatIndex >= 18) score -= 15;
    else if (visceralFatIndex >= 15) score -= 10;
    else if (visceralFatIndex >= 12) score -= 6;
    else if (visceralFatIndex >= 10) score -= 3;
  }

  // SMI/Sarcopenia (até -10 pontos)
  if (smi !== null) {
    const cutoff = sex === "M" ? 7.0 : 5.5;
    if (smi < cutoff * 0.8) score -= 10;
    else if (smi < cutoff) score -= 5;
  }

  // ECW/TBW (até -8 pontos)
  if (ecwTbwRatio !== null) {
    if (ecwTbwRatio >= 0.42) score -= 8;
    else if (ecwTbwRatio >= 0.40) score -= 4;
  }

  // Ângulo de fase (até -7 pontos)
  if (phaseAngle !== null) {
    const minHealthy = sex === "M" ? 5.5 : 5.0;
    if (phaseAngle < minHealthy * 0.8) score -= 7;
    else if (phaseAngle < minHealthy) score -= 3;
  }

  return Math.max(0, Math.min(100, score));
}

// ============================================================================
// FUNÇÃO PRINCIPAL
// ============================================================================

export function calculateMetrics(input: AssessmentInput, patient: PatientBasic): CalculatedMetrics {
  const result: CalculatedMetrics = {};
  const age = calculateAge(patient.birthDate, input.dateTime);

  // ===== 1. ÍNDICES ANTROPOMÉTRICOS BÁSICOS =====
  let bmi: number | null = null;
  if (input.weightKg && patient.heightM) {
    bmi = calculateBMI(input.weightKg, patient.heightM);
    result.bmi = Math.round(bmi * 100) / 100;
    result.bmiCategory = categorizeBMI(bmi);
    result.ponderalIndex = Math.round(calculatePonderalIndex(patient.heightM, input.weightKg) * 100) / 100;
  }

  let waistHeightRatio: number | null = null;
  if (input.waistCm && patient.heightM) {
    waistHeightRatio = calculateWaistHeightRatio(input.waistCm, patient.heightM);
    result.waistHeightRatio = Math.round(waistHeightRatio * 1000) / 1000;
    result.waistHeightRisk = categorizeWaistHeightRisk(waistHeightRatio);
  }

  let waistHipRatio: number | null = null;
  if (input.waistCm && input.hipCm) {
    waistHipRatio = calculateWaistHipRatio(input.waistCm, input.hipCm);
    result.waistHipRatio = Math.round(waistHipRatio * 1000) / 1000;
    result.waistHipRisk = categorizeWaistHipRisk(waistHipRatio, patient.sex);
  }

  if (input.waistCm && input.weightKg && patient.heightM) {
    result.conicity = Math.round(calculateConicityIndex(input.waistCm, input.weightKg, patient.heightM) * 100) / 100;
  }

  // ===== 2. COMPOSIÇÃO CORPORAL BÁSICA =====
  let fatMassKg: number | null = null;
  let leanMassKg: number | null = null;

  if (input.weightKg && input.bfPercent !== undefined) {
    fatMassKg = calculateFatMass(input.weightKg, input.bfPercent);
    leanMassKg = calculateLeanMass(input.weightKg, fatMassKg);
    result.fatMassKg = Math.round(fatMassKg * 100) / 100;
    result.leanMassKg = Math.round(leanMassKg * 100) / 100;
  }

  let smi: number | null = null;
  if (input.skeletalMuscleMassKg && patient.heightM) {
    smi = calculateSMI(input.skeletalMuscleMassKg, patient.heightM);
    result.smi = Math.round(smi * 100) / 100;
  }

  if (input.ffmKg && patient.heightM) {
    result.ffmi = Math.round(calculateFFMI(input.ffmKg, patient.heightM) * 100) / 100;
    result.ffmiAdjusted = Math.round(calculateFFMIAdjusted(input.ffmKg, patient.heightM) * 100) / 100;
  }

  if (fatMassKg && patient.heightM) {
    result.fmi = Math.round(calculateFMI(fatMassKg, patient.heightM) * 100) / 100;
  }

  if (input.skeletalMuscleMassKg && input.weightKg) {
    result.smmWeightRatio = Math.round(calculateSMMWeightRatio(input.skeletalMuscleMassKg, input.weightKg) * 1000) / 1000;
  }

  // BCM e proteína
  if (input.icwL && input.ffmKg) {
    const proteinMassKg = input.ffmKg * 0.20;
    result.proteinMassKg = Math.round(proteinMassKg * 100) / 100;
    result.bcmKg = Math.round((input.icwL + proteinMassKg) * 100) / 100;
  }

  if (input.ffmKg) {
    result.mineralMassKg = Math.round(input.ffmKg * 0.05 * 100) / 100;
  }

  // ===== 3. METABOLISMO =====
  let bmrMifflin: number | null = null;
  if (input.weightKg && patient.heightM) {
    bmrMifflin = calculateBMRMifflin(input.weightKg, patient.heightM, age, patient.sex);
    result.bmrMifflin = Math.round(bmrMifflin);
    result.bmrHarrisBenedict = Math.round(calculateBMRHarrisBenedict(input.weightKg, patient.heightM, age, patient.sex));
  }

  let bmrCunningham: number | null = null;
  if (input.ffmKg) {
    bmrCunningham = calculateBMRCunningham(input.ffmKg);
    result.bmrCunningham = Math.round(bmrCunningham);
  }

  if (leanMassKg) {
    result.bmrKatchMcArdle = Math.round(calculateBMRKatchMcArdle(leanMassKg));
  }

  const selectedBMR = bmrCunningham ?? bmrMifflin;
  if (selectedBMR) {
    result.tdee = Math.round(calculateTDEE(selectedBMR, input.activityLevel));
  }

  // ===== 4. ENERGIA E RED-S =====
  let ea: number | null = null;
  if (input.estimatedIntakeKcal !== undefined && input.exerciseEnergyExpenditureKcal !== undefined && input.ffmKg) {
    ea = calculateEnergyAvailability(input.estimatedIntakeKcal, input.exerciseEnergyExpenditureKcal, input.ffmKg);
    result.energyAvailability = Math.round(ea * 10) / 10;
    result.eaCategory = categorizeEA(ea);
  }

  const redsScore = calculateREDSScore(ea);
  result.redsScore = redsScore;
  result.redsRiskLevel = categorizeREDSRisk(redsScore);

  // ===== 5. HIDRATAÇÃO =====
  let ecwTbwRatio: number | null = null;
  if (input.ecwL && input.tbwL) {
    ecwTbwRatio = calculateECWTBWRatio(input.ecwL, input.tbwL);
    result.ecwTbwRatio = Math.round(ecwTbwRatio * 1000) / 1000;
    result.ecwTbwRisk = categorizeECWTBWRisk(ecwTbwRatio);
    result.hydrationStatus = ecwTbwRatio > 0.40 ? "Possível retenção hídrica" : "Normal";
  }

  if (input.weightKg) {
    result.hydrationNeedsL = Math.round(calculateHydrationNeeds(input.weightKg, input.activityLevel) * 10) / 10;
  }

  // ===== 6. ÂNGULO DE FASE =====
  if (input.phaseAngleDeg) {
    const paInterpretation = interpretPhaseAngle(input.phaseAngleDeg, age, patient.sex);
    result.phaseAngleCategory = paInterpretation.category;
    result.phaseAnglePercentile = paInterpretation.percentile;
    result.phaseAngleInterpretation = paInterpretation.interpretation;
  }

  // ===== 7. RISCO CARDIOMETABÓLICO =====
  const cardiometabolicScore = calculateCardiometabolicScore(
    bmi, waistHeightRatio, input.bfPercent ?? null, input.visceralFatIndex ?? null, waistHipRatio, patient.sex
  );
  result.cardiometabolicScore = cardiometabolicScore;
  result.cardiometabolicRiskLevel = categorizeCardiometabolicRisk(cardiometabolicScore);
  result.metabolicAgeYears = calculateMetabolicAge(age, result.cardiometabolicRiskLevel, input.bfPercent ?? null, waistHeightRatio, patient.sex);

  // ===== 8. % GORDURA - DOBRAS CUTÂNEAS =====
  const skinfolds: SkinfoldData = {
    tricepsMm: input.tricepsMm,
    subscapularMm: input.subscapularMm,
    suprailiacMm: input.suprailiacMm,
    abdominalMm: input.abdominalMm,
    thighMm: input.thighMm,
    chestMm: input.chestMm,
    midaxillaryMm: input.midaxillaryMm,
    calfMm: input.calfMm,
    bicepsMm: input.bicepsMm,
    supraespinalMm: input.supraespinalMm,
  };

  // Somatório de dobras
  const sumSf = [input.tricepsMm, input.subscapularMm, input.suprailiacMm, input.abdominalMm,
                  input.thighMm, input.chestMm, input.midaxillaryMm].filter(v => v !== undefined);
  if (sumSf.length > 0) {
    result.sumOfSkinfolds = sumSf.reduce((a, b) => a! + b!, 0);
  }

  // Jackson & Pollock 7 dobras
  const jp7 = calculateJP7(skinfolds, age, patient.sex);
  if (jp7 !== null) {
    result.bfPercentSkinfold = Math.round(jp7 * 10) / 10;
    result.bfPercentMethod = "Jackson-Pollock 7 dobras + Siri";
  } else {
    // Jackson & Pollock 3 dobras
    const jp3 = calculateJP3(skinfolds, age, patient.sex);
    if (jp3 !== null) {
      result.bfPercentSkinfold = Math.round(jp3 * 10) / 10;
      result.bfPercentMethod = "Jackson-Pollock 3 dobras + Siri";
    }
  }

  // Guedes (brasileira)
  const guedes = calculateGuedes(skinfolds, patient.sex);
  if (guedes !== null) {
    result.bfPercentGuedes = Math.round(guedes * 10) / 10;
  }

  // Petroski (brasileira)
  const petroski = calculatePetroski(skinfolds, age, patient.sex);
  if (petroski !== null) {
    result.bfPercentPetroski = Math.round(petroski * 10) / 10;
  }

  // Faulkner
  const faulkner = calculateFaulkner(skinfolds);
  if (faulkner !== null) {
    result.bfPercentFaulkner = Math.round(faulkner * 10) / 10;
  }

  // Deurenberg (baseado no IMC)
  if (bmi) {
    result.bfPercentDeurenberg = Math.round(calculateDeurenberg(bmi, age, patient.sex) * 10) / 10;
  }

  // Slaughter (crianças/adolescentes)
  if (age < 18) {
    const slaughter = calculateSlaughter(skinfolds, patient.sex);
    if (slaughter !== null) {
      result.bfPercentSlaughter = Math.round(slaughter * 10) / 10;
    }
  }

  // US Navy (circunferências)
  if (patient.heightM && input.waistCm && input.neckCm) {
    const navy = calculateNavyBF(patient.heightM, input.waistCm, input.neckCm, input.hipCm, patient.sex);
    if (navy !== null) {
      result.bfPercentNavy = Math.round(navy * 10) / 10;
    }
  }

  // ===== 9. SOMATOTIPO =====
  const somatotype = calculateSomatotype(
    patient.heightM,
    input.weightKg,
    skinfolds,
    input.humerusBicondylarCm,
    input.femurBicondylarCm,
    input.armFlexedRightCm ?? input.armFlexedLeftCm,
    input.calfRightCm ?? input.calfLeftCm
  );

  if (somatotype) {
    result.endomorphy = somatotype.endomorphy;
    result.mesomorphy = somatotype.mesomorphy;
    result.ectomorphy = somatotype.ectomorphy;
    result.somatotype = `${somatotype.endomorphy}-${somatotype.mesomorphy}-${somatotype.ectomorphy}`;
    result.somatotypeCategory = somatotype.category;
    result.somatotypeX = somatotype.x;
    result.somatotypeY = somatotype.y;
  }

  // ===== 10. FRACIONAMENTO 5 COMPONENTES =====
  const fiveComp = calculateFiveComponents(
    patient.heightM,
    input.weightKg,
    skinfolds,
    {
      armRelaxedCm: input.armRelaxedRightCm ?? input.armRelaxedLeftCm,
      thighCm: input.thighProximalRightCm ?? input.thighProximalLeftCm,
      calfCm: input.calfRightCm ?? input.calfLeftCm,
      chestCm: input.chestCm
    },
    {
      humerusCm: input.humerusBicondylarCm,
      femurCm: input.femurBicondylarCm,
      wristCm: input.wristBistyloidCm
    }
  );

  if (fiveComp) {
    result.adiposeMassKg = Math.round(fiveComp.adiposeMassKg * 100) / 100;
    result.muscleMassKg = Math.round(fiveComp.muscleMassKg * 100) / 100;
    result.boneMassKg = Math.round(fiveComp.boneMassKg * 100) / 100;
    result.residualMassKg = Math.round(fiveComp.residualMassKg * 100) / 100;
    result.skinMassKg = Math.round(fiveComp.skinMassKg * 100) / 100;

    result.adiposeMassPercent = Math.round((fiveComp.adiposeMassKg / input.weightKg) * 1000) / 10;
    result.muscleMassPercent = Math.round((fiveComp.muscleMassKg / input.weightKg) * 1000) / 10;
    result.boneMassPercent = Math.round((fiveComp.boneMassKg / input.weightKg) * 1000) / 10;
    result.residualMassPercent = Math.round((fiveComp.residualMassKg / input.weightKg) * 1000) / 10;
    result.skinMassPercent = Math.round((fiveComp.skinMassKg / input.weightKg) * 1000) / 10;
  }

  // ===== 11. PESO IDEAL =====
  const idealWeights = calculateIdealWeights(patient.heightM, patient.sex);
  result.idealWeightLorentz = idealWeights.lorentz;
  result.idealWeightDevine = idealWeights.devine;
  result.idealWeightRobinson = idealWeights.robinson;
  result.idealWeightMiller = idealWeights.miller;
  result.idealWeightHamwi = idealWeights.hamwi;
  result.idealWeightBMI22 = idealWeights.bmi22;
  result.idealWeightAverage = idealWeights.average;

  // Peso alvo por %GC
  if (input.bfPercent !== undefined && input.targetBfPercent !== undefined) {
    result.targetWeightByBf = Math.round(calculateTargetWeightByBF(input.weightKg, input.bfPercent, input.targetBfPercent) * 10) / 10;
  }

  // ===== 12. METAS DE COMPOSIÇÃO =====
  if (input.bfPercent !== undefined) {
    const goals = calculateCompositionGoals(
      input.weightKg,
      input.bfPercent,
      input.targetBfPercent,
      input.targetWeightKg,
      input.skeletalMuscleMassKg
    );

    if (goals) {
      result.fatToLoseKg = goals.fatToLoseKg;
      result.fatToLosePercent = goals.fatToLosePercent;
      result.muscleToGainKg = goals.muscleToGainKg;
      result.weightChangeNeededKg = goals.weightChangeNeededKg;
      result.weeksToGoal = goals.weeksToGoal;
    }
  }

  // ===== 13. ANÁLISE SEGMENTAR =====
  const segmental = calculateSegmentalAnalysis(input);
  if (segmental) {
    result.segmentalLeanBalance = segmental.leanBalance;
    result.armSymmetryPercent = segmental.armSymmetry;
    result.legSymmetryPercent = segmental.legSymmetry;
    result.upperLowerRatio = segmental.upperLowerRatio;
    result.trunkLimbRatio = segmental.trunkLimbRatio;
  }

  // ===== 14. CIRCUNFERÊNCIAS CORRIGIDAS =====
  if (input.armRelaxedRightCm && input.tricepsMm) {
    result.correctedArmCircCm = Math.round(calculateCorrectedArmCirc(input.armRelaxedRightCm, input.tricepsMm) * 10) / 10;
    result.muscleArmAreaCm2 = Math.round(calculateMuscleArmArea(input.armRelaxedRightCm, input.tricepsMm) * 10) / 10;
    result.fatArmAreaCm2 = Math.round(calculateFatArmArea(input.armRelaxedRightCm, input.tricepsMm) * 10) / 10;
  }

  // ===== 15. INDICADORES PARA SUPLEMENTAÇÃO/FÁRMACOS =====
  result.sarcopeniaRisk = assessSarcopeniaRisk(smi, age, patient.sex);
  result.inflammationRisk = assessInflammationRisk(ecwTbwRatio);

  if (fiveComp) {
    result.osteoporosisRisk = assessOsteoporosisRisk(fiveComp.boneMassKg, input.weightKg, age, patient.sex);
  }

  result.proteinNeedsGPerKg = calculateProteinNeeds(
    input.weightKg,
    input.activityLevel,
    age,
    input.activityLevel === "ATLETA"
  );

  // ===== 16. BODY COMPOSITION SCORE =====
  result.bodyCompScore = calculateBodyCompScore(
    bmi, waistHeightRatio, input.visceralFatIndex ?? null, smi, ecwTbwRatio, input.phaseAngleDeg ?? null, patient.sex
  );

  return result;
}
