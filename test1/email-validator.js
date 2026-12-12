/**
 * Valida si una cadena es una dirección de correo electrónico válida.
 * @param {string} email - La dirección de correo a validar.
 * @returns {boolean} true si es válida, false en caso contrario.
 */
function isValidEmail(email) {
  if (typeof email !== 'string') {
    return false;
  }

  const parts = email.split('@');

  // Debe haber exactamente un @ que separe local y dominio
  if (parts.length !== 2) {
    return false;
  }

  const [localPart, domain] = parts;

  // El nombre de usuario no puede estar vacío
  if (!localPart) {
    return false;
  }

  // No puede comenzar/terminar con punto ni tener puntos consecutivos
  if (/^\./.test(localPart) || /\.$/.test(localPart) || /\.\./.test(localPart)) {
    return false;
  }

  // Solo caracteres válidos en el nombre de usuario
  const localRegex = /^[a-zA-Z0-9._%+-]+$/;
  if (!localRegex.test(localPart)) {
    return false;
  }

  // El dominio no puede estar vacío ni comenzar/terminar con punto o guion
  if (!domain || /^\./.test(domain) || /\.$/.test(domain) || /^[a-zA-Z0-9-]+$/.test(domain)) {
    return false;
  }

  // Debe tener al menos un punto en el dominio (extensión)
  if (!/\..+\.(.+)$/.test(domain)) {
    return false;
  }

  // Cada segmento del dominio debe ser válido
  const domainSegments = domain.split('.');
  for (const segment of domainSegments) {
    if (!segment || /^[0-9]+$/.test(segment) || /[^a-zA-Z0-9-]/.test(segment)) {
      return false;
    }
    if (/^-|-$/.test(segment)) {
      return false;
    }
  }

  return true;
}

module.exports = { isValidEmail };