import apiClient from "@/lib/api/client";
import {
  LoginHospitalDto, LoginDto,
  RegisterHospitalDto, RegisterDoctorDto,
  RegisterReceptionistDto, RegisterPatientDto, RegisterLabTechDto,
} from "@/types/auth.types";

// ── Backend envelope ──────────────────────────────────────
// Every response is wrapped:  { isSuccess, data: <T>, message }
export interface ApiEnvelope<T> {
  isSuccess: boolean;
  data:      T;
  message?:  string;
}

// Specific payload shapes
export interface VerifyUidData {
  isValid:       boolean;
  hospitalName?: string;
}

export interface TokenData {
  token:        string;
  refreshToken: string;
  user: {
    id:          string;
    email:       string;
    role:        string;
    hospitalId?: string;
    firstName?:  string;
    lastName?:   string;
    fullName?:   string;
  };
}
// ──────────────────────────────────────────────────────────

const authService = {
  // The 400 showed { errors: { HospitalUID: [...] } }
  // so the backend field name is "HospitalUID" not "nhisUid"
  verifyUid: (nhisUid: string) =>
    apiClient.post<ApiEnvelope<VerifyUidData>>(
      "/api/auth/verify-uid",
      { HospitalUID: nhisUid }   // ← correct field name
    ),

  registerHospital: (dto: RegisterHospitalDto) =>
    apiClient.post<ApiEnvelope<TokenData>>("/api/auth/register/hospital", dto),

  loginHospital: (dto: LoginHospitalDto) =>
    apiClient.post<ApiEnvelope<TokenData>>("/api/auth/login/hospital", dto),

  registerDoctor: (dto: RegisterDoctorDto) =>
    apiClient.post<ApiEnvelope<TokenData>>("/api/auth/register/doctor", dto),

  loginDoctor: (dto: LoginDto) =>
    apiClient.post<ApiEnvelope<TokenData>>("/api/auth/login/doctor", dto),

  registerReceptionist: (dto: RegisterReceptionistDto) =>
    apiClient.post<ApiEnvelope<TokenData>>("/api/auth/register/receptionist", dto),

  loginReceptionist: (dto: LoginDto) =>
    apiClient.post<ApiEnvelope<TokenData>>("/api/auth/login/receptionist", dto),

  registerPatient: (dto: RegisterPatientDto) =>
    apiClient.post<ApiEnvelope<TokenData>>("/api/auth/register/patient", dto),

  loginPatient: (dto: LoginDto) =>
    apiClient.post<ApiEnvelope<TokenData>>("/api/auth/login/patient", dto),

  registerLabTech: (dto: RegisterLabTechDto) =>
    apiClient.post<ApiEnvelope<TokenData>>("/api/auth/register/lab-technician", dto),

  loginLabTech: (dto: LoginDto) =>
    apiClient.post<ApiEnvelope<TokenData>>("/api/auth/login/lab-technician", dto),

  refreshToken: (refreshToken: string) =>
    apiClient.post<ApiEnvelope<TokenData>>("/api/auth/refresh-token", { refreshToken }),

  logout: (refreshToken: string) =>
    apiClient.post("/api/auth/logout", { refreshToken }),
};

export default authService;