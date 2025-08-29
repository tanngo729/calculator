import Calculator from './components/Calculator.jsx'

export default function App() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gray-900 text-white p-4">
      <div className="w-full max-w-sm">
        <Calculator />
        <p className="text-center text-xs text-gray-400 mt-4 select-none">Built with React + Tailwind CSS</p>
      </div>
    </div>
  )
}
