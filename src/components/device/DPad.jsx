export default function DPad({ onUp, onDown, onLeft, onRight, onOk }) {
  return (
    <div className="dpad">
      <div className="dpad-ring" />
      <button aria-label="Up" onClick={onUp} className="dpad-up" />
      <button aria-label="Down" onClick={onDown} className="dpad-down" />
      <button aria-label="Left" onClick={onLeft} className="dpad-left" />
      <button aria-label="Right" onClick={onRight} className="dpad-right" />
      <button aria-label="OK" onClick={onOk} className="dpad-ok">OK</button>
    </div>
  )
}
