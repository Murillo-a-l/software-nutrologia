import express from 'express';
import cors from 'cors';
import * as fs from 'fs';
import * as path from 'path';
import { calculateMetrics } from '../calc/calculateMetrics.js';
import type { AssessmentInput, PatientBasic } from '../domain/types.js';
import * as patientService from '../services/patientService.js';
import * as assessmentService from '../services/assessmentService.js';
import * as clinicalIntakeService from '../services/clinicalIntakeService.js';
import { generateAssessmentReportPdf } from '../reports/assessmentReport.js';
import * as authService from '../services/authService.js';
import { authenticate, optionalAuth, authorize } from './authMiddleware.js';

const app = express();
const port = process.env.PORT || 3000;

// Middleware para CORS (permitir requisições do frontend)
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:3000'],
  credentials: true
}));

// Middleware para parsear JSON
app.use(express.json());

// ============================================================================
// FUNÇÕES AUXILIARES
// ============================================================================

/**
 * Converte data do formato brasileiro (DD/MM/YYYY) para ISO (YYYY-MM-DD)
 */
function convertBrazilianDateToISO(dateStr: string): string | null {
  // dateStr = "DD/MM/YYYY"
  const parts = dateStr.split("/");
  if (parts.length !== 3) return null;

  const [day, month, year] = parts.map(Number);

  if (!day || !month || !year) return null;
  if (month < 1 || month > 12) return null;
  if (day < 1 || day > 31) return null;
  if (year < 1900 || year > 2100) return null;

  // Cria ISO: YYYY-MM-DD
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/**
 * Converte Date para formato brasileiro DD/MM/YYYY
 */
function convertDateToBrazilian(date: Date): string {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}

/**
 * Valida os campos obrigatórios do paciente
 */
function validatePatient(patient: any): { valid: boolean; error?: string } {
  if (!patient) {
    return { valid: false, error: "Campo 'patient' é obrigatório" };
  }

  if (!patient.name || typeof patient.name !== 'string') {
    return { valid: false, error: "Campo 'patient.name' é obrigatório e deve ser string" };
  }

  if (!patient.birthDate || typeof patient.birthDate !== 'string') {
    return { valid: false, error: "Campo 'patient.birthDate' é obrigatório e deve ser string no formato DD/MM/YYYY" };
  }

  if (!patient.sex || !['M', 'F', 'OUTRO'].includes(patient.sex)) {
    return { valid: false, error: "Campo 'patient.sex' deve ser 'M', 'F' ou 'OUTRO'" };
  }

  if (typeof patient.heightM !== 'number' || patient.heightM <= 0) {
    return { valid: false, error: "Campo 'patient.heightM' é obrigatório e deve ser um número positivo" };
  }

  return { valid: true };
}

/**
 * Valida os campos obrigatórios da avaliação
 */
function validateAssessment(assessment: any): { valid: boolean; error?: string } {
  if (!assessment) {
    return { valid: false, error: "Campo 'assessment' é obrigatório" };
  }

  if (typeof assessment.weightKg !== 'number' || assessment.weightKg <= 0) {
    return { valid: false, error: "Campo 'assessment.weightKg' é obrigatório e deve ser um número positivo" };
  }

  return { valid: true };
}

// ============================================================================
// ROTAS - HEALTH CHECK
// ============================================================================

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// ============================================================================
// ROTAS - AUTENTICAÇÃO
// ============================================================================

/**
 * POST /auth/register - Registrar novo usuário
 */
app.post('/auth/register', async (req, res) => {
  console.log('[POST /auth/register] Registrando novo usuário...');

  try {
    const { email, password, name, role } = req.body;

    // Validações
    if (!email || !password || !name) {
      return res.status(400).json({
        error: 'Email, senha e nome são obrigatórios'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        error: 'Senha deve ter pelo menos 6 caracteres'
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        error: 'Email inválido'
      });
    }

    const result = await authService.register({ email, password, name, role });

    if (!result.success) {
      return res.status(400).json({ error: result.message });
    }

    console.log('[POST /auth/register] Usuário registrado:', result.user?.email);
    res.status(201).json({
      message: 'Usuário criado com sucesso',
      token: result.token,
      user: result.user
    });
  } catch (error) {
    console.error('[POST /auth/register] Erro:', error);
    res.status(500).json({
      error: 'Erro ao registrar usuário',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    });
  }
});

/**
 * POST /auth/login - Fazer login
 */
app.post('/auth/login', async (req, res) => {
  console.log('[POST /auth/login] Tentativa de login...');

  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        error: 'Email e senha são obrigatórios'
      });
    }

    const result = await authService.login({ email, password });

    if (!result.success) {
      console.log('[POST /auth/login] Falha no login:', result.message);
      return res.status(401).json({ error: result.message });
    }

    console.log('[POST /auth/login] Login bem-sucedido:', result.user?.email);
    res.json({
      message: 'Login realizado com sucesso',
      token: result.token,
      user: result.user
    });
  } catch (error) {
    console.error('[POST /auth/login] Erro:', error);
    res.status(500).json({
      error: 'Erro ao fazer login',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    });
  }
});

