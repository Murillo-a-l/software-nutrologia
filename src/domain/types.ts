// ============================================================================
// TIPOS DE PACIENTE
// ============================================================================

export interface PatientBasic {
  id: string;
  name: string;
  birthDate: Date;
  sex: "M" | "F" | "OUTRO";
  heightM: number;
}

// ============================================================================
// ENTRADA DE AVALIAÇÃO (AssessmentInput)
// ============================================================================

export interface AssessmentInput {
  patientId: string;
  dateTime: Date;

  // ===== MEDIDAS BÁSICAS =====
  weightKg: number;

  // ===== CIRCUNFERÊNCIAS (cm) =====
  waistCm?: number;           // Cintura
  hipCm?: number;             // Quadril
  neckCm?: number;            // Pescoço
  chestCm?: number;           // Tórax/Peito
  abdomenCm?: number;         // Abdômen (umbilical)
  armRelaxedRightCm?: number; // Braço direito relaxado
  armRelaxedLeftCm?: number;  // Braço esquerdo relaxado
  armFlexedRightCm?: number;  // Braço direito contraído
  armFlexedLeftCm?: number;   // Braço esquerdo contraído
  forearmRightCm?: number;    // Antebraço direito
  forearmLeftCm?: number;     // Antebraço esquerdo
  thighProximalRightCm?: number; // Coxa proximal direita
  thighProximalLeftCm?: number;  // Coxa proximal esquerda
  thighMedialRightCm?: number;   // Coxa medial direita
  thighMedialLeftCm?: number;    // Coxa medial esquerda
  calfRightCm?: number;       // Panturrilha direita
  calfLeftCm?: number;        // Panturrilha esquerda

  // ===== DOBRAS CUTÂNEAS (mm) =====
  tricepsMm?: number;         // Tríceps
  subscapularMm?: number;     // Subescapular
  suprailiacMm?: number;      // Supra-ilíaca
  abdominalMm?: number;       // Abdominal
  thighMm?: number;           // Coxa
  chestMm?: number;           // Peitoral
  midaxillaryMm?: number;     // Axilar média
  calfMm?: number;            // Panturrilha
  bicepsMm?: number;          // Bíceps
  supraespinalMm?: number;    // Supra-espinal (para somatotipo)
  skinfoldProtocol?: string;
  skinfoldNotes?: string;

  // ===== DIÂMETROS ÓSSEOS (cm) =====
  humerusBicondylarCm?: number;  // Bi-epicondilar do úmero
  femurBicondylarCm?: number;    // Bi-epicondilar do fêmur
  wristBistyloidCm?: number;     // Bi-estiloide (punho)

  // ===== BIOIMPEDÂNCIA (dados do InBody/similar) =====
  bfPercent?: number;              // % gordura corporal
  ffmKg?: number;                  // Massa livre de gordura
  skeletalMuscleMassKg?: number;   // Massa muscular esquelética
  tbwL?: number;                   // Água corporal total
  ecwL?: number;                   // Água extracelular
  icwL?: number;                   // Água intracelular
  visceralFatIndex?: number;       // Índice de gordura visceral
  visceralFatAreaCm2?: number;     // Área de gordura visceral (cm²)
  phaseAngleDeg?: number;          // Ângulo de fase (graus)

  // ===== ANÁLISE SEGMENTAR (bioimpedância) =====
  leanMassRightArmKg?: number;
  leanMassLeftArmKg?: number;
  leanMassTrunkKg?: number;
  leanMassRightLegKg?: number;
  leanMassLeftLegKg?: number;
  fatMassRightArmKg?: number;
  fatMassLeftArmKg?: number;
  fatMassTrunkKg?: number;
  fatMassRightLegKg?: number;
  fatMassLeftLegKg?: number;
  ecwRightArmL?: number;
  ecwLeftArmL?: number;
  ecwTrunkL?: number;
  ecwRightLegL?: number;
  ecwLeftLegL?: number;
  phaseAngleRightArmDeg?: number;
  phaseAngleLeftArmDeg?: number;
  phaseAngleTrunkDeg?: number;
  phaseAngleRightLegDeg?: number;
  phaseAngleLeftLegDeg?: number;

