import { randomUUID } from "crypto";
import type {
  Consultation,
  EngineConfig,
  Patient,
  Pharmacy,
  VaccineCountry,
  VaccineMapperEntry,
  VitusTheme,
  WizardPayload,
} from "@/lib/types";
import { readJsonFile, writeJsonFile } from "@/lib/server/store";

export const getCountries = async (): Promise<Record<string, VaccineCountry>> =>
  readJsonFile("../vaccine_data.json");

export const updateCountry = async (name: string, value: VaccineCountry) => {
  const data = { ...(await getCountries()), [name]: value };
  await writeJsonFile("../vaccine_data.json", data);
  return data[name];
};

export const deleteCountry = async (name: string) => {
  const data = { ...(await getCountries()) };
  delete data[name];
  await writeJsonFile("../vaccine_data.json", data);
};

export const getThemes = async (): Promise<VitusTheme[]> => readJsonFile("themes.json");

export const saveThemes = async (themes: VitusTheme[]) => writeJsonFile("themes.json", themes);

export const getActiveTheme = async (): Promise<VitusTheme> => {
  const themes = await getThemes();
  return themes.find((theme) => theme.isActive) ?? themes[0];
};

export const getEngineConfig = async (): Promise<EngineConfig> => readJsonFile("engine_config.json");

export const saveEngineConfig = async (config: EngineConfig) => writeJsonFile("engine_config.json", config);

export const getVaccineMapper = async (): Promise<VaccineMapperEntry[]> => readJsonFile("vaccine_mapper.json");

export const saveVaccineMapper = async (mapper: VaccineMapperEntry[]) => writeJsonFile("vaccine_mapper.json", mapper);

export const getPatients = async (): Promise<Patient[]> => readJsonFile("sysvak_patients.json");

export const savePatients = async (patients: Patient[]) => writeJsonFile("sysvak_patients.json", patients);

export const getPharmacies = async (): Promise<Pharmacy[]> => readJsonFile("pharmacies.json");

export const getConsultations = async (): Promise<Consultation[]> => readJsonFile("consultations.json");

export const saveConsultations = async (consultations: Consultation[]) => writeJsonFile("consultations.json", consultations);

export const createConsultation = async (
  payload: WizardPayload & { patientName: string; recommendations: Consultation["recommendations"]; flaggedReasons: string[] }
) => {
  const consultations = await getConsultations();
  const consultation: Consultation = {
    id: randomUUID(),
    patientNin: payload.applicantNin,
    patientName: payload.patientName,
    familyMembers: [payload.applicantNin, ...payload.dependants],
    destinations: payload.destinations,
    travelForm: payload,
    recommendations: payload.recommendations,
    status: payload.flaggedReasons.length > 0 ? "doctor_review" : "submitted",
    flaggedReasons: payload.flaggedReasons,
    createdAt: new Date().toISOString(),
  };
  consultations.unshift(consultation);
  await saveConsultations(consultations);
  return consultation;
};
