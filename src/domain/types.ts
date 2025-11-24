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
  waistCm?: number | undefined;           // Cintura
  hipCm?: number | undefined;             // Quadril
  neckCm?: number | undefined;            // Pescoço
  chestCm?: number | undefined;           // Tórax/Peito
  abdomenCm?: number | undefined;         // Abdômen (umbilical)
  armRelaxedRightCm?: number | undefined; // Braço direito relaxado
  armRelaxedLeftCm?: number | undefined;  // Braço esquerdo relaxado
  armFlexedRightCm?: number | undefined;  // Braço direito contraído
  armFlexedLeftCm?: number | undefined;   // Braço esquerdo contraído
  forearmRightCm?: number | undefined;    // Antebraço direito
  forearmLeftCm?: number | undefined;     // Antebraço esquerdo
  thighProximalRightCm?: number | undefined; // Coxa proximal direita
  thighProximalLeftCm?: number | undefined;  // Coxa proximal esquerda
  thighMedialRightCm?: number | undefined;   // Coxa medial direita
  thighMedialLeftCm?: number | undefined;    // Coxa medial esquerda
  calfRightCm?: number | undefined;       // Panturrilha direita
  calfLeftCm?: number | undefined;        // Panturrilha esquerda

  // ===== DOBRAS CUTÂNEAS (mm) =====
  tricepsMm?: number | undefined;         // Tríceps
  subscapularMm?: number | undefined;     // Subescapular
  suprailiacMm?: number | undefined;      // Supra-ilíaca
  abdominalMm?: number | undefined;       // Abdominal
  thighMm?: number | undefined;           // Coxa
  chestMm?: number | undefined;           // Peitoral
  midaxillaryMm?: number | undefined;     // Axilar média
  calfMm?: number | undefined;            // Panturrilha
  bicepsMm?: number | undefined;          // Bíceps
  supraespinalMm?: number | undefined;    // Supra-espinal (para somatotipo)
  skinfoldProtocol?: string | undefined;
  skinfoldNotes?: string | undefined;

  // ===== DIÂMETROS ÓSSEOS (cm) =====
  humerusBicondylarCm?: number | undefined;  // Bi-epicondilar do úmero
  femurBicondylarCm?: number | undefined;    // Bi-epicondilar do fêmur
  wristBistyloidCm?: number | undefined;     // Bi-estiloide (punho)

  // ===== BIOIMPEDÂNCIA (dados do InBody/similar) =====
  bfPercent?: number | undefined;              // % gordura corporal
  ffmKg?: number | undefined;                  // Massa livre de gordura
  skeletalMuscleMassKg?: number | undefined;   // Massa muscular esquelética
  tbwL?: number | undefined;                   // Água corporal total
  ecwL?: number | undefined;                   // Água extracelular
  icwL?: number | undefined;                   // Água intracelular
  visceralFatIndex?: number | undefined;       // Índice de gordura visceral
  visceralFatAreaCm2?: number | undefined;     // Área de gordura visceral (cm²)
  phaseAngleDeg?: number | undefined;          // Ângulo de fase (graus)

  // ===== ANÁLISE SEGMENTAR (bioimpedância) =====
  leanMassRightArmKg?: number | undefined;
  leanMassLeftArmKg?: number | undefined;
  leanMassTrunkKg?: number | undefined;
  leanMassRightLegKg?: number | undefined;
  leanMassLeftLegKg?: number | undefined;
  fatMassRightArmKg?: number | undefined;
  fatMassLeftArmKg?: number | undefined;
  fatMassTrunkKg?: number | undefined;
  fatMassRightLegKg?: number | undefined;
  fatMassLeftLegKg?: number | undefined;
  ecwRightArmL?: number | undefined;
  ecwLeftArmL?: number | undefined;
  ecwTrunkL?: number | undefined;
  ecwRightLegL?: number | undefined;
  ecwLeftLegL?: number | undefined;
  phaseAngleRightArmDeg?: number | undefined;
  phaseAngleLeftArmDeg?: number | undefined;
  phaseAngleTrunkDeg?: number | undefined;
  phaseAngleRightLegDeg?: number | undefined;
  phaseAngleLeftLegDeg?: number | undefined;

  // ===== DADOS DIETÉTICOS/ATIVIDADE =====
  activityLevel?: "SEDENTARIO" | "LEVE" | "MODERADO" | "INTENSO" | "ATLETA" | undefined;
  estimatedIntakeKcal?: number | undefined;
  exerciseEnergyExpenditureKcal?: number | undefined;

  // ===== METAS DO PACIENTE =====
  targetBfPercent?: number | undefined;        // % gordura alvo
  targetWeightKg?: number | undefined;         // Peso alvo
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
