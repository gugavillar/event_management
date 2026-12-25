import { randomInt } from 'node:crypto'

// Senha temporária de 6 dígitos, gerada com aleatoriedade criptográfica
export const generateTemporaryPassword = () => randomInt(0, 1_000_000).toString().padStart(6, '0')
