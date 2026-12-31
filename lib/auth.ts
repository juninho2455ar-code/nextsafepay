



import { apiGet, apiPost, apiPut, apiDelete, apiUpload } from './api'

export interface SignupData {
  username: string
  fullName: string
  email: string
  password: string
  code: string
  birthDate: string
  taxID: string
  zipCode: string
  phone?: string
  affiliateCode?: string
}

export interface LoginData {
  email: string
  password: string
}

export interface VerifyCodeData {
  email: string
  code: string
  trustDevice?: boolean
}

export interface AuthResponse {
  success: boolean
  message?: string
  token?: string
  user?: User
  deviceTrusted?: boolean
  deviceToken?: string
}

export interface User {
  _id: string
  fullName: string
  email: string
  emailVerified: boolean
  birthDate?: string
  phone?: string
  avatar?: string
  createdAt: string
  updatedAt: string
  admin?: boolean
  transferSecurityEnabled?: boolean
  taxID?: string
  balance?: number
}



export async function requestSignupCode(
  email: string,
  password?: string
): Promise<{ success: boolean; message: string; registrationVersion?: number }> {
  return apiPost('/v1/auth/signup/request-code', { email, password })
}



export async function signup(data: SignupData): Promise<AuthResponse> {
  const response = await apiPost<AuthResponse>('/v1/auth/signup/verify-code', data)
  if (response.success && response.token && typeof window !== 'undefined') {
    localStorage.setItem('token', response.token)
  }
  return response
}



export async function requestLoginCode(data: LoginData): Promise<{
  success: boolean
  message: string
  trustedDevice?: boolean
  token?: string
  user?: User
  requiresCode?: boolean
}> {
  const deviceToken = typeof window !== 'undefined' ? localStorage.getItem(`trustedDevice:${data.email.trim().toLowerCase()}`) : null
  const response = await apiPost<any>('/v1/auth/login/request-code', { ...data, ...(deviceToken ? { deviceToken } : {}) })
  if (response.trustedDevice && response.token && typeof window !== 'undefined') {
    localStorage.setItem('token', response.token)
  }
  return response
}



export async function verifyCode(data: VerifyCodeData): Promise<AuthResponse> {
  const response = await apiPost<AuthResponse>('/v1/auth/login/verify-code', data)
  if (response.success && response.token && typeof window !== 'undefined') {
    localStorage.setItem('token', response.token)
    if (response.deviceToken) localStorage.setItem(`trustedDevice:${data.email.trim().toLowerCase()}`, response.deviceToken)
  }
  return response
}



export async function getMe(): Promise<{ success: boolean; user: User }> {
  return apiGet('/v1/auth/me')
}



export async function logout(): Promise<{ success: boolean; message: string }> {
  const response = await apiPost<{ success: boolean; message: string }>('/v1/auth/logout')
  if (typeof window !== 'undefined') {
    localStorage.removeItem('token')
  }
  return response
}



export function isAuthenticated(): boolean {
  if (typeof window === 'undefined') return false
  return !!localStorage.getItem('token')
}



export function getToken(): string | null {
  if (typeof window === 'undefined') return null
  return localStorage.getItem('token')
}



export async function requestEmailChangeCode(
  newEmail: string, password: string
): Promise<{ success: boolean; message: string }> {
  return apiPost('/v1/profile/email/request-code', { newEmail, password })
}



export async function changeEmail(
  newEmail: string,
  code: string
): Promise<{ success: boolean; message: string; user: User }> {
  return apiPut('/v1/profile/email/verify-code', { newEmail, code })
}



export async function changePhone(
  phone: string
): Promise<{ success: boolean; message: string; user: User }> {
  return apiPut('/v1/user/update', { phone })
}



export async function changeName(
  fullName: string
): Promise<{ success: boolean; message: string; user: User }> {
  return apiPut('/v1/user/update', { name: fullName })
}



export async function changeAvatar(
  file: File
): Promise<{ success: boolean; message: string; user: User }> {
  return apiUpload('/v1/profile/avatar', file, 'avatar')
}



export async function requestPasswordChangeCode(
  oldPassword?: string,
  forgotPassword?: boolean
): Promise<{ success: boolean; message: string }> {
  return apiPost('/v1/profile/password/request-code', { oldPassword, forgotPassword })
}



export async function changePassword(
  newPassword: string,
  code: string
): Promise<{ success: boolean; message: string; user: User }> {
  return apiPut('/v1/profile/password/verify-code', { newPassword, code })
}



export async function requestForgotPasswordCode(
  email: string
): Promise<{ success: boolean; message: string }> {
  return apiPost('/v1/auth/forgot-password/request-code', { email })
}



export async function resetPassword(
  email: string,
  code: string,
  newPassword: string
): Promise<{ success: boolean; message: string }> {
  return apiPost('/v1/auth/forgot-password/verify-code', { email, code, newPassword })
}



export interface TrustedDevice {
  id: string
  deviceName: string
  userAgent: string
  ip: string
  lastUsedAt: string
  createdAt: string
}



export async function getTrustedDevices(): Promise<{
  success: boolean
  data: TrustedDevice[]
}> {
  return apiGet('/v1/user/trusted-devices')
}



export async function removeTrustedDevice(
  deviceId: string
): Promise<{ success: boolean; message: string }> {
  return apiDelete(`/v1/user/trusted-devices/${deviceId}`)
}



export async function removeAllTrustedDevices(): Promise<{
  success: boolean
  message: string
}> {
  return apiDelete('/v1/user/trusted-devices')
}



export interface Session {
  id: string
  deviceName: string
  userAgent: string
  ip: string
  lastActivity: string
  createdAt: string
  expiresAt: string
  isCurrent: boolean
}



export async function getSessions(): Promise<{ success: boolean; data: Session[] }> {
  return apiGet('/v1/user/sessions')
}



export async function revokeSession(
  sessionId: string
): Promise<{ success: boolean; message: string }> {
  return apiDelete(`/v1/user/sessions/${sessionId}`)
}



export async function revokeAllSessions(): Promise<{
  success: boolean
  message: string
  revokedCount?: number
}> {
  return apiDelete('/v1/user/sessions')
}
