import { createHash, randomBytes, timingSafeEqual } from 'crypto';

export function normalizarCorreo(correo: string): string {
  return correo.trim().toLowerCase();
}

export function contrasenaCumplePolitica(valor: string): boolean {
  if (valor.length < 10 || valor.length > 200) {
    return false;
  }
  return /[a-z]/.test(valor) && /[A-Z]/.test(valor) && /\d/.test(valor);
}

export function mensajePoliticaContrasena(): string {
  return 'La contraseña debe tener entre 10 y 200 caracteres, con mayúscula, minúscula y número.';
}

export function generarTokenOpaco(): string {
  return randomBytes(32).toString('base64url');
}

export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export function tokensCoinciden(recibido: string, esperado: string): boolean {
  const a = Buffer.from(recibido);
  const b = Buffer.from(esperado);
  if (a.length !== b.length) {
    return false;
  }
  return timingSafeEqual(a, b);
}

export class LimitadorIntentos {
  private readonly registros = new Map<string, { conteo: number; inicio: number }>();

  constructor(
    private readonly maximo = 5,
    private readonly ventanaMs = 15 * 60 * 1000,
  ) {}

  clave(ip: string, correo: string): string {
    return `${ip}|${normalizarCorreo(correo)}`;
  }

  estaBloqueado(clave: string, ahora = Date.now()): boolean {
    const registro = this.registros.get(clave);
    if (!registro) {
      return false;
    }
    if (ahora - registro.inicio > this.ventanaMs) {
      this.registros.delete(clave);
      return false;
    }
    return registro.conteo >= this.maximo;
  }

  registrarFallo(clave: string, ahora = Date.now()): void {
    const registro = this.registros.get(clave);
    if (!registro || ahora - registro.inicio > this.ventanaMs) {
      this.registros.set(clave, { conteo: 1, inicio: ahora });
      return;
    }
    registro.conteo += 1;
  }

  reiniciar(clave: string): void {
    this.registros.delete(clave);
  }
}
