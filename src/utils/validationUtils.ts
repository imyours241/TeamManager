export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export function isValidPassword(password: string): boolean {
  return password.length >= 6;
}

export function isNotEmpty(value: string): boolean {
  return value.trim().length > 0;
}

export function isValidPhone(phone: string): boolean {
  if (!phone) {
    return true; // optional field
  }
  const phoneRegex = /^[\d\-+() ]{8,15}$/;
  return phoneRegex.test(phone);
}

export interface ValidationResult {
  isValid: boolean;
  errors: Record<string, string>;
}

export function validateLoginForm(
  email: string,
  password: string,
): ValidationResult {
  const errors: Record<string, string> = {};

  if (!isNotEmpty(email)) {
    errors.email = '이메일을 입력해 주세요';
  } else if (!isValidEmail(email)) {
    errors.email = '올바른 이메일 형식이 아닙니다';
  }

  if (!isNotEmpty(password)) {
    errors.password = '비밀번호를 입력해 주세요';
  }

  return { isValid: Object.keys(errors).length === 0, errors };
}

export function validateRegisterForm(
  name: string,
  email: string,
  password: string,
  passwordConfirm: string,
): ValidationResult {
  const errors: Record<string, string> = {};

  if (!isNotEmpty(name)) {
    errors.name = '이름을 입력해 주세요';
  }

  if (!isNotEmpty(email)) {
    errors.email = '이메일을 입력해 주세요';
  } else if (!isValidEmail(email)) {
    errors.email = '올바른 이메일 형식이 아닙니다';
  }

  if (!isNotEmpty(password)) {
    errors.password = '비밀번호를 입력해 주세요';
  } else if (!isValidPassword(password)) {
    errors.password = '비밀번호는 6자 이상이어야 합니다';
  }

  if (password !== passwordConfirm) {
    errors.passwordConfirm = '비밀번호가 일치하지 않습니다';
  }

  return { isValid: Object.keys(errors).length === 0, errors };
}

export function validateTeamMemberForm(
  name: string,
  position: string,
  role: string,
): ValidationResult {
  const errors: Record<string, string> = {};

  if (!isNotEmpty(name)) {
    errors.name = '이름을 입력해 주세요';
  }

  if (!isNotEmpty(position)) {
    errors.position = '직급을 선택해 주세요';
  }

  if (!isNotEmpty(role)) {
    errors.role = '역할을 입력해 주세요';
  }

  return { isValid: Object.keys(errors).length === 0, errors };
}

export function validateTaskForm(title: string): ValidationResult {
  const errors: Record<string, string> = {};

  if (!isNotEmpty(title)) {
    errors.title = '업무명을 입력해 주세요';
  }

  return { isValid: Object.keys(errors).length === 0, errors };
}

export function validateMeetingForm(
  title: string,
  content: string,
): ValidationResult {
  const errors: Record<string, string> = {};

  if (!isNotEmpty(title)) {
    errors.title = '회의 제목을 입력해 주세요';
  }

  if (!isNotEmpty(content)) {
    errors.content = '회의 내용을 입력해 주세요';
  }

  return { isValid: Object.keys(errors).length === 0, errors };
}
