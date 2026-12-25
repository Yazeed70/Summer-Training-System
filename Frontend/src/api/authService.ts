import { axiosClient } from './axiosClient';
import { AuthResponse, LoginRequestDto, RegisterRequestDto, UpdateProfileDto } from '../types/auth';

// The sign-in and register forms show their own errors next to the fields.
const inlineErrors = { skipAuthRedirect: true, skipGlobalErrorModal: true };

export const authService = {
  login: async (dto: LoginRequestDto): Promise<AuthResponse> => {
    const response = await axiosClient.post<AuthResponse>('/Auth/login', dto, inlineErrors);
    return response.data;
  },

  register: async (dto: RegisterRequestDto): Promise<AuthResponse> => {
    const response = await axiosClient.post<AuthResponse>('/Auth/register', dto, inlineErrors);
    return response.data;
  },

  updateProfile: async (dto: UpdateProfileDto): Promise<void> => {
    await axiosClient.put('/Auth/update-profile', dto);
  },
};
