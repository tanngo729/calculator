// Scientific expression evaluator using shunting-yard + RPN
// Supported:
// - Operators: + - * / ^, unary -, postfix ! %
// - Parentheses
// - Functions: sin cos tan asin acos atan ln log sqrt abs exp exp10 rand
// - Constants: pi, e
// - Variables: A..Z (via vars map)

const isWhitespace = (ch) => /\s/.test(ch)
const isDigit = (ch) => /[0-9]/.test(ch)
const isLetter = (ch) => /[a-zA-Zπ]/.test(ch)

const precedence = { '!': 5, '%': 5, '^': 4, '*': 3, '/': 3, '+': 2, '-': 2 }
const rightAssoc = { '^': true }

const functions = new Map([
  ['sin', (x, a) => (a === 'DEG' ? Math.sin((x * Math.PI) / 180) : Math.sin(x))],
  ['cos', (x, a) => (a === 'DEG' ? Math.cos((x * Math.PI) / 180) : Math.cos(x))],
  ['tan', (x, a) => (a === 'DEG' ? Math.tan((x * Math.PI) / 180) : Math.tan(x))],
  ['asin', (x, a) => (a === 'DEG' ? (Math.asin(x) * 180) / Math.PI : Math.asin(x))],
  ['acos', (x, a) => (a === 'DEG' ? (Math.acos(x) * 180) / Math.PI : Math.acos(x))],
  ['atan', (x, a) => (a === 'DEG' ? (Math.atan(x) * 180) / Math.PI : Math.atan(x))],
  ['ln', (x) => Math.log(x)],
  ['log', (x) => Math.log10(x)],
  ['sqrt', (x) => Math.sqrt(x)],
  ['abs', (x) => Math.abs(x)],
  ['exp', (x) => Math.exp(x)], // e^x
  ['exp10', (x) => 10 ** x],   // 10^x
  ['rand', () => Math.random()],
])

const constants = new Map([
  ['pi', Math.PI],
  ['π', Math.PI],
  ['e', Math.E],
])

function factorial(n) {
  if (n < 0 || !Number.isFinite(n)) return NaN
  if (Math.floor(n) !== n) return NaN
  let r = 1
  for (let i = 2; i <= n; i++) r *= i
  return r
}

export function tokenize(expr) {
  const tokens = []
  let i = 0
  while (i < expr.length) {
    const ch = expr[i]
    if (isWhitespace(ch)) { i++; continue }
    if (isDigit(ch) || (ch === '.' && isDigit(expr[i+1]))) {
      let s = ch; i++
      while (i < expr.length && (isDigit(expr[i]) || expr[i] === '.')) { s += expr[i++] }
      tokens.push({ type: 'num', value: parseFloat(s) })
      continue
    }
    if (isLetter(ch)) {
      let s = ch; i++
      while (i < expr.length && (isLetter(expr[i]) || isDigit(expr[i]))) { s += expr[i++] }
      const lower = s.toLowerCase()
      if (functions.has(lower)) tokens.push({ type: 'fn', value: lower })
      else if (constants.has(lower)) tokens.push({ type: 'num', value: constants.get(lower) })
      else tokens.push({ type: 'var', value: lower.toUpperCase() })
      continue
    }
    if ('+-*/^()!,%'.includes(ch)) {
      tokens.push({ type: 'op', value: ch })
      i++; continue
    }
    tokens.push({ type: 'err', value: ch }); i++
  }
  return tokens
}

export function toRPN(tokens) {
  const out = []
  const stack = []
  let prev = null
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i]
    if (t.type === 'num' || t.type === 'var') {
      out.push(t)
    } else if (t.type === 'fn') {
      stack.push(t)
    } else if (t.type === 'op') {
      if (t.value === '(') { stack.push(t) }
      else if (t.value === ')') {
        while (stack.length && stack[stack.length-1].value !== '(') out.push(stack.pop())
        if (!stack.length) throw new Error('Mismatched parentheses')
        stack.pop()
        if (stack.length && stack[stack.length-1].type === 'fn') out.push(stack.pop())
      } else if (t.value === '!' || t.value === '%') {
        out.push(t)
      } else {
        // unary minus -> 0 - x
        if (t.value === '-' && (!prev || (prev.type !== 'num' && prev.type !== 'var' && prev.value !== ')' && prev.type !== 'postfix'))) {
          out.push({ type: 'num', value: 0 })
        }
        while (
          stack.length && stack[stack.length-1].type === 'op' && stack[stack.length-1].value !== '(' &&
          ((rightAssoc[t.value] ? precedence[t.value] < precedence[stack[stack.length-1].value]
                                : precedence[t.value] <= precedence[stack[stack.length-1].value]))
        ) {
          out.push(stack.pop())
        }
        stack.push(t)
      }
    } else if (t.type === 'err') {
      throw new Error(`Invalid token: ${t.value}`)
    }
    prev = t
  }
  while (stack.length) {
    const top = stack.pop()
    if (top.value === '(' || top.value === ')') throw new Error('Mismatched parentheses')
    out.push(top)
  }
  return out
}

export function evalRPN(rpn, angleMode = 'DEG', vars = {}) {
  const st = []
  for (const t of rpn) {
    if (t.type === 'num') st.push(t.value)
    else if (t.type === 'var') {
      const v = vars[t.value]
      if (typeof v !== 'number') throw new Error(`Unknown variable ${t.value}`)
      st.push(v)
    }
    else if (t.type === 'fn') {
      const a = st.pop()
      if (a === undefined) throw new Error('Insufficient arguments')
      const f = functions.get(t.value)
      if (!f) throw new Error('Unknown function')
      st.push(f(a, angleMode))
    } else if (t.type === 'op') {
      const v = t.value
      if (v === '!' || v === '%') {
        const a = st.pop()
        if (a === undefined) throw new Error('Insufficient arguments')
        st.push(v === '!' ? factorial(a) : a / 100)
        continue
      }
      const b = st.pop(); const a = st.pop()
      if (a === undefined || b === undefined) throw new Error('Insufficient arguments')
      switch (v) {
        case '+': st.push(a + b); break
        case '-': st.push(a - b); break
        case '*': st.push(a * b); break
        case '/': st.push(b === 0 ? Infinity : a / b); break
        case '^': st.push(Math.pow(a, b)); break
        default: throw new Error('Unknown operator')
      }
    }
  }
  if (st.length !== 1) throw new Error('Invalid expression')
  return st[0]
}

export function evaluateExpression(expr, { angleMode = 'DEG', vars = {} } = {}) {
  const tokens = tokenize(expr)
  const rpn = toRPN(tokens)
  return evalRPN(rpn, angleMode, vars)
}

// Combinatorics helpers (used via hook-level helpers)
export function nCr(a, b) {
  if (a < 0 || b < 0) return NaN
  if (b > a) return 0
  a = Math.floor(a); b = Math.floor(b)
  let num = 1, den = 1
  for (let i = 1; i <= b; i++) { num *= (a - (i - 1)); den *= i }
  return num / den
}
export function nPr(a, b) {
  if (a < 0 || b < 0) return NaN
  if (b > a) return 0
  a = Math.floor(a); b = Math.floor(b)
  let res = 1
  for (let i = 0; i < b; i++) res *= (a - i)
  return res
}

