import apiClient from "@/lib/api/client";
import {
  LoginHospitalDto, LoginDto, RegisterHospitalDto, RegisterDoctorDto,
  RegisterReceptionistDto, RegisterPatientDto, RegisterLabTechDto, TokenResponse
} from "@/types/auth.types";

// Generic API response wrapper matching C# ApiResponse<T>
export interface ApiResponse<T> {
  isSuccess: boolean;
  message: string;
  data: T;
  errors: string[] | null;
}

// Verification response DTO matching C# NhisVerificationResponseDto
export interface NhisVerificationResponseDto {
  isValid: boolean;
  hospitalName: string;
  message: string;
}

const authService = {
  verifyUid: (nhisUid: string) =>
    apiClient.post<ApiResponse<NhisVerificationResponseDto>>("/api/auth/verify-uid", { 
      hospitalUID: nhisUid 
    }),

  registerHospital: (dto: RegisterHospitalDto) =>
    apiClient.post<ApiResponse<TokenResponse>>("/api/auth/register/hospital", dto),

  loginHospital: (dto: LoginHospitalDto) =>
    apiClient.post<ApiResponse<TokenResponse>>("/api/auth/login/hospital", dto),

  registerDoctor: (dto: RegisterDoctorDto) =>
    apiClient.post<ApiResponse<TokenResponse>>("/api/auth/register/doctor", dto),

  loginDoctor: (dto: LoginDto) =>
    apiClient.post<ApiResponse<TokenResponse>>("/api/auth/login/doctor", dto),

  registerReceptionist: (dto: RegisterReceptionistDto) =>
    apiClient.post<ApiResponse<TokenResponse>>("/api/auth/register/receptionist", dto),

  loginReceptionist: (dto: LoginDto) =>
    apiClient.post<ApiResponse<TokenResponse>>("/api/auth/login/receptionist", dto),

  registerPatient: (dto: RegisterPatientDto) =>
    apiClient.post<ApiResponse<TokenResponse>>("/api/auth/register/patient", dto),

  loginPatient: (dto: LoginDto) =>
    apiClient.post<ApiResponse<TokenResponse>>("/api/auth/login/patient", dto),

  registerLabTech: (dto: RegisterLabTechDto) =>
    apiClient.post<ApiResponse<TokenResponse>>("/api/auth/register/lab-technician", dto),

  loginLabTech: (dto: LoginDto) =>
    apiClient.post<ApiResponse<TokenResponse>>("/api/auth/login/lab-technician", dto),

  refreshToken: (refreshToken: string) =>
    apiClient.post<ApiResponse<TokenResponse>>("/api/auth/refresh-token", { refreshToken }),

  logout: (refreshToken: string) =>
    apiClient.post("/api/auth/logout", { refreshToken }),
};

export default authService;