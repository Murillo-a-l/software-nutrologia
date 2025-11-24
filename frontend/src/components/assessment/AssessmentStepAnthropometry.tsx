import type { AssessmentStepProps, AssessmentWizardFormData } from './types';

type AnthropometryFieldKey = keyof Pick<
  AssessmentWizardFormData,
  | 'heightM'
  | 'waistCm'
  | 'hipCm'
  | 'neckCm'
  | 'chestCm'
  | 'abdomenCm'
  | 'armRelaxedRightCm'
  | 'armRelaxedLeftCm'
  | 'armFlexedRightCm'
  | 'armFlexedLeftCm'
  | 'forearmRightCm'
  | 'forearmLeftCm'
  | 'thighProximalRightCm'
  | 'thighProximalLeftCm'
  | 'thighMedialRightCm'
  | 'thighMedialLeftCm'
  | 'calfRightCm'
  | 'calfLeftCm'
  | 'humerusBicondylarCm'
  | 'femurBicondylarCm'
  | 'wristBistyloidCm'
>;

type AnthropometryField = {
  key: AnthropometryFieldKey;
  label: string;
  placeholder: string;
  step: string;
  required?: boolean;
};

type FieldSection = {
  title: string;
  description: string;
  fields: AnthropometryField[];
};

const anthropometrySections: FieldSection[] = [
  {
    title: 'Medidas Básicas',
    description: 'Altura e circunferências principais',
    fields: [
      { key: 'heightM', label: 'Altura (m)', placeholder: '1.70', step: '0.01', required: true },
      { key: 'waistCm', label: 'Cintura (cm)', placeholder: '80', step: '0.1' },
      { key: 'hipCm', label: 'Quadril (cm)', placeholder: '95', step: '0.1' },
      { key: 'neckCm', label: 'Pescoço (cm)', placeholder: '35', step: '0.1' },
      { key: 'chestCm', label: 'Tórax (cm)', placeholder: '95', step: '0.1' },
      { key: 'abdomenCm', label: 'Abdômen umbilical (cm)', placeholder: '85', step: '0.1' },
    ],
  },
  {
    title: 'Membros Superiores',
    description: 'Braços e antebraços (direito e esquerdo)',
    fields: [
      { key: 'armRelaxedRightCm', label: 'Braço relaxado D (cm)', placeholder: '30', step: '0.1' },
      { key: 'armRelaxedLeftCm', label: 'Braço relaxado E (cm)', placeholder: '30', step: '0.1' },
      { key: 'armFlexedRightCm', label: 'Braço contraído D (cm)', placeholder: '32', step: '0.1' },
      { key: 'armFlexedLeftCm', label: 'Braço contraído E (cm)', placeholder: '32', step: '0.1' },
      { key: 'forearmRightCm', label: 'Antebraço D (cm)', placeholder: '26', step: '0.1' },
      { key: 'forearmLeftCm', label: 'Antebraço E (cm)', placeholder: '26', step: '0.1' },
    ],
  },
  {
    title: 'Membros Inferiores',
    description: 'Coxas e panturrilhas (direito e esquerdo)',
    fields: [
      { key: 'thighProximalRightCm', label: 'Coxa proximal D (cm)', placeholder: '55', step: '0.1' },
      { key: 'thighProximalLeftCm', label: 'Coxa proximal E (cm)', placeholder: '55', step: '0.1' },
      { key: 'thighMedialRightCm', label: 'Coxa medial D (cm)', placeholder: '50', step: '0.1' },
      { key: 'thighMedialLeftCm', label: 'Coxa medial E (cm)', placeholder: '50', step: '0.1' },
      { key: 'calfRightCm', label: 'Panturrilha D (cm)', placeholder: '36', step: '0.1' },
      { key: 'calfLeftCm', label: 'Panturrilha E (cm)', placeholder: '36', step: '0.1' },
    ],
  },
  {
    title: 'Diâmetros Ósseos',
    description: 'Para cálculo de somatotipo Heath-Carter',
    fields: [
      { key: 'humerusBicondylarCm', label: 'Úmero bi-epicondilar (cm)', placeholder: '6.5', step: '0.1' },
      { key: 'femurBicondylarCm', label: 'Fêmur bi-epicondilar (cm)', placeholder: '9.5', step: '0.1' },
      { key: 'wristBistyloidCm', label: 'Punho bi-estiloide (cm)', placeholder: '5.5', step: '0.1' },
    ],
  },
];

export function AssessmentStepAnthropometry({ formData, onChange }: AssessmentStepProps) {
  const handleChange = (key: AnthropometryFieldKey, value: string) => {
    onChange({ [key]: value } as Partial<AssessmentWizardFormData>);
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-semibold text-primary">Antropometria</h2>
        <p className="text-sm text-gray-600">
          Registre as circunferências, diâmetros ósseos e medidas lineares para cálculo de
          índices antropométricos, somatotipo e fracionamento de 5 componentes.
        </p>
      </div>

      {anthropometrySections.map((section) => (
        <div key={section.title} className="space-y-4">
          <div className="border-b border-gray-200 pb-2">
            <h3 className="text-lg font-medium text-gray-800">{section.title}</h3>
            <p className="text-xs text-gray-500">{section.description}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {section.fields.map((field) => (
              <div key={field.key} className="space-y-1.5">
                <label className="text-sm font-medium text-primary">
                  {field.label}
                  {field.required && <span className="ml-1 text-danger">*</span>}
                </label>
                <input
                  type="number"
                  step={field.step}
                  value={formData[field.key]}
                  placeholder={field.placeholder}
                  onChange={(event) => handleChange(field.key, event.target.value)}
                  className="w-full rounded-2xl border border-border bg-white px-4 py-2 text-sm focus:border-transparent focus:ring-2 focus:ring-accent"
                />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
