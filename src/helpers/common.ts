export function checkParamByKeys(param: any, keys: string[]): boolean {
  let isValid = true;
  for (let key of keys) {
    if (!param[key]) {
      isValid = false;
      break;
    }
  }
  return isValid;
}

export function isNullOrUndefined(data: any): boolean {
  if (data == null || data == undefined) return true;
  else return false;
}

export function normalizeEmail(email: string): string {
  if (!email) return email;
  
  const [localPart, domain] = email.split('@');
  if (!domain) return email;
  
  // Remove everything after + in the local part
  const normalizedLocalPart = localPart.split('+')[0];
  
  return `${normalizedLocalPart}@${domain}`;
}

export function isValidEmail(email: string): boolean {
  if (!email) return false;
  
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}
