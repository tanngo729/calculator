import { useEffect } from 'react'
import Frame from './device/Frame'
import Display from './device/Display'
import Keypad from './device/Keypad'
import DPad from './device/DPad'
import useScientificCalc from '../hooks/useScientificCalc'

export default function ScientificCalculator() {
  const calc = useScientificCalc()
  const { state, actions } = calc
  const { expr, preview, angleMode, shift, format, sd } = state

  useEffect(() => {
    const onKey = (e) => {
      const k = e.key
      if (/^[0-9]$/.test(k)) return actions.inputNumber(k)
      if (k === '.') return actions.inputDot()
      if (k === '+') return actions.inputOperator('+')
      if (k === '-') return actions.inputOperator('-')
      if (k === '*' || k.toLowerCase() === 'x') return actions.inputOperator('*')
      if (k === '/') return actions.inputOperator('/')
      if (k === '%') return actions.inputOperator('%')
      if (k === '(' || k === ')') return actions.inputParen(k)
      if (k.toLowerCase() === 'p') return actions.inputConst('pi')
      if (k.toLowerCase() === 'e') return actions.inputConst('e')
      if (k === 'Backspace') return actions.del()
      if (k === 'Escape') return actions.clear()
      if (k === 'Enter' || k === '=') return actions.evaluate()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [actions])
  return (
    <Frame
      header={(
        <div>
          {/* Display */}
          <Display expr={expr} result={preview} angleMode={angleMode} shift={shift} format={format} sd={sd} />
          {/* Round buttons + labels row */}
          <div className="flex items-center justify-between mt-2 px-1">
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-amber-300 select-none">SHIFT</span>
              <span className="w-4 h-4 rounded-full bg-gradient-to-b from-gray-300 to-gray-400 border border-black/40 shadow-inner" />
              <span className="text-[10px] text-rose-300 select-none">ALPHA</span>
              <span className="w-4 h-4 rounded-full bg-gradient-to-b from-gray-300 to-gray-400 border border-black/40 shadow-inner" />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-gray-300 select-none">MENU SETUP</span>
              <span className="w-4 h-4 rounded-full bg-gradient-to-b from-gray-300 to-gray-400 border border-black/40 shadow-inner" />
              <span className="text-[10px] text-gray-300 select-none">ON</span>
              <span className="w-4 h-4 rounded-full bg-gradient-to-b from-gray-300 to-gray-400 border border-black/40 shadow-inner" />
            </div>
          </div>
          {/* D-Pad */}
          <DPad onUp={()=>{}} onDown={()=>{}} onLeft={()=>{}} onRight={()=>{}} onOk={()=>{}} />
        </div>
      )}
    >
      <Keypad state={state} actions={actions} />
    </Frame>
  )
}
