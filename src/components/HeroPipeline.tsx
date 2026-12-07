import './HeroPipeline.css'

const NODES = ['Source', 'Ingest', 'Transform', 'Warehouse']

export function HeroPipeline() {
  return (
    <div className="hero-pipeline" aria-hidden="true">
      <div className="hero-glow" />
      <svg className="hero-svg" viewBox="0 0 960 420" role="presentation">
        <defs>
          <linearGradient id="pipeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#1a6a6c" />
            <stop offset="55%" stopColor="#2f8f9d" />
            <stop offset="100%" stopColor="#e8a05c" />
          </linearGradient>
        </defs>
        <path
          className="pipe-path"
          d="M80 210 C 220 80, 320 340, 480 210 S 740 80, 880 210"
          fill="none"
          stroke="url(#pipeGrad)"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <circle className="packet packet-a" r="10" fill="#e8a05c">
          <animateMotion dur="5.5s" repeatCount="indefinite" path="M80 210 C 220 80, 320 340, 480 210 S 740 80, 880 210" />
        </circle>
        <circle className="packet packet-b" r="8" fill="#2f8f9d">
          <animateMotion dur="5.5s" begin="1.8s" repeatCount="indefinite" path="M80 210 C 220 80, 320 340, 480 210 S 740 80, 880 210" />
        </circle>
        <circle className="packet packet-c" r="7" fill="#0f3d3e">
          <animateMotion dur="5.5s" begin="3.4s" repeatCount="indefinite" path="M80 210 C 220 80, 320 340, 480 210 S 740 80, 880 210" />
        </circle>
      </svg>
      <ul className="hero-nodes">
        {NODES.map((label) => (
          <li key={label}>
            <span className="node-dot" />
            {label}
          </li>
        ))}
      </ul>
    </div>
  )
}