  // ===== DADOS DIETÉTICOS/ATIVIDADE =====
  activityLevel?: "SEDENTARIO" | "LEVE" | "MODERADO" | "INTENSO" | "ATLETA";
  estimatedIntakeKcal?: number;
  exerciseEnergyExpenditureKcal?: number;

  // ===== METAS DO PACIENTE =====
  targetBfPercent?: number;        // % gordura alvo
  targetWeightKg?: number;         // Peso alvo
}

// ============================================================================
// MÉTRICAS CALCULADAS (CalculatedMetrics)
// ============================================================================

export interface CalculatedMetrics {
  // ===== ÍNDICES ANTROPOMÉTRICOS BÁSICOS =====
  bmi?: number | string;
  bmiCategory?: string;
  waistHeightRatio?: number | string;
  waistHeightRisk?: string;
  waistHipRatio?: number | string;
  waistHipRisk?: string;
  ponderalIndex?: number;          // Índice Ponderal (altura/peso^(1/3))
  cormicIndex?: number;            // Índice Córmico (altura sentado/altura)
  conicity?: number;               // Índice de Conicidade

  // ===== COMPOSIÇÃO CORPORAL (massa) =====
  fatMassKg?: number | string;
  leanMassKg?: number | string;
  proteinMassKg?: number | string;
  mineralMassKg?: number | string;
  bcmKg?: number | string;          // Body Cell Mass

  // ===== ÍNDICES DE COMPOSIÇÃO =====
  smi?: number | string;            // Skeletal Muscle Index
  ffmi?: number | string;           // Fat-Free Mass Index
  ffmiAdjusted?: number;            // FFMI ajustado para altura
  fmi?: number | string;            // Fat Mass Index
  smmWeightRatio?: number | string; // SMM/Peso

  // ===== METABOLISMO =====
  bmrMifflin?: number | string;     // TMB Mifflin-St Jeor
  bmrCunningham?: number | string;  // TMB Cunningham
  bmrHarrisBenedict?: number;       // TMB Harris-Benedict
  bmrKatchMcArdle?: number;         // TMB Katch-McArdle
  tdee?: number | string;           // Gasto Energético Total

  // ===== ENERGIA E RED-S =====
  energyAvailability?: number | string;
  eaCategory?: string;
  redsScore?: number | string;
  redsRiskLevel?: string;

  // ===== HIDRATAÇÃO =====
  ecwTbwRatio?: number | string;
  ecwTbwRisk?: string;
  hydrationStatus?: string;

  // ===== RISCO CARDIOMETABÓLICO =====
  cardiometabolicScore?: number | string;
  cardiometabolicRiskLevel?: string;
  metabolicAgeYears?: number | string;

  // ===== ÂNGULO DE FASE =====
  phaseAngleCategory?: string;
  phaseAnglePercentile?: number;
  phaseAngleInterpretation?: string;

  // ===== DOBRAS CUTÂNEAS - % GORDURA =====
  bodyDensity?: number | string;
  bfPercentSkinfold?: number | string;
  bfPercentMethod?: string;
  // Protocolos adicionais
  bfPercentGuedes?: number;         // Guedes (brasileira)
  bfPercentPetroski?: number;       // Petroski (brasileira)
  bfPercentFaulkner?: number;       // Faulkner 4 dobras
  bfPercentDeurenberg?: number;     // Deurenberg
  bfPercentSlaughter?: number;      // Slaughter (crianças)
  bfPercentNavy?: number;           // US Navy (circunferências)
  sumOfSkinfolds?: number;          // Somatório de dobras

  // ===== SOMATOTIPO (Heath-Carter) =====
  endomorphy?: number;
  mesomorphy?: number;
  ectomorphy?: number;
  somatotype?: string;              // Ex: "3.5-5.0-2.5"
  somatotypeCategory?: string;      // Ex: "Mesomorfo Balanceado"
  somatotypeX?: number;             // Coordenada X para somatocarta
  somatotypeY?: number;             // Coordenada Y para somatocarta

