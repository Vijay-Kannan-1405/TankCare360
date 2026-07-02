export function validateMobile(mobile) {
  const cleaned = mobile.replace(/\s/g, '');
  return /^\d{10}$/.test(cleaned);
}

export function validateName(name) {
  return name.trim().length > 0;
}

export function validateTankCapacity(capacity) {
  const num = Number(capacity);
  return num > 0 && Number.isFinite(num);
}