/**
 * GET /auth/me - Retorna dados do usuário autenticado
 */
app.get('/auth/me', authenticate, async (req, res) => {
  try {
    const user = await authService.findUserById(req.user!.id);

    if (!user) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }

    res.json({ user });
  } catch (error) {
    console.error('[GET /auth/me] Erro:', error);
    res.status(500).json({
      error: 'Erro ao buscar dados do usuário'
    });
  }
});

/**
 * POST /auth/change-password - Alterar senha
 */
app.post('/auth/change-password', authenticate, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        error: 'Senha atual e nova senha são obrigatórias'
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        error: 'Nova senha deve ter pelo menos 6 caracteres'
      });
    }

    const result = await authService.changePassword(req.user!.id, currentPassword, newPassword);

    if (!result.success) {
      return res.status(400).json({ error: result.message });
    }

    res.json({ message: result.message });
  } catch (error) {
    console.error('[POST /auth/change-password] Erro:', error);
    res.status(500).json({
      error: 'Erro ao alterar senha'
    });
  }
});

// ============================================================================
// ROTAS - CÁLCULOS (SEM PERSISTÊNCIA)
// ============================================================================

app.post('/calculate', (req, res) => {
  console.log('[POST /calculate] Recebendo requisição...');

  try {
    const { patient: patientData, assessment: assessmentData } = req.body;

    // Validação do paciente
    const patientValidation = validatePatient(patientData);
    if (!patientValidation.valid) {
      console.log('[POST /calculate] Erro de validação:', patientValidation.error);
      return res.status(400).json({ error: patientValidation.error });
    }

    // Validação da avaliação
    const assessmentValidation = validateAssessment(assessmentData);
    if (!assessmentValidation.valid) {
      console.log('[POST /calculate] Erro de validação:', assessmentValidation.error);
      return res.status(400).json({ error: assessmentValidation.error });
    }

    // Converte birthDate de DD/MM/YYYY para Date
    const isoBirthDate = convertBrazilianDateToISO(patientData.birthDate);
    if (!isoBirthDate) {
      console.log('[POST /calculate] Formato de data de nascimento inválido:', patientData.birthDate);
      return res.status(400).json({
        error: "Formato de 'patient.birthDate' inválido. Use DD/MM/YYYY (exemplo: 21/03/1995)"
      });
    }
    const birthDate = new Date(isoBirthDate);

    // Converte dateTime se fornecido, senão usa data atual
    let assessmentDateTime = new Date();
    if (assessmentData.dateTime) {
      const isoDateTime = convertBrazilianDateToISO(assessmentData.dateTime);
      if (!isoDateTime) {
        console.log('[POST /calculate] Formato de data de avaliação inválido:', assessmentData.dateTime);
        return res.status(400).json({
          error: "Formato de 'assessment.dateTime' inválido. Use DD/MM/YYYY (exemplo: 16/11/2024)"
        });
      }
      assessmentDateTime = new Date(isoDateTime);
    }

    // Constrói objeto PatientBasic
    const patient: PatientBasic = {
      id: patientData.id || 'temp',
      name: patientData.name,
      birthDate: birthDate,
      sex: patientData.sex,
      heightM: patientData.heightM,
    };

    // Constrói objeto AssessmentInput
    const assessment: AssessmentInput = {
      patientId: patient.id,
      dateTime: assessmentDateTime,
      weightKg: assessmentData.weightKg,
      waistCm: assessmentData.waistCm,
      hipCm: assessmentData.hipCm,
      neckCm: assessmentData.neckCm,
      bfPercent: assessmentData.bfPercent,
      ffmKg: assessmentData.ffmKg,
      skeletalMuscleMassKg: assessmentData.skeletalMuscleMassKg,
      tbwL: assessmentData.tbwL,
      ecwL: assessmentData.ecwL,
      icwL: assessmentData.icwL,
      visceralFatIndex: assessmentData.visceralFatIndex,
      phaseAngleDeg: assessmentData.phaseAngleDeg,
      activityLevel: assessmentData.activityLevel,
      estimatedIntakeKcal: assessmentData.estimatedIntakeKcal,
      exerciseEnergyExpenditureKcal: assessmentData.exerciseEnergyExpenditureKcal,
      // Skinfold measurements
      tricepsMm: assessmentData.tricepsMm,
      subscapularMm: assessmentData.subscapularMm,
      suprailiacMm: assessmentData.suprailiacMm,
      abdominalMm: assessmentData.abdominalMm,
      thighMm: assessmentData.thighMm,
      chestMm: assessmentData.chestMm,
      midaxillaryMm: assessmentData.midaxillaryMm,
      skinfoldProtocol: assessmentData.skinfoldProtocol,
      skinfoldNotes: assessmentData.skinfoldNotes,
    };

    // Calcula as métricas
    console.log('[POST /calculate] Calculando métricas para paciente:', patient.name);
    const metrics = calculateMetrics(assessment, patient);

    console.log('[POST /calculate] Métricas calculadas com sucesso');

    // Retorna resposta
    return res.status(200).json({
      patient: {
        id: patient.id,
        name: patient.name,
        birthDate: patientData.birthDate, // retorna no formato original (DD/MM/YYYY)
        sex: patient.sex,
        heightM: patient.heightM,
      },
      assessment: {
        ...assessmentData,
        dateTime: assessmentData.dateTime || new Date().toISOString(),
      },
      metrics,
    });

  } catch (error) {
    console.error('[POST /calculate] Erro interno:', error);
    return res.status(500).json({
      error: 'Erro interno do servidor ao processar cálculos',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    });
  }
});

