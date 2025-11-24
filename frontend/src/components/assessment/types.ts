export type ActivityLevel = 'SEDENTARIO' | 'LEVE' | 'MODERADO' | 'INTENSO' | 'ATLETA';

export interface AssessmentWizardFormData {
  dateTime: string;
  weightKg: string;
  bfPercent: string;
  activityLevel: ActivityLevel;

  // ===== MEDIDAS LINEARES =====
  heightM: string;

  // ===== CIRCUNFERÊNCIAS (cm) =====
  waistCm: string;           // Cintura
  hipCm: string;             // Quadril
  neckCm: string;            // Pescoço
  chestCm: string;           // Tórax/Peito
  abdomenCm: string;         // Abdômen (umbilical)
  armRelaxedRightCm: string; // Braço direito relaxado
  armRelaxedLeftCm: string;  // Braço esquerdo relaxado
  armFlexedRightCm: string;  // Braço direito contraído
  armFlexedLeftCm: string;   // Braço esquerdo contraído
  forearmRightCm: string;    // Antebraço direito
  forearmLeftCm: string;     // Antebraço esquerdo
  thighProximalRightCm: string; // Coxa proximal direita
  thighProximalLeftCm: string;  // Coxa proximal esquerda
  thighMedialRightCm: string;   // Coxa medial direita
  thighMedialLeftCm: string;    // Coxa medial esquerda
  calfRightCm: string;       // Panturrilha direita
  calfLeftCm: string;        // Panturrilha esquerda

  // Campos antigos para compatibilidade
  thighCm: string;
  armCm: string;
  calfCm: string;

  // ===== DOBRAS CUTÂNEAS (mm) =====
  tricepsMm: string;         // Tríceps
  subscapularMm: string;     // Subescapular
  suprailiacMm: string;      // Supra-ilíaca
  abdominalMm: string;       // Abdominal
  thighMm: string;           // Coxa
  chestMm: string;           // Peitoral
  midaxillaryMm: string;     // Axilar média
  calfMm: string;            // Panturrilha
  bicepsMm: string;          // Bíceps
  supraespinalMm: string;    // Supra-espinal (para somatotipo)
  skinfoldProtocol: string;
  skinfoldNotes: string;

  // ===== DIÂMETROS ÓSSEOS (cm) =====
  humerusBicondylarCm: string;  // Bi-epicondilar do úmero
  femurBicondylarCm: string;    // Bi-epicondilar do fêmur
  wristBistyloidCm: string;     // Bi-estiloide (punho)

  // ===== BIOIMPEDÂNCIA =====
  ffmKg: string;                  // Massa livre de gordura
  skeletalMuscleKg: string;       // Massa muscular esquelética
  visceralFatIndex: string;       // Índice de gordura visceral
  visceralFatAreaCm2: string;     // Área de gordura visceral (cm²)
  tbwL: string;                   // Água corporal total
  ecwL: string;                   // Água extracelular
  icwL: string;                   // Água intracelular
  phaseAngleDeg: string;          // Ângulo de fase (graus)
  proteinMassKg: string;
  mineralMassKg: string;

  // ===== ANÁLISE SEGMENTAR (bioimpedância) =====
  leanMassRightArmKg: string;
  leanMassLeftArmKg: string;
  leanMassTrunkKg: string;
  leanMassRightLegKg: string;
  leanMassLeftLegKg: string;
  fatMassRightArmKg: string;
  fatMassLeftArmKg: string;
  fatMassTrunkKg: string;
  fatMassRightLegKg: string;
  fatMassLeftLegKg: string;

  // ===== DADOS DIETÉTICOS/ATIVIDADE =====
  estimatedIntakeKcal: string;
  exerciseEnergyExpenditureKcal: string;

  // ===== METAS DO PACIENTE =====
  targetBfPercent: string;        // % gordura alvo
  targetWeightKg: string;         // Peso alvo
}

export interface AssessmentStepProps {
  formData: AssessmentWizardFormData;
  onChange: (values: Partial<AssessmentWizardFormData>) => void;
}

// Função para criar um formulário vazio
export function createEmptyFormData(): AssessmentWizardFormData {
  return {
    dateTime: new Date().toISOString().split('T')[0] ?? '',
    weightKg: '',
    bfPercent: '',
    activityLevel: 'SEDENTARIO',
    heightM: '',
    waistCm: '',
    hipCm: '',
    neckCm: '',
    chestCm: '',
    abdomenCm: '',
    armRelaxedRightCm: '',
    armRelaxedLeftCm: '',
    armFlexedRightCm: '',
    armFlexedLeftCm: '',
    forearmRightCm: '',
    forearmLeftCm: '',
    thighProximalRightCm: '',
    thighProximalLeftCm: '',
    thighMedialRightCm: '',
    thighMedialLeftCm: '',
    calfRightCm: '',
    calfLeftCm: '',
    thighCm: '',
    armCm: '',
    calfCm: '',
    tricepsMm: '',
    subscapularMm: '',
    suprailiacMm: '',
    abdominalMm: '',
    thighMm: '',
    chestMm: '',
    midaxillaryMm: '',
    calfMm: '',
    bicepsMm: '',
    supraespinalMm: '',
    skinfoldProtocol: '',
    skinfoldNotes: '',
    humerusBicondylarCm: '',
    femurBicondylarCm: '',
    wristBistyloidCm: '',
    ffmKg: '',
    skeletalMuscleKg: '',
    visceralFatIndex: '',
    visceralFatAreaCm2: '',
    tbwL: '',
    ecwL: '',
    icwL: '',
    phaseAngleDeg: '',
    proteinMassKg: '',
    mineralMassKg: '',
    leanMassRightArmKg: '',
    leanMassLeftArmKg: '',
    leanMassTrunkKg: '',
    leanMassRightLegKg: '',
    leanMassLeftLegKg: '',
    fatMassRightArmKg: '',
    fatMassLeftArmKg: '',
    fatMassTrunkKg: '',
    fatMassRightLegKg: '',
    fatMassLeftLegKg: '',
    estimatedIntakeKcal: '',
    exerciseEnergyExpenditureKcal: '',
    targetBfPercent: '',
    targetWeightKg: '',
  };
}
