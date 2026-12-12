const { test } = require('node:test');
const assert = require('node:assert');
const { isValidEmail } = require('./email-validator');

test('isValidEmail - casos válidos', () => {
  // Caso válido 1: formato básico
  assert.strictEqual(isValidEmail('usuario@ejemplo.com'), true);

  // Caso válido 2: con puntos en el nombre de usuario
  assert.strictEqual(isValidEmail('nombre.apellido@dominio.com'), true);

  // Caso válido 3: con número en el nombre de usuario
  assert.strictEqual(isValidEmail('user123@servidor.org'), true);

  // Caso válido 4: con subdominio
  assert.strictEqual(isValidEmail('admin@mail.correo.co.uk'), true);

  // Caso válido 5: con caracteres especiales permitidos
  assert.strictEqual(isValidEmail('usuario+tag@gmail.com'), true);
});

test('isValidEmail - casos inválidos', () => {
  // Caso inválido 1: sin @
  assert.strictEqual(isValidEmail('usuarioejemplocom'), false);

  // Caso inválido 2: sin nombre de usuario antes de @
  assert.strictEqual(isValidEmail('@ejemplo.com'), false);

  // Caso inválido 3: sin dominio después de @
  assert.strictEqual(isValidEmail('usuario@'), false);

  // Caso inválido 4: dominio sin extensión
  assert.strictEqual(isValidEmail('usuario@servicio'), false);

  // Caso inválido 5: doble punto en el nombre de usuario
  assert.strictEqual(isValidEmail('usu..ario@ejemplo.com'), false);
});
