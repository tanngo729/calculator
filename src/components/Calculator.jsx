import { useEffect, useMemo, useState } from 'react'

function trimResult(num) {
  if (num === Infinity || num === -Infinity || Number.isNaN(num)) return 'Error'
  const str = String(num)
  if (str.includes('e')) return num.toPrecision(10).replace(/\.0+$/, '')
  const asFixed = Number(num.toPrecision(12))
  return String(asFixed)
}

export default function Calculator() {
  const [display, setDisplay] = useState('0')
  const [operator, setOperator] = useState(null) // '+', '-', '*', '/'
  const [prevValue, setPrevValue] = useState(null)
  const [waiting, setWaiting] = useState(false)
  const [pendingUnary, setPendingUnary] = useState(null) // 'sqrt' | 'square' | 'recip' | null

  const canClear = useMemo(
    () => display !== '0' || prevValue !== null || operator !== null || pendingUnary !== null,
    [display, prevValue, operator, pendingUnary]
  )

  const inputDigit = (d) => {
    setDisplay((cur) => {
      if (waiting) {
        setWaiting(false)
        return d
      }
      if (cur === '0') return d
      if (cur === '-0') return '-' + d
      return cur + d
    })
  }

  const inputDot = () => {
    setDisplay((cur) => {
      if (waiting) {
        setWaiting(false)
        return '0.'
      }
      if (cur.includes('.')) return cur
      return cur + '.'
    })
  }

  const toggleSign = () => {
    setDisplay((cur) => (cur.startsWith('-') ? cur.slice(1) : '-' + cur))
  }

  const clearAll = () => {
    setDisplay('0')
    setOperator(null)
    setPrevValue(null)
    setWaiting(false)
    setPendingUnary(null)
  }

  const delOne = () => {
    setDisplay((cur) => {
      if (waiting) return cur
      if (cur.length <= 1 || (cur.length === 2 && cur.startsWith('-'))) return '0'
      return cur.slice(0, -1)
    })
  }

  const percent = () => {
    setDisplay((cur) => {
      const n = parseFloat(cur)
      if (Number.isNaN(n)) return '0'
      return trimResult(n / 100)
    })
  }

  const applyUnary = (op, n) => {
    if (op === 'square') return n * n
    if (op === 'sqrt') return n < 0 ? NaN : Math.sqrt(n)
    if (op === 'recip') return 1 / n
    return n
  }

  const pressUnary = (op) => {
    const cur = parseFloat(display)
    const hasNumber = display !== '0'
    if (!waiting && hasNumber) {
      const v = applyUnary(op, cur)
      const t = trimResult(v)
      setDisplay(t)
      setPendingUnary(null)
      return
    }
    setPendingUnary(op)
  }

  const doCompute = (a, op, b) => {
    if (op === '+') return a + b
    if (op === '-') return a - b
    if (op === '*') return a * b
    if (op === '/') return b === 0 ? Infinity : a / b
    return b
  }

  const chooseOperator = (op) => {
    const cur = parseFloat(display)
    const right = pendingUnary ? applyUnary(pendingUnary, cur) : cur
    if (operator && prevValue !== null && !waiting) {
      const result = doCompute(prevValue, operator, right)
      const trimmed = trimResult(result)
      setPrevValue(Number(trimmed))
      setDisplay(trimmed)
      setOperator(op)
      setWaiting(true)
      setPendingUnary(null)
      return
    }
    setPrevValue(right)
    setOperator(op)
    setWaiting(true)
    setPendingUnary(null)
  }

  const equals = () => {
    const cur = parseFloat(display)
    if (pendingUnary && !operator) {
      const v = applyUnary(pendingUnary, cur)
      const t = trimResult(v)
      setDisplay(t)
      setPendingUnary(null)
      return
    }
    if (!operator || prevValue === null) return
    const right = pendingUnary ? applyUnary(pendingUnary, cur) : cur
    const result = doCompute(prevValue, operator, right)
    const trimmed = trimResult(result)
    setDisplay(trimmed)
    setOperator(null)
    setPrevValue(null)
    setWaiting(false)
    setPendingUnary(null)
  }

  useEffect(() => {
    const onKey = (e) => {
      const { key } = e
      if (/^[0-9]$/.test(key)) return inputDigit(key)
      if (key === '.') return inputDot()
      if (key === 'Enter' || key === '=') return equals()
      if (key === '+') return chooseOperator('+')
      if (key === '-') return chooseOperator('-')
      if (key === '*' || key.toLowerCase() === 'x') return chooseOperator('*')
      if (key === '/') return chooseOperator('/')
      if (key === '%') return percent()
      if (key.toLowerCase() === 's') return pressUnary('square')
      if (key.toLowerCase() === 'q') return pressUnary('sqrt')
      if (key.toLowerCase() === 'r') return pressUnary('recip')
      if (key === 'Backspace') return delOne()
      if (key.toLowerCase() === 'c' || key === 'Escape') return clearAll()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [display, operator, prevValue, waiting, pendingUnary])

  const Button = ({ label, kind = 'num', onClick, className = '' }) => {
    const base =
      'flex items-center justify-center select-none rounded-xl text-lg sm:text-xl font-semibold active:scale-[0.98] transition focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-900'
    const styles = {
      num: 'bg-gray-700 hover:bg-gray-600 text-white focus-visible:ring-indigo-400',
      op: 'bg-gradient-to-b from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 text-white shadow-md shadow-orange-900/20 focus-visible:ring-orange-300',
      fn: 'bg-gray-600 hover:bg-gray-500 text-white focus-visible:ring-sky-300',
      ac: 'bg-rose-600 hover:bg-rose-500 text-white focus-visible:ring-rose-300',
      del: 'bg-amber-500 hover:bg-amber-400 text-black focus-visible:ring-amber-300',
    }
    return (
      <button type="button" aria-label={label} className={`${base} ${styles[kind]} ${className}`} onClick={onClick}>
        {label}
      </button>
    )
  }

  const expressionText = useMemo(() => {
    const currentText = pendingUnary
      ? pendingUnary === 'square'
        ? `${display}²`
        : pendingUnary === 'sqrt'
          ? `√${display}`
          : `1/(${display})`
      : display
    if (operator && prevValue !== null) {
      if (waiting) return `${trimResult(prevValue)} ${operator}`
      return `${trimResult(prevValue)} ${operator} ${currentText}`
    }
    return pendingUnary ? currentText : ''
  }, [operator, prevValue, waiting, display, pendingUnary])

  const resultText = useMemo(() => {
    const cur = parseFloat(display)
    const hasCur = !Number.isNaN(cur)
    const right = pendingUnary && hasCur ? applyUnary(pendingUnary, cur) : cur
    if (operator && prevValue !== null && hasCur && !waiting) {
      const result = doCompute(prevValue, operator, right)
      return trimResult(result)
    }
    if (pendingUnary && hasCur) return trimResult(right)
    return display
  }, [operator, prevValue, waiting, display, pendingUnary])

  return (
    <div className="w-full max-w-xs mx-auto">
      <div className="rounded-3xl p-5 bg-gradient-to-b from-gray-800 to-gray-900 shadow-2xl shadow-black/40 border border-white/5">
        <div className="mb-4 h-24 sm:h-28 rounded-2xl bg-black/40 text-right px-4 py-3 flex flex-col justify-end backdrop-blur">
          <span className="text-sm sm:text-base text-gray-300/80 tabular-nums tracking-tight">{expressionText}</span>
          <span className="text-3xl sm:text-4xl tabular-nums tracking-tight text-white">{resultText}</span>
        </div>

        <div className="grid grid-cols-4 gap-3">
          {/* Row 1 */}
          <Button label={canClear ? 'C' : 'AC'} kind="ac" onClick={clearAll} />
          <Button label="DEL" kind="del" onClick={delOne} />
          <Button label="%" kind="fn" onClick={percent} />
          <Button label="÷" kind="op" onClick={() => chooseOperator('/')} />

          {/* Row 2 */}
          <Button label="x²" kind="fn" onClick={() => pressUnary('square')} />
          <Button label="√x" kind="fn" onClick={() => pressUnary('sqrt')} />
          <Button label="1/x" kind="fn" onClick={() => pressUnary('recip')} />
          <Button label="×" kind="op" onClick={() => chooseOperator('*')} />

          {/* Row 3 */}
          <Button label="7" onClick={() => inputDigit('7')} />
          <Button label="8" onClick={() => inputDigit('8')} />
          <Button label="9" onClick={() => inputDigit('9')} />
          <Button label="-" kind="op" onClick={() => chooseOperator('-')} />

          {/* Row 4 */}
          <Button label="4" onClick={() => inputDigit('4')} />
          <Button label="5" onClick={() => inputDigit('5')} />
          <Button label="6" onClick={() => inputDigit('6')} />
          <Button label="+" kind="op" onClick={() => chooseOperator('+')} />

          {/* Row 5 */}
          <Button label="1" onClick={() => inputDigit('1')} />
          <Button label="2" onClick={() => inputDigit('2')} />
          <Button label="3" onClick={() => inputDigit('3')} />
          <Button label="=" kind="op" onClick={equals} />

          {/* Row 6 */}
          <Button label="0" className="col-span-2" onClick={() => inputDigit('0')} />
          <Button label="." onClick={inputDot} />
          <Button label="±" kind="fn" onClick={toggleSign} />
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2 text-[11px] text-gray-400">
          <span className="select-none">Keys: 0-9 . + - * / =</span>
          <span className="select-none">C: Esc/C, DEL: Backspace</span>
          <span className="select-none">x²: S, √x: Q, 1/x: R</span>
        </div>
      </div>
    </div>
  )
}

