import { technology } from '@/data/services'
const layers = [
  ['Design', 'Define the interaction and the states people will see.', 'ui-ux-design'],
  ['Frontend', 'Turn those states into accessible screens and controls.', 'web-development'],
  ['Backend', 'Validate requests and apply the rules behind each action.', 'backend-development'],
  ['Data', 'Store the changes and return the updated record.', 'data'],
  ['Infrastructure', 'Deploy and monitor the systems that serve the product.', 'cloud-devops'],
]
export default function Technology() {
  return (
    <section className="ecosystem blocker">
      <p className="label">
        <i>04</i>Technology
      </p>
      <h2>Behind each interaction.</h2>
      <div className="layerMap">
        {layers.map(([title, description, key], i) => (
          <div key={key} className="layer">
            <svg aria-hidden="true" viewBox="0 0 420 320">
              {layers.map(([, , k], j) => (
                <path
                  key={k}
                  className={j === i ? 'current' : ''}
                  d="M30 65 205 6 390 65 205 125Z"
                  transform={'translate(0 ' + 44 * j + ')'}
                />
              ))}
            </svg>
            <details name="layers" open={i === 0}>
              <summary>
                <small>0{i + 1}</small>
                {title}
              </summary>
              <p>{description}</p>
              {technology[key]?.length ? (
                <p className="technical">{technology[key].join(' / ')}</p>
              ) : null}
            </details>
          </div>
        ))}
      </div>
    </section>
  )
}