// ============================================================================
// ROTAS - PACIENTES
// ============================================================================

/**
 * POST /patients - Criar novo paciente
 */
app.post('/patients', async (req, res) => {
  console.log('[POST /patients] Criando novo paciente...');

  try {
    const { name, sex, birthDate, heightM } = req.body;

    // Validação
    if (!name || typeof name !== 'string') {
      return res.status(400).json({ error: "Campo 'name' é obrigatório" });
    }

    if (!sex || !['M', 'F', 'OUTRO'].includes(sex)) {
      return res.status(400).json({ error: "Campo 'sex' deve ser 'M', 'F' ou 'OUTRO'" });
    }

    if (!birthDate || typeof birthDate !== 'string') {
      return res.status(400).json({ error: "Campo 'birthDate' é obrigatório (formato DD/MM/YYYY)" });
    }

    if (typeof heightM !== 'number' || heightM <= 0) {
      return res.status(400).json({ error: "Campo 'heightM' é obrigatório e deve ser positivo" });
    }

    // Converte data
    const isoBirthDate = convertBrazilianDateToISO(birthDate);
    if (!isoBirthDate) {
      return res.status(400).json({
        error: "Formato de 'birthDate' inválido. Use DD/MM/YYYY (exemplo: 21/03/1995)"
      });
    }

    const patient = await patientService.createPatient({
      name,
      sex,
      birthDate: new Date(isoBirthDate),
      heightM,
    });

    console.log('[POST /patients] Paciente criado:', patient.id);

    return res.status(201).json({
      ...patient,
      birthDate: convertDateToBrazilian(patient.birthDate),
    });

  } catch (error) {
    console.error('[POST /patients] Erro:', error);
    return res.status(500).json({
      error: 'Erro ao criar paciente',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    });
  }
});