  // ===== FRACIONAMENTO 5 COMPONENTES (Ross-Kerr/ISAK) =====
  adiposeMassKg?: number;           // Massa adiposa
  muscleMassKg?: number;            // Massa muscular
  boneMassKg?: number;              // Massa óssea
  residualMassKg?: number;          // Massa residual
  skinMassKg?: number;              // Massa de pele
  adiposeMassPercent?: number;
  muscleMassPercent?: number;
  boneMassPercent?: number;
  residualMassPercent?: number;
  skinMassPercent?: number;

  // ===== PESO IDEAL E METAS =====
  idealWeightLorentz?: number;      // Peso ideal Lorentz
  idealWeightDevine?: number;       // Peso ideal Devine
  idealWeightRobinson?: number;     // Peso ideal Robinson
  idealWeightMiller?: number;       // Peso ideal Miller
  idealWeightHamwi?: number;        // Peso ideal Hamwi
  idealWeightBMI22?: number;        // Peso para IMC 22
  idealWeightAverage?: number;      // Média dos pesos ideais
  targetWeightByBf?: number;        // Peso alvo por %GC desejado

  // ===== METAS DE COMPOSIÇÃO =====
  fatToLoseKg?: number;             // Gordura a perder
  fatToLosePercent?: number;        // % gordura a perder
  muscleToGainKg?: number;          // Músculo a ganhar
  weightChangeNeededKg?: number;    // Mudança de peso necessária
  weeksToGoal?: number;             // Semanas estimadas para meta

  // ===== ANÁLISE SEGMENTAR =====
  segmentalLeanBalance?: string;    // "Equilibrado", "Assimétrico"
  armSymmetryPercent?: number;      // Simetria braços (%)
  legSymmetryPercent?: number;      // Simetria pernas (%)
  upperLowerRatio?: number;         // Razão superior/inferior
  trunkLimbRatio?: number;          // Razão tronco/membros

  // ===== CIRCUNFERÊNCIAS CORRIGIDAS =====
  correctedArmCircCm?: number;      // Circunf. braço corrigida (sem gordura)
  correctedThighCircCm?: number;    // Circunf. coxa corrigida
  correctedCalfCircCm?: number;     // Circunf. panturrilha corrigida
  muscleArmAreaCm2?: number;        // Área muscular do braço
  fatArmAreaCm2?: number;           // Área de gordura do braço

  // ===== SCORE GERAL =====
  bodyCompScore?: number | string;

  // ===== INDICADORES PARA SUPLEMENTAÇÃO/FÁRMACOS =====
  sarcopeniaRisk?: string;          // Risco de sarcopenia
  osteoporosisRisk?: string;        // Risco de osteoporose (baseado em massa óssea)
  inflammationRisk?: string;        // Risco inflamatório (ECW/TBW)
  proteinNeedsGPerKg?: number;      // Necessidade proteica (g/kg)
  hydrationNeedsL?: number;         // Necessidade hídrica (L/dia)
}

// ============================================================================
// TIPOS AUXILIARES
// ============================================================================

export type ActivityLevel = "SEDENTARIO" | "LEVE" | "MODERADO" | "INTENSO" | "ATLETA";
export type Sex = "M" | "F" | "OUTRO";

export interface SomatotypeResult {
  endomorphy: number;
  mesomorphy: number;
  ectomorphy: number;
  category: string;
  x: number;
  y: number;
}

export interface FiveComponentResult {
  adiposeMassKg: number;
  muscleMassKg: number;
  boneMassKg: number;
  residualMassKg: number;
  skinMassKg: number;
}

export interface IdealWeightResult {
  lorentz: number;
  devine: number;
  robinson: number;
  miller: number;
  hamwi: number;
  bmi22: number;
  average: number;
}

export interface SegmentalAnalysis {
  leanBalance: string;
  armSymmetry: number;
  legSymmetry: number;
  upperLowerRatio: number;
  trunkLimbRatio: number;
}
