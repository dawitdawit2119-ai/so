import { refreshAuthToken } from "../services/authService";

export const getRefreshToken = async (refreshToken: string) => {
  return await refreshAuthToken({
    refreshToken: refreshToken,
  });
};