/**
 * GET /patients/:id - Buscar paciente por ID
 */
app.get('/patients/:id', async (req, res) => {
  console.log('[GET /patients/:id] Buscando paciente:', req.params.id);

  try {
    const patient = await patientService.getPatientById(req.params.id);

    if (!patient) {
      return res.status(404).json({ error: 'Paciente não encontrado' });
    }

    return res.json({
      ...patient,
      birthDate: convertDateToBrazilian(patient.birthDate),
      assessments: patient.assessments?.map(a => ({
        ...a,
        dateTime: convertDateToBrazilian(a.dateTime),
      })),
    });

  } catch (error) {
    console.error('[GET /patients/:id] Erro:', error);
    return res.status(500).json({
      error: 'Erro ao buscar paciente',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    });
  }
});

/**
 * GET /patients - Listar todos os pacientes
 */
app.get('/patients', async (req, res) => {
  console.log('[GET /patients] Listando pacientes...');

  try {
    const patients = await patientService.listPatients();

    return res.json(
      patients.map(p => ({
        ...p,
        birthDate: convertDateToBrazilian(p.birthDate),
        assessments: p.assessments?.map(a => ({
          ...a,
          dateTime: convertDateToBrazilian(a.dateTime),
        })),
      }))
    );

  } catch (error) {
    console.error('[GET /patients] Erro:', error);
    return res.status(500).json({
      error: 'Erro ao listar pacientes',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    });
  }
});

// ============================================================================
// ROTAS - AVALIAÇÕES
// ============================================================================

/**
 * POST /patients/:id/assessments - Criar nova avaliação para um paciente
 */
app.post('/patients/:id/assessments', async (req, res) => {
  console.log('[POST /patients/:id/assessments] Criando avaliação para paciente:', req.params.id);

  try {
    const patientId = req.params.id;
    const assessmentData = req.body;

    // Validação
    if (typeof assessmentData.weightKg !== 'number' || assessmentData.weightKg <= 0) {
      return res.status(400).json({
        error: "Campo 'weightKg' é obrigatório e deve ser positivo"
      });
    }

    // Converte dateTime se fornecido, senão usa data atual
    let dateTime: Date = new Date();
    if (assessmentData.dateTime) {
      const isoDate = convertBrazilianDateToISO(assessmentData.dateTime);
      if (!isoDate) {
        return res.status(400).json({
          error: "Formato de 'dateTime' inválido. Use DD/MM/YYYY"
        });
      }
      dateTime = new Date(isoDate);
    }

    const assessment = await assessmentService.createAssessment({
      patientId,
      dateTime,
      weightKg: assessmentData.weightKg,
      bfPercent: assessmentData.bfPercent,
      waistCm: assessmentData.waistCm,
      hipCm: assessmentData.hipCm,
      neckCm: assessmentData.neckCm,
      skeletalMuscleKg: assessmentData.skeletalMuscleKg,
      ffmKg: assessmentData.ffmKg,
      visceralFatIndex: assessmentData.visceralFatIndex,
      tbwL: assessmentData.tbwL,
      ecwL: assessmentData.ecwL,
      icwL: assessmentData.icwL,
      phaseAngleDeg: assessmentData.phaseAngleDeg,
      activityLevel: assessmentData.activityLevel,
      estimatedIntakeKcal: assessmentData.estimatedIntakeKcal,
      exerciseEnergyExpenditureKcal: assessmentData.exerciseEnergyExpenditureKcal,
      // Skinfold measurements
      tricepsMm: assessmentData.tricepsMm,
      subscapularMm: assessmentData.subscapularMm,
      suprailiacMm: assessmentData.suprailiacMm,
      abdominalMm: assessmentData.abdominalMm,
      thighMm: assessmentData.thighMm,
      chestMm: assessmentData.chestMm,
      midaxillaryMm: assessmentData.midaxillaryMm,
      skinfoldProtocol: assessmentData.skinfoldProtocol,
      skinfoldNotes: assessmentData.skinfoldNotes,
    });

    console.log('[POST /patients/:id/assessments] Avaliação criada:', assessment?.id);

    return res.status(201).json({
      ...assessment,
      dateTime: assessment ? convertDateToBrazilian(assessment.dateTime) : null,
      patient: assessment?.patient ? {
        ...assessment.patient,
        birthDate: convertDateToBrazilian(assessment.patient.birthDate),
      } : null,
    });

  } catch (error) {
    console.error('[POST /patients/:id/assessments] Erro:', error);
    return res.status(500).json({
      error: 'Erro ao criar avaliação',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    });
  }
});

