import { useCallback, useMemo, useState } from 'react'
import { evaluateExpression } from '../engine/evaluate'

export default function useScientificCalc() {
  const [expr, setExpr] = useState('')
  const [angleMode, setAngleMode] = useState('DEG') // or 'RAD'
  const [shift, setShift] = useState(false)
  const [alpha, setAlpha] = useState(false)
  const [ans, setAns] = useState(0)
  const [vars, setVars] = useState({}) // memory A..Z
  const [format, setFormat] = useState('STD') // STD | SCI | ENG
  const [sd, setSd] = useState('DEC') // DEC | FRAC

  const append = useCallback((s) => setExpr((e) => e + s), [])
  const clear = useCallback(() => setExpr(''), [])
  const del = useCallback(() => setExpr((e) => e.slice(0, -1)), [])
  const toggleShift = useCallback(() => setShift((s) => !s), [])
  const toggleAlpha = useCallback(() => setAlpha((s) => !s), [])
  const toggleAngle = useCallback(() => setAngleMode((m) => (m === 'DEG' ? 'RAD' : 'DEG')), [])
  const insertAns = useCallback(() => append(String(ans)), [ans, append])
  const toggleSCI = useCallback(() => setFormat((m) => (m === 'STD' ? 'SCI' : m === 'SCI' ? 'ENG' : 'STD')), [])
  const toggleSD = useCallback(() => setSd((s) => (s === 'DEC' ? 'FRAC' : 'DEC')), [])

  const inputNumber = useCallback((d) => append(d), [append])
  const inputDot = useCallback(() => append('.'), [append])
  const inputOperator = useCallback((op) => append(op), [append])
  const inputParen = useCallback((p) => append(p), [append])
  const inputFn = useCallback((f) => append(`${f}(`), [append])
  const inputConst = useCallback((c) => append(c), [append])
  const inputVar = useCallback((letter) => append(letter), [append])
  const storeVar = useCallback((letter, value) => setVars((v) => ({ ...v, [letter]: value })), [])

  const evaluate = useCallback(() => {
    try {
      if (!expr.trim()) return
      const value = evaluateExpression(expr, { angleMode, vars })
      setAns(value)
      setExpr(String(value))
    } catch {
      setExpr('Error')
    }
  }, [expr, angleMode, vars])

  function toFraction(x) {
    if (!Number.isFinite(x)) return 'Error'
    const sign = x < 0 ? '-' : ''
    x = Math.abs(x)
    const tol = 1e-8, maxDen = 100000
    let num = 1, den = 0, num1 = Math.floor(x), den1 = 1
    let a = x - Math.floor(x)
    if (a < tol) return sign + String(Math.floor(x))
    let p0 = 1, q0 = 0, p1 = Math.floor(x), q1 = 1
    let k = 0
    while (Math.abs(p1/q1 - x) > tol && q1 <= maxDen && k < 50) {
      k++
      a = 1 / (x - Math.floor(x))
      const ai = Math.floor(a)
      const p2 = ai * p1 + p0
      const q2 = ai * q1 + q0
      p0 = p1; q0 = q1; p1 = p2; q1 = q2; x = a
    }
    return sign + p1 + '/' + q1
  }

  const formatNumber = useCallback((value) => {
    if (!Number.isFinite(value) || Number.isNaN(value)) return 'Error'
    if (sd === 'FRAC') return toFraction(value)
    if (format === 'STD') return String(Number(value.toPrecision(12)))
    if (format === 'SCI') return Number(value).toExponential(10)
    // ENG: exponent multiple of 3
    const exp = Math.floor(Math.log10(Math.abs(value)))
    const adj = exp % 3
    const engExp = exp - adj
    const mant = value / Math.pow(10, engExp)
    return mant.toFixed(10) + 'e' + (engExp >= 0 ? '+' : '') + engExp
  }, [format, sd])

  const valueRaw = useMemo(() => {
    try {
      if (!expr.trim()) return 0
      return evaluateExpression(expr, { angleMode, vars })
    } catch {
      return NaN
    }
  }, [expr, angleMode, vars])

  const preview = useMemo(() => {
    if (Number.isNaN(valueRaw)) return '\u00A0'
    return formatNumber(valueRaw)
  }, [valueRaw, formatNumber])

  return {
    state: { expr, ans, angleMode, shift, alpha, preview, format, sd, vars, valueRaw },
    actions: {
      append, clear, del, toggleShift, toggleAlpha, toggleAngle, insertAns, toggleSCI, toggleSD,
      inputNumber, inputDot, inputOperator, inputParen, inputFn, inputConst, inputVar, evaluate,
      storeVar, setExpr,
    },
  }
}
