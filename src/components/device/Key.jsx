export default function Key({
  label,
  subLabel,
  alphaLabel,
  color = 'dark',
  onPress,
  wide = false,
  disabled = false,
}) {
  const colorMap = { dark: 'key-dark', light: 'key-light', accent: 'key-accent', orange: 'key-orange' }
  return (
    <button
      type="button"
      onClick={disabled ? undefined : onPress}
      disabled={disabled}
      className={`key ${colorMap[color]} ${wide ? 'key-wide' : ''} ${disabled ? 'key-disabled' : ''}`}
    >
      {!!subLabel && <span className="key-sub">{subLabel}</span>}
      {!!alphaLabel && <span className="key-alpha">{alphaLabel}</span>}
      <span className="font-medium">{label}</span>
    </button>
  )
}
