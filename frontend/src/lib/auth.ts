'use client';

import { api } from './api';
import type { AuthResponse, LoginRequest, SignupRequest, User } from '@/types';

export async function login(data: LoginRequest): Promise<AuthResponse> {
  const response = await api.post<AuthResponse>('/auth/login', data, { skipAuth: true });
  api.setToken(response.access_token);
  return response;
}

export async function signup(data: SignupRequest): Promise<AuthResponse> {
  const response = await api.post<AuthResponse>('/auth/signup', data, { skipAuth: true });
  api.setToken(response.access_token);
  return response;
}

export async function googleLogin(idToken: string): Promise<AuthResponse> {
  const response = await api.post<AuthResponse>('/auth/google', { id_token: idToken }, { skipAuth: true });
  api.setToken(response.access_token);
  return response;
}

export async function getCurrentUser(): Promise<User> {
  return api.get<User>('/auth/me');
}

export function logout(): void {
  api.clearToken();
  window.location.href = '/login';
}

export function isAuthenticated(): boolean {
  return !!api.getToken();
}
