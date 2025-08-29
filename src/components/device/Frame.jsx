export default function Frame({ header, children }) {
  return (
    <div className="device-frame w-[340px] sm:w-[380px]">
      <div className="device-brand">
        <div className="device-brand-head">
          <div className="brand-casio">CASIO</div>
          <div className="brand-classwiz">CLASSWIZ</div>
          <div className="brand-model">fx-580VN X</div>
        </div>
        {header}
        {children}
      </div>
    </div>
  )
}

