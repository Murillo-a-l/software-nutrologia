import type { AssessmentStepProps, AssessmentWizardFormData } from './types';

type BioField = {
  key: keyof AssessmentWizardFormData;
  label: string;
  placeholder: string;
};

type BioSection = {
  title: string;
  description: string;
  fields: BioField[];
};

const bioimpedanceSections: BioSection[] = [
  {
    title: 'Composição Corporal',
    description: 'Dados de composição do equipamento de bioimpedância',
    fields: [
      { key: 'ffmKg', label: 'Massa livre de gordura (kg)', placeholder: '55.0' },
      { key: 'skeletalMuscleKg', label: 'Massa muscular esquelética (kg)', placeholder: '28.0' },
      { key: 'proteinMassKg', label: 'Proteína corporal (kg)', placeholder: '12.0' },
      { key: 'mineralMassKg', label: 'Minerais (kg)', placeholder: '4.0' },
    ],
  },
  {
    title: 'Gordura Visceral',
    description: 'Indicadores de gordura visceral',
    fields: [
      { key: 'visceralFatIndex', label: 'Índice de gordura visceral', placeholder: '8' },
      { key: 'visceralFatAreaCm2', label: 'Área de gordura visceral (cm²)', placeholder: '100' },
    ],
  },
  {
    title: 'Água Corporal',
    description: 'Distribuição de água e hidratação',
    fields: [
      { key: 'tbwL', label: 'Água corporal total (L)', placeholder: '40.0' },
      { key: 'ecwL', label: 'Água extracelular (L)', placeholder: '16.0' },
      { key: 'icwL', label: 'Água intracelular (L)', placeholder: '24.0' },
      { key: 'phaseAngleDeg', label: 'Ângulo de fase (°)', placeholder: '6.5' },
    ],
  },
  {
    title: 'Análise Segmentar - Massa Magra',
    description: 'Massa magra por segmento corporal',
    fields: [
      { key: 'leanMassRightArmKg', label: 'Braço direito (kg)', placeholder: '3.5' },
      { key: 'leanMassLeftArmKg', label: 'Braço esquerdo (kg)', placeholder: '3.4' },
      { key: 'leanMassTrunkKg', label: 'Tronco (kg)', placeholder: '25.0' },
      { key: 'leanMassRightLegKg', label: 'Perna direita (kg)', placeholder: '9.5' },
      { key: 'leanMassLeftLegKg', label: 'Perna esquerda (kg)', placeholder: '9.4' },
    ],
  },
  {
    title: 'Análise Segmentar - Massa Gorda',
    description: 'Massa gorda por segmento corporal',
    fields: [
      { key: 'fatMassRightArmKg', label: 'Braço direito (kg)', placeholder: '1.2' },
      { key: 'fatMassLeftArmKg', label: 'Braço esquerdo (kg)', placeholder: '1.1' },
      { key: 'fatMassTrunkKg', label: 'Tronco (kg)', placeholder: '10.0' },
      { key: 'fatMassRightLegKg', label: 'Perna direita (kg)', placeholder: '3.0' },
      { key: 'fatMassLeftLegKg', label: 'Perna esquerda (kg)', placeholder: '2.9' },
    ],
  },
];

export function AssessmentStepBioimpedance({ formData, onChange }: AssessmentStepProps) {
  const handleChange = (key: keyof AssessmentWizardFormData, value: string) => {
    onChange({ [key]: value } as Partial<AssessmentWizardFormData>);
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-semibold text-[#0c2332]">Bioimpedância</h2>
        <p className="text-sm text-[#4f5a63]">
          Dados de bioimpedância do InBody, Omron ou similar. Inclui análise segmentar para
          avaliação de simetria e distribuição de massa.
        </p>
      </div>

      {bioimpedanceSections.map((section) => (
        <div key={section.title} className="space-y-4">
          <div className="border-b border-gray-200 pb-2">
            <h3 className="text-lg font-medium text-gray-800">{section.title}</h3>
            <p className="text-xs text-gray-500">{section.description}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {section.fields.map((field) => (
              <div key={field.key} className="space-y-1.5">
                <label className="text-sm font-medium text-[#0c2332]">{field.label}</label>
                <input
                  type="number"
                  step="0.1"
                  value={formData[field.key]}
                  placeholder={field.placeholder}
                  onChange={(event) => handleChange(field.key, event.target.value)}
                  className="w-full rounded-2xl border border-[#e2e0db] bg-white px-4 py-2 text-sm focus:border-[#35d0a0] focus:outline-none"
                />
              </div>
            ))}
          </div>
        </div>
      ))}

      <p className="text-xs text-[#7a838b]">
        Integre com o equipamento InBody / Omron para preencher automaticamente. A análise
        segmentar permite identificar assimetrias e monitorar a evolução por região corporal.
      </p>
    </div>
  );
}
