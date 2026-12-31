



import { apiGet, apiPost } from './api';

export interface SecurityStatus {
  transferSecurityEnabled: boolean;
}

export interface SecurityStatusResponse {
  success: boolean;
  data: SecurityStatus;
}



export async function getSecurityStatus(): Promise<SecurityStatusResponse> {
  return apiGet('/v1/user/security');
}



export async function enableTransferSecurity(): Promise<{ success: boolean; message: string; data: SecurityStatus }> {
  return apiPost('/v1/user/security/enable', {});
}



export async function requestDisableSecurityCode(): Promise<{ success: boolean; message: string }> {
  return apiPost('/v1/user/security/request-disable-code', {});
}



export async function disableTransferSecurity(code: string): Promise<{ success: boolean; message: string; data: SecurityStatus }> {
  return apiPost('/v1/user/security/disable', { code });
}



export async function requestTransferCode(amount: number, pixKey: string, pixKeyType: string): Promise<{ success: boolean; message: string }> {
  return apiPost('/v1/user/security/request-transfer-code', { amount, pixKey, pixKeyType });
}



export async function verifyTransferCode(code: string, amount: number | string): Promise<{ success: boolean; message: string; verified: boolean }> {
  return apiPost('/v1/user/security/verify-transfer-code', { code, amount });
}
