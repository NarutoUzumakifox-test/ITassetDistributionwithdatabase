'use client';

import { useEffect, useId, useState } from 'react';

/**
 * @typedef {Object} NumberInputProps
 * @property {number} value
 * @property {(value: number) => void} onChange
 * @property {string} [className]
 * @property {string} [ariaLabel]
 * @property {(event: import('react').MouseEvent<HTMLInputElement>) => void} [onClick]
 */

/**
 * @param {NumberInputProps} props
 */
export default function NumberInput({ value, onChange, className = '', ariaLabel, onClick }) {
  const [inputValue, setInputValue] = useState(`${value ?? 0}`);
  const [error, setError] = useState('');
  const errorId = useId();

  useEffect(() => {
    setInputValue(`${value ?? 0}`);
  }, [value]);

  const validateInteger = (rawValue) => /^\d+$/.test(rawValue);

  const handleChange = (event) => {
    const rawValue = event.target.value;
    setInputValue(rawValue);

    if (rawValue === '') {
      setError('');
      return;
    }

    if (!validateInteger(rawValue)) {
      setError('Only whole numbers are allowed.');
      return;
    }

    const parsedValue = Number.parseInt(rawValue, 10);
    if (parsedValue < 0) {
      setError('Value cannot be negative.');
      return;
    }

    setError('');
    onChange(parsedValue);
  };

  const handleBlur = () => {
    if (inputValue === '') {
      setInputValue('0');
      setError('');
      onChange(0);
      return;
    }

    if (!validateInteger(inputValue)) {
      setError('Use positive integers only.');
      setInputValue(`${value ?? 0}`);
    }
  };

  return (
    <div className="number-input-field">
      <input
        type="number"
        min="0"
        step="1"
        inputMode="numeric"
        pattern="[0-9]*"
        className={`number-input-control ${className}`.trim()}
        aria-label={ariaLabel}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={error ? errorId : undefined}
        value={inputValue}
        onChange={handleChange}
        onBlur={handleBlur}
        onClick={onClick}
      />
      <span id={errorId} className="number-input-error" role="alert">
        {error || '\u00A0'}
      </span>
    </div>
  );
}
