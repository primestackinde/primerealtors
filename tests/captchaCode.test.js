import { describe, expect, it } from 'vitest'
import { createCaptchaCode, matchesCaptchaCode } from '../src/Components/Recaptcha/captchaCode.js'

describe('displayed CAPTCHA code', () => {
    it('generates six characters without visually ambiguous symbols', () => {
        const code = createCaptchaCode()

        expect(code).toMatch(/^[A-HJ-NP-Z2-9]{6}$/)
    })

    it('accepts case-insensitive answers with surrounding whitespace', () => {
        expect(matchesCaptchaCode('  ab2xyz  ', 'AB2XYZ')).toBe(true)
    })

    it('rejects empty or incorrect answers', () => {
        expect(matchesCaptchaCode('', 'AB2XYZ')).toBe(false)
        expect(matchesCaptchaCode('AB2XY1', 'AB2XYZ')).toBe(false)
    })
})
