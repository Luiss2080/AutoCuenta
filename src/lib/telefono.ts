/** Teléfonos con código de país para WhatsApp y enlaces wa.me (sin servidor). */

/**
 * Acepta «71234567», «7123-4567», «+591 71234567» o «59171234567». Un número boliviano de 8 cifras
 * (empieza con 6 o 7) recibe el 591. Devuelve null si no sirve.
 */
export function normalizarTelefono(texto: string | null | undefined): string | null {
  if (!texto) return null;
  const cifras = texto.replace(/\D/g, '');
  if (/^[67]\d{7}$/.test(cifras)) return `591${cifras}`;
  if (/^591[67]\d{7}$/.test(cifras)) return cifras;
  if (texto.trim().startsWith('+') && cifras.length >= 10 && cifras.length <= 15) return cifras;
  return null;
}

/** Validación del campo teléfono (opcional). */
export function validarTelefono(texto: string): string | null {
  if (!texto.trim()) return null;
  return normalizarTelefono(texto) ? null : 'Escribe un celular de 8 cifras (ej.: 71234567) o con código de país (+591…)';
}

/** «+591 712 34567» para mostrar. */
export function mostrarTelefono(texto: string | null | undefined): string {
  const n = normalizarTelefono(texto);
  if (!n) return texto ?? '';
  if (n.startsWith('591')) return `+591 ${n.slice(3, 6)} ${n.slice(6)}`;
  return `+${n}`;
}

export function enlaceWhatsApp(telefono: string, mensaje: string): string {
  return `https://wa.me/${telefono}?text=${encodeURIComponent(mensaje)}`;
}

/** Por qué no se puede mandar el mensaje al chofer (o null si se puede). */
export function motivoSinWhatsApp(chofer: { nombre: string; telefono: string | null }): string | null {
  if (!chofer.telefono?.trim()) return `Falta el teléfono de ${chofer.nombre}. Agrégalo en su ficha para mandarle la liquidación.`;
  if (!normalizarTelefono(chofer.telefono)) return `El teléfono de ${chofer.nombre} no es válido. Corrígelo en su ficha.`;
  return null;
}
