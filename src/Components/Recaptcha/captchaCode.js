const CHARACTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const CODE_LENGTH = 6

export function createCaptchaCode() {
    const randomValues = new Uint32Array(CODE_LENGTH)
    globalThis.crypto.getRandomValues(randomValues)
    return Array.from(randomValues, (value) => CHARACTERS[value % CHARACTERS.length]).join('')
}

export function matchesCaptchaCode(answer, challenge) {
    return typeof answer === 'string' && answer.trim().toUpperCase() === challenge
}
