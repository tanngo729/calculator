import Key from './Key'

export default function Keypad({ actions, state }) {
  const { shift, valueRaw } = state
  const { toggleShift } = actions

  const press = (main, shifted) => () => {
    const action = shift && shifted ? shifted : main
    action()
    if (shift) toggleShift()
  }

  const {
    inputNumber, inputDot, inputOperator, inputParen, inputFn, inputConst, inputVar,
    clear, del, evaluate, toggleAngle, insertAns, toggleSCI, toggleSD, storeVar,
  } = actions

  const storeOrRecall = (letter) => () => {
    if (shift) {
      storeVar(letter, Number(valueRaw))
      toggleShift()
    } else {
      inputVar(letter)
    }
  }

  return (
    <div className="mt-3 space-y-2">
      {/* Row: soft keys similar to fx */}
      <div className="grid grid-cols-6 gap-2">
        <Key label="OPTN" onPress={() => {}} />
        <Key label="CALC" onPress={() => {}} />
        <Key label="x^2" subLabel="x^3" onPress={press(() => inputOperator('^2'), () => inputOperator('^3'))} />
        <Key label="sqrt" subLabel="cuberoot" onPress={press(() => inputFn('sqrt'), () => inputOperator('^(1/3)'))} />
        <Key label="1/x" onPress={() => inputOperator('^(-1)')} />
        <Key label="^" onPress={() => inputOperator('^')} />
      </div>

      {/* Row: functions */}
      <div className="grid grid-cols-6 gap-2">
        <Key label="log" onPress={() => inputFn('log')} />
        <Key label="ln" onPress={() => inputFn('ln')} />
        <Key label="sin" subLabel="asin" onPress={press(() => inputFn('sin'), () => inputFn('asin'))} />
        <Key label="cos" subLabel="acos" onPress={press(() => inputFn('cos'), () => inputFn('acos'))} />
        <Key label="tan" subLabel="atan" onPress={press(() => inputFn('tan'), () => inputFn('atan'))} />
        <Key label="DRG" onPress={toggleAngle} />
      </div>

      {/* Row: parentheses/constants/tools */}
      <div className="grid grid-cols-6 gap-2">
        <Key label="(" onPress={() => inputParen('(')} />
        <Key label=")" onPress={() => inputParen(')')} />
        <Key label="π" onPress={() => inputConst('pi')} />
        <Key label="e" onPress={() => inputConst('e')} />
        <Key label="x!" onPress={() => inputOperator('!')} />
        <Key label="S↔D" onPress={toggleSD} />
      </div>

      {/* Row: control + right column like DEL/AC */}
      <div className="grid grid-cols-6 gap-2">
        <Key label="7" onPress={() => inputNumber('7')} />
        <Key label="8" onPress={() => inputNumber('8')} />
        <Key label="9" onPress={() => inputNumber('9')} />
        <Key label="DEL" color="light" onPress={del} />
        <Key label="AC" color="accent" onPress={clear} />
        <Key label="%" onPress={() => inputOperator('%')} />
      </div>

      <div className="grid grid-cols-6 gap-2">
        <Key label="4" onPress={() => inputNumber('4')} />
        <Key label="5" onPress={() => inputNumber('5')} />
        <Key label="6" onPress={() => inputNumber('6')} />
        <Key label="×" onPress={() => inputOperator('*')} />
        <Key label="÷" onPress={() => inputOperator('/')} />
        <Key label="Ans" onPress={insertAns} />
      </div>

      <div className="grid grid-cols-6 gap-2">
        <Key label="1" onPress={() => inputNumber('1')} />
        <Key label="2" onPress={() => inputNumber('2')} />
        <Key label="3" onPress={() => inputNumber('3')} />
        <Key label="+" onPress={() => inputOperator('+')} />
        <Key label="-" onPress={() => inputOperator('-')} />
        <Key label="ENG" onPress={toggleSCI} />
      </div>

      <div className="grid grid-cols-6 gap-2">
        <Key label="0" wide onPress={() => inputNumber('0')} />
        <Key label="." onPress={inputDot} />
        <Key label="10^x" subLabel="e^x" onPress={press(() => inputFn('exp10'), () => inputFn('exp'))} />
        <Key label="=" color="orange" onPress={evaluate} />
      </div>

      {/* Memory row */}
      <div className="grid grid-cols-6 gap-2">
        <Key label="STO" onPress={() => {}} />
        <Key label="RCL" onPress={() => {}} />
        <Key label="A" onPress={storeOrRecall('A')} />
        <Key label="B" onPress={storeOrRecall('B')} />
        <Key label="C" onPress={storeOrRecall('C')} />
        <Key label="D" onPress={storeOrRecall('D')} />
      </div>
    </div>
  )
}

