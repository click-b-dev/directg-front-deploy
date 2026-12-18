import { PASSWORD_CHANGE_PATH } from "@shared/config/auth";

const LOGIN_PATH = "/login";

const PUBLIC_PATHS = ["/login", "/demo"];

export const isPublicPath = (currentLocation: string) => {
  return PUBLIC_PATHS.some((path) => currentLocation.startsWith(path));
};

export const getLoginRedirectUrl = (currentLocation: string) => {
  return `${LOGIN_PATH}?redirect=${encodeURIComponent(currentLocation)}`;
};

export const canAccessRoute = ({
  currentLocation,
  isAuthenticated,
  passwordChangeRequired = false,
}: {
  currentLocation: string;
  isAuthenticated: boolean;
  passwordChangeRequired?: boolean;
}) => {
  if (isPublicPath(currentLocation)) {
    return {
      allowed: true,
      redirectTo: null,
    };
  }

  if (!isAuthenticated) {
    return {
      allowed: false,
      redirectTo: getLoginRedirectUrl(currentLocation),
    };
  }

  // legacy lib.php: 비밀번호 변경이 필요하면 변경 화면 외 모든 화면을 admin_pwd_change.php로 보낸다.
  if (passwordChangeRequired && !currentLocation.startsWith(PASSWORD_CHANGE_PATH)) {
    return {
      allowed: false,
      redirectTo: PASSWORD_CHANGE_PATH,
    };
  }

  return {
    allowed: true,
    redirectTo: null,
  };
};
