import nacl from 'tweetnacl';
import { base64 } from '@scure/base'; // Импортируем кодер base64

export function generateSessionKey(): Uint8Array {
    return nacl.randomBytes(nacl.secretbox.keyLength);
}

export function encrypt(
    message: string,
    key: Uint8Array
): { encrypted: string; nonce: string } {
    const nonce = nacl.randomBytes(nacl.secretbox.nonceLength);
    const messageUint8 = new TextEncoder().encode(message);
    const encrypted = nacl.secretbox(messageUint8, nonce, key);

    if (!encrypted) throw new Error('Encryption failed');

    return {
        encrypted: base64.encode(encrypted), // Кодирование в Base64
        nonce: base64.encode(nonce),         // Кодирование в Base64
    };
}

export function decrypt(
    encryptedBase64: string,
    nonceBase64: string,
    key: Uint8Array
): string | null {
    const encrypted = base64.decode(encryptedBase64); // Декодирование из Base64
    const nonce = base64.decode(nonceBase64);         // Декодирование из Base64

    const decrypted = nacl.secretbox.open(encrypted, nonce, key);
    if (!decrypted) return null;

    return new TextDecoder().decode(decrypted);
}
