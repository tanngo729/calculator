export default function Display({ expr, result, angleMode, shift, format, sd }) {
  return (
    <div className="display-wrap">
      <div className="display-indicator">
        <div className="space-x-2 select-none">
          <span className="px-1 py-[1px] rounded bg-black/40 border border-white/10">{angleMode}</span>
          {shift ? (
            <span className="px-1 py-[1px] rounded bg-orange-500/20 text-orange-300 border border-orange-400/30">SHIFT</span>
          ) : (
            <span className="px-1 py-[1px] rounded bg-transparent text-transparent border border-transparent">SHIFT</span>
          )}
        </div>
        <div className="text-gray-400 select-none">{sd}/{format}</div>
      </div>
      <div className="h-14 sm:h-16 flex flex-col justify-end text-right overflow-hidden">
        <div className="display-topline">{expr || '\u00A0'}</div>
        <div className="display-bottomline">{result}</div>
      </div>
    </div>
  )
}
