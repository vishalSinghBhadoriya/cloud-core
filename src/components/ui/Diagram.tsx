const paths = [
  'M40 55H215V188H40ZM40 86H215M89 86V188M115 113H184V157H115Z',
  'M85 72L33 125L85 178M167 72L219 125L167 178M145 47L107 201',
  'M43 72C43 28 209 28 209 72V181C209 225 43 225 43 181ZM43 72C43 116 209 116 209 72M43 126C43 170 209 170 209 126',
  'M91 25H161Q181 25 181 45V201Q181 221 161 221H91Q71 221 71 201V45Q71 25 91 25ZM105 43H147M110 201H142',
  'M42 92H210L219 207H33ZM87 111V74A39 39 0 0 1 165 74V111',
  'M126 25L222 78L126 131L30 78ZM30 122L126 175L222 122M30 166L126 219L222 166',
  'M78 187A50 50 0 0 1 69 87A65 65 0 0 1 193 109A40 40 0 0 1 187 187ZM126 164V92M97 121L126 92L155 121',
  'M40 180A100 100 0 1 1 212 180ZM126 146L183 78M71 81L80 90M126 57V70M51 133H66M186 133H201',
]
export function Diagram({ index }: { index: number }) {
  return (
    <svg
      className="diagram"
      viewBox="0 0 252 252"
      fill="none"
      stroke="currentColor"
      aria-hidden="true"
    >
      <circle cx="126" cy="126" r="124" strokeDasharray="2 6" />
      {Array.from({ length: 9 }, (_, i) => (
        <path
          key={i}
          d={paths[index - 1]}
          transform={'translate(' + i + ' ' + i + ')'}
          opacity={i === 8 ? 1 : 0.2}
        />
      ))}
    </svg>
  )
}