/**
 * GET /patients/:id/assessments - Listar avaliações de um paciente
 */
app.get('/patients/:id/assessments', async (req, res) => {
  console.log('[GET /patients/:id/assessments] Listando avaliações do paciente:', req.params.id);

  try {
    const assessments = await assessmentService.getAssessmentsByPatientId(req.params.id);

    return res.json(
      assessments.map(a => ({
        ...a,
        dateTime: convertDateToBrazilian(a.dateTime),
      }))
    );

  } catch (error) {
    console.error('[GET /patients/:id/assessments] Erro:', error);
    return res.status(500).json({
      error: 'Erro ao listar avaliações',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    });
  }
});

/**
 * GET /assessments/:id - Buscar avaliação por ID
 */
app.get('/assessments/:id', async (req, res) => {
  console.log('[GET /assessments/:id] Buscando avaliação:', req.params.id);

  try {
    const assessment = await assessmentService.getAssessmentById(req.params.id);

    if (!assessment) {
      return res.status(404).json({ error: 'Avaliação não encontrada' });
    }

    return res.json({
      ...assessment,
      dateTime: convertDateToBrazilian(assessment.dateTime),
      patient: assessment.patient ? {
        ...assessment.patient,
        birthDate: convertDateToBrazilian(assessment.patient.birthDate),
      } : null,
    });

  } catch (error) {
    console.error('[GET /assessments/:id] Erro:', error);
    return res.status(500).json({
      error: 'Erro ao buscar avaliação',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    });
  }
});

/**
 * GET /assessments/:id/report - Gerar PDF da avaliação
 */
