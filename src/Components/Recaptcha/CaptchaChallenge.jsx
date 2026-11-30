import { forwardRef, useEffect, useId, useImperativeHandle, useRef, useState } from 'react'
import { createCaptchaCode, matchesCaptchaCode } from './captchaCode.js'
import './CaptchaChallenge.css'

const CODE_LENGTH = 6

const CaptchaChallenge = forwardRef(function CaptchaChallenge({ className = '', onValidityChange }, ref) {
    const inputId = useId()
    const inputRef = useRef(null)
    const onValidityChangeRef = useRef(onValidityChange)
    const [challenge, setChallenge] = useState(createCaptchaCode)
    const [answer, setAnswer] = useState('')
    const [errorMessage, setErrorMessage] = useState('')

    useEffect(() => {
        onValidityChangeRef.current = onValidityChange
    }, [onValidityChange])

    useImperativeHandle(ref, () => ({
        validate() {
            const isValid = matchesCaptchaCode(answer, challenge)
            onValidityChangeRef.current?.(isValid)
            if (isValid) {
                setErrorMessage('')
                return true
            }

            setErrorMessage(answer.trim()
                ? 'The code did not match. A new code has been generated.'
                : 'Enter the code shown before submitting.')
            setChallenge(createCaptchaCode())
            setAnswer('')
            onValidityChangeRef.current?.(false)
            inputRef.current?.focus()
            return false
        },
        reset() {
            setChallenge(createCaptchaCode())
            setAnswer('')
            setErrorMessage('')
            onValidityChangeRef.current?.(false)
        },
    }), [answer, challenge])

    const refreshChallenge = () => {
        setChallenge(createCaptchaCode())
        setAnswer('')
        setErrorMessage('')
        onValidityChangeRef.current?.(false)
    }

    return (
        <div className={`captcha-challenge ${className}`.trim()}>
            <div className="captcha-challenge-code-row">
                <span className="captcha-challenge-code" aria-label={`CAPTCHA code: ${challenge}`}>
                    {challenge}
                </span>
                <button
                    className="captcha-challenge-refresh"
                    type="button"
                    onClick={refreshChallenge}
                    aria-label="Generate a new CAPTCHA code"
                >
                    &#8635;
                </button>
            </div>
            <label htmlFor={inputId}>
                Enter the code shown
                <input
                    ref={inputRef}
                    id={inputId}
                    type="text"
                    autoComplete="off"
                    inputMode="text"
                    maxLength={CODE_LENGTH}
                    value={answer}
                    onChange={(event) => {
                        const nextAnswer = event.target.value
                        setAnswer(nextAnswer)
                        setErrorMessage('')
                        onValidityChangeRef.current?.(matchesCaptchaCode(nextAnswer, challenge))
                    }}
                    aria-invalid={Boolean(errorMessage)}
                    aria-describedby={errorMessage ? `${inputId}-error` : undefined}
                />
            </label>
            {errorMessage && (
                <p id={`${inputId}-error`} className="captcha-challenge-error" role="alert">
                    {errorMessage}
                </p>
            )}
        </div>
    )
})

export default CaptchaChallenge
