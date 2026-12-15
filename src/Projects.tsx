import { Icon } from './assets/icons/Icon'
export const projects = [
  {
    name: 'straytext',
    description: 'Chat and share files directly between browsers over WebRTC. Message history stays on each device.',
  },
  {
    name: 'bifrost-llm',
    description: 'Route prompts to local language models based on complexity and response time, with automatic fallback if a model fails.',
  },
  {
    name: 'NeuralStudio',
    description: 'Compare language models side by side on Windows, run repeatable benchmarks and rate responses without seeing the model names.',
  },
]

export function Projects({ compact = false }: { compact?: boolean }) {
  return <ol className={compact ? 'projects compact' : 'projects'} aria-label="GitHub projects">
    {projects.map(({ name, description }, index) => (
      <li key={name}>
        <a href={'https://github.com/aaryamanshrivastav0106/' + name.toLowerCase()}>
          <small aria-hidden="true">0{index + 1}</small>
          <strong>{name}</strong>
          {!compact && <span>{description}</span>}
          <Icon name="arrow"/>
        </a>
      </li>
    ))}
  </ol>
}