app.get('/assessments/:id/report', async (req, res) => {
  console.log('[GET /assessments/:id/report] Gerando PDF para avaliação:', req.params.id);

  try {
    const pdfBuffer = await generateAssessmentReportPdf(req.params.id);

    // Configurar headers para download do PDF
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="relatorio-avaliacao-${req.params.id}.pdf"`);
    res.setHeader('Content-Length', pdfBuffer.length);

    // Enviar PDF
    res.send(pdfBuffer);

    console.log('[GET /assessments/:id/report] PDF gerado com sucesso');
  } catch (error) {
    console.error('[GET /assessments/:id/report] Erro:', error);

    if (error instanceof Error && error.message.includes('não encontrad')) {
      return res.status(404).json({
        error: error.message
      });
    }

    if (error instanceof Error && error.message.includes('métricas')) {
      return res.status(400).json({
        error: error.message
      });
    }

    return res.status(500).json({
      error: 'Erro ao gerar relatório PDF',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    });
  }
});

// ============================================================================
// ROTAS - ANAMNESE CLÍNICA
// ============================================================================

/**
 * POST /patients/:id/clinical-intake - Criar ou atualizar anamnese clínica
 */
app.post('/patients/:id/clinical-intake', async (req, res) => {
  console.log('[POST /patients/:id/clinical-intake] Salvando anamnese para paciente:', req.params.id);

  try {
    const patientId = req.params.id;
    const data = req.body;

    // Verifica se paciente existe
    const patient = await patientService.getPatientById(patientId);
    if (!patient) {
      return res.status(404).json({ error: 'Paciente não encontrado' });
    }

    const intake = await clinicalIntakeService.createOrUpdateClinicalIntake(patientId, {
      mainComplaint: data.mainComplaint,
      goals: data.goals,
      hasHypertension: data.hasHypertension,
      hasDiabetes: data.hasDiabetes,
      hasPrediabetes: data.hasPrediabetes,
      hasDyslipidemia: data.hasDyslipidemia,
      hasSteatosis: data.hasSteatosis,
      hasThyroidDisorder: data.hasThyroidDisorder,
      otherComorbidities: data.otherComorbidities,
      familyHistoryCV: data.familyHistoryCV,
      familyHistoryDM: data.familyHistoryDM,
      familyHistoryObesity: data.familyHistoryObesity,
      familyHistoryNotes: data.familyHistoryNotes,
      sleepHoursAvg: data.sleepHoursAvg,
      sleepQuality: data.sleepQuality,
      isSmoker: data.isSmoker,
      smokingDetails: data.smokingDetails,
      alcoholFrequency: data.alcoholFrequency,
      physicalActivityLevel: data.physicalActivityLevel,
      physicalActivityType: data.physicalActivityType,
      ultraProcessedFreq: data.ultraProcessedFreq,
      waterIntakeLiters: data.waterIntakeLiters,
      hasFatigue: data.hasFatigue,
      hasPerformanceDrop: data.hasPerformanceDrop,
      hasAmenorrhea: data.hasAmenorrhea,
      hasStressFractures: data.hasStressFractures,
      hasFrequentInfections: data.hasFrequentInfections,
      hasDigestiveIssues: data.hasDigestiveIssues,
      hasMoodChanges: data.hasMoodChanges,
      otherSymptoms: data.otherSymptoms,
      currentMedications: data.currentMedications,
      currentSupplements: data.currentSupplements,
      notes: data.notes,
    });

    console.log('[POST /patients/:id/clinical-intake] Anamnese salva:', intake.id);

    return res.status(201).json(intake);

  } catch (error) {
    console.error('[POST /patients/:id/clinical-intake] Erro:', error);
    return res.status(500).json({
      error: 'Erro ao salvar anamnese',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    });
  }
});

/**
 * GET /patients/:id/clinical-intake - Buscar anamnese clínica de um paciente
 */
app.get('/patients/:id/clinical-intake', async (req, res) => {
  console.log('[GET /patients/:id/clinical-intake] Buscando anamnese do paciente:', req.params.id);

  try {
    const intake = await clinicalIntakeService.getClinicalIntakeByPatientId(req.params.id);

    if (!intake) {
      return res.status(404).json({ error: 'Anamnese não encontrada para este paciente' });
    }

    return res.json(intake);

  } catch (error) {
    console.error('[GET /patients/:id/clinical-intake] Erro:', error);
    return res.status(500).json({
      error: 'Erro ao buscar anamnese',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    });
  }
});

// ============================================================================
// ROTAS - CONFIGURAÇÕES
// ============================================================================

const CONFIG_DIR = path.join(process.cwd(), 'data');
const ANAMNESIS_CONFIG_FILE = path.join(CONFIG_DIR, 'anamnesis-config.json');
const FORM_TEMPLATES_FILE = path.join(CONFIG_DIR, 'form-templates.json');

// Ensure config directory exists
if (!fs.existsSync(CONFIG_DIR)) {
  fs.mkdirSync(CONFIG_DIR, { recursive: true });
}

/**
 * GET /settings/anamnesis-config - Buscar configuração da anamnese
 */
app.get('/settings/anamnesis-config', (req, res) => {
  console.log('[GET /settings/anamnesis-config] Buscando configuração...');

  try {
    if (fs.existsSync(ANAMNESIS_CONFIG_FILE)) {
      const configData = fs.readFileSync(ANAMNESIS_CONFIG_FILE, 'utf-8');
      const config = JSON.parse(configData);
      return res.json(config);
    }

    // Return 404 if no config exists (frontend will use defaults)
    return res.status(404).json({ error: 'Configuração não encontrada' });

  } catch (error) {
    console.error('[GET /settings/anamnesis-config] Erro:', error);
    return res.status(500).json({
      error: 'Erro ao buscar configuração',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    });
  }
});

/**
 * POST /settings/anamnesis-config - Salvar configuração da anamnese
 */
app.post('/settings/anamnesis-config', (req, res) => {
  console.log('[POST /settings/anamnesis-config] Salvando configuração...');

  try {
    const config = req.body;

    // Validate config structure
    if (!config.comorbidities || !config.familyHistory || !config.redsSymptoms || !config.treatmentGoals) {
      return res.status(400).json({ error: 'Configuração inválida: faltam seções obrigatórias' });
    }

    // Save to file
    fs.writeFileSync(ANAMNESIS_CONFIG_FILE, JSON.stringify(config, null, 2), 'utf-8');

    console.log('[POST /settings/anamnesis-config] Configuração salva com sucesso');

    return res.status(200).json(config);

  } catch (error) {
    console.error('[POST /settings/anamnesis-config] Erro:', error);
    return res.status(500).json({
      error: 'Erro ao salvar configuração',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    });
  }
});

/**
 * GET /settings/form-templates - Buscar todos os templates de formulário
 */
app.get('/settings/form-templates', (req, res) => {
  console.log('[GET /settings/form-templates] Buscando templates...');

  try {
    if (fs.existsSync(FORM_TEMPLATES_FILE)) {
      const templatesData = fs.readFileSync(FORM_TEMPLATES_FILE, 'utf-8');
      const templates = JSON.parse(templatesData);
      return res.json(templates);
    }

    // Return empty array if no templates exist
    return res.json([]);

  } catch (error) {
    console.error('[GET /settings/form-templates] Erro:', error);
    return res.status(500).json({
      error: 'Erro ao buscar templates',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    });
  }
});

/**
 * GET /settings/form-templates/:id - Buscar template específico por ID
 */
app.get('/settings/form-templates/:id', (req, res) => {
  console.log('[GET /settings/form-templates/:id] Buscando template:', req.params.id);

  try {
    if (!fs.existsSync(FORM_TEMPLATES_FILE)) {
      return res.status(404).json({ error: 'Template não encontrado' });
    }

    const templatesData = fs.readFileSync(FORM_TEMPLATES_FILE, 'utf-8');
    const templates = JSON.parse(templatesData);
    const template = templates.find((t: any) => t.id === req.params.id);

    if (!template) {
      return res.status(404).json({ error: 'Template não encontrado' });
    }

    return res.json(template);

  } catch (error) {
    console.error('[GET /settings/form-templates/:id] Erro:', error);
    return res.status(500).json({
      error: 'Erro ao buscar template',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    });
  }
});

/**
 * POST /settings/form-templates - Salvar ou atualizar template de formulário
 */
app.post('/settings/form-templates', (req, res) => {
  console.log('[POST /settings/form-templates] Salvando template...');

  try {
    const template = req.body;

    // Validate template structure
    if (!template.id || !template.name || !template.sections) {
      return res.status(400).json({ error: 'Template inválido: faltam campos obrigatórios (id, name, sections)' });
    }

    // Load existing templates
    let templates: any[] = [];
    if (fs.existsSync(FORM_TEMPLATES_FILE)) {
      const templatesData = fs.readFileSync(FORM_TEMPLATES_FILE, 'utf-8');
      templates = JSON.parse(templatesData);
    }

    // Check if template already exists
    const existingIndex = templates.findIndex((t: any) => t.id === template.id);

    if (existingIndex >= 0) {
      // Update existing template
      templates[existingIndex] = {
        ...template,
        updatedAt: new Date().toISOString(),
      };
      console.log('[POST /settings/form-templates] Template atualizado:', template.id);
    } else {
      // Add new template
      templates.push({
        ...template,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
      console.log('[POST /settings/form-templates] Novo template criado:', template.id);
    }

    // Save to file
    fs.writeFileSync(FORM_TEMPLATES_FILE, JSON.stringify(templates, null, 2), 'utf-8');

    return res.status(200).json(templates[existingIndex >= 0 ? existingIndex : templates.length - 1]);

  } catch (error) {
    console.error('[POST /settings/form-templates] Erro:', error);
    return res.status(500).json({
      error: 'Erro ao salvar template',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    });
  }
});

/**
 * DELETE /settings/form-templates/:id - Deletar template de formulário
 */
app.delete('/settings/form-templates/:id', (req, res) => {
  console.log('[DELETE /settings/form-templates/:id] Deletando template:', req.params.id);

  try {
    if (!fs.existsSync(FORM_TEMPLATES_FILE)) {
      return res.status(404).json({ error: 'Template não encontrado' });
    }

    const templatesData = fs.readFileSync(FORM_TEMPLATES_FILE, 'utf-8');
    let templates = JSON.parse(templatesData);

    const initialLength = templates.length;
    templates = templates.filter((t: any) => t.id !== req.params.id);

    if (templates.length === initialLength) {
      return res.status(404).json({ error: 'Template não encontrado' });
    }

    // Save updated templates
    fs.writeFileSync(FORM_TEMPLATES_FILE, JSON.stringify(templates, null, 2), 'utf-8');

    console.log('[DELETE /settings/form-templates/:id] Template deletado:', req.params.id);

    return res.status(204).send();

  } catch (error) {
    console.error('[DELETE /settings/form-templates/:id] Erro:', error);
    return res.status(500).json({
      error: 'Erro ao deletar template',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    });
  }
});

// ============================================================================
// INICIALIZAÇÃO DO SERVIDOR
// ============================================================================

export const startServer = () => {
  app.listen(port, () => {
    console.log(`🚀 Server is running on http://localhost:${port}`);
    console.log(`\n📍 Endpoints disponíveis:`);
    console.log(`   💚 GET  /health`);
    console.log(`   📊 POST /calculate (cálculo sem persistência)`);
    console.log(`   👤 POST /patients`);
    console.log(`   👤 GET  /patients`);
    console.log(`   👤 GET  /patients/:id`);
    console.log(`   📋 POST /patients/:id/assessments`);
    console.log(`   📋 GET  /patients/:id/assessments`);
    console.log(`   📋 GET  /assessments/:id`);
    console.log(`   📄 GET  /assessments/:id/report (PDF)`);
    console.log(`   🏥 POST /patients/:id/clinical-intake`);
    console.log(`   🏥 GET  /patients/:id/clinical-intake`);
    console.log(`   ⚙️  GET  /settings/anamnesis-config`);
    console.log(`   ⚙️  POST /settings/anamnesis-config`);
    console.log(`   📝 GET  /settings/form-templates`);
    console.log(`   📝 GET  /settings/form-templates/:id`);
    console.log(`   📝 POST /settings/form-templates`);
    console.log(`   📝 DELETE /settings/form-templates/:id\n`);
  });
};
