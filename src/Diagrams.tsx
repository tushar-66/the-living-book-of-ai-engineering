import { useId, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Pause, Play } from 'lucide-react';
import { cosine } from './math';

export function VectorLab() {
  const [degrees, setDegrees] = useState(45);
  const [length, setLength] = useState(2);
  const radians = degrees * Math.PI / 180;
  const b: [number, number] = [length * Math.cos(radians), length * Math.sin(radians)];
  const score = cosine([1, 0], b);
  const arrow = useId();
  return <figure className="plate">
    <figcaption><span>VECTOR LAB</span><strong>Change the angle or length of vector b</strong></figcaption>
    <svg viewBox="0 0 400 200" role="img" aria-label={`Angle between vectors is ${degrees} degrees`}>
      <defs><marker id={arrow} markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0L7 4L0 8Z" fill="context-stroke"/></marker></defs>
      <path d="M25 154h350M200 15v165" stroke="currentColor" opacity=".28" />
      <path d={`M230 154 A30 30 0 0 0 ${200 + 30 * Math.cos(radians)} ${154 - 30 * Math.sin(radians)}`} fill="none" stroke="currentColor" />
      <path d="M200 154h53" stroke="currentColor" strokeWidth="3" markerEnd={`url(#${arrow})`} />
      <path d={`M200 154L${200 + b[0] * 43} ${154 - b[1] * 43}`} stroke="var(--accent)" strokeWidth="4" markerEnd={`url(#${arrow})`} />
    </svg>
    <div className="lab-fields">
      <label>Angle <strong>{degrees}°</strong><input type="range" min="0" max="180" value={degrees} onChange={event => setDegrees(Number(event.target.value))}/></label>
      <label>Length <strong>{length.toFixed(1)}</strong><input type="range" min=".5" max="3" step=".1" value={length} onChange={event => setLength(Number(event.target.value))}/></label>
    </div>
    <output>Cosine similarity <strong>{score?.toFixed(3)}</strong><span> · </span>Dot product <strong>{b[0].toFixed(3)}</strong></output>
  </figure>;
}

export function CoverArt() {
  const [moving, setMoving] = useState(false);
  const reduced = useReducedMotion();
  const points = [[74,169],[74,227],[74,285],[204,134],[204,198],[204,262],[204,326],[342,169],[342,227],[342,285],[465,227]];
  const edges = points.slice(0,3).flatMap((_, a) => [3,4,5,6].map(b => [a,b]))
    .concat([3,4,5,6].flatMap(a => [7,8,9].map(b => [a,b])), [[7,10],[8,10],[9,10]]);
  return <figure className="cover-art">
    <figcaption><span>FIG. 01</span><span>THE SHAPE OF A NETWORK</span></figcaption>
    <svg className={moving && !reduced ? 'moving' : ''} viewBox="0 65 540 310" role="img" aria-label="Engraving of a layered neural network">
      <defs><pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#c69d68" strokeOpacity=".18"/></pattern><radialGradient id="glow"><stop stopColor="#f4ca91" stopOpacity=".26"/><stop offset="1" stopColor="#f4ca91" stopOpacity="0"/></radialGradient></defs>
      <rect x="20" y="85" width="500" height="275" fill="url(#grid)"/>
      <ellipse cx="265" cy="224" rx="220" ry="126" fill="url(#glow)"/>
      {[76,105,132].map(r => <circle key={r} cx="263" cy="225" r={r} fill="none" stroke="#c69d68" strokeOpacity=".29" strokeDasharray="2 5"/>)}
      {edges.map(([a,b], index) => <path key={index} d={`M${points[a].join(',')}L${points[b].join(',')}`} fill="none" stroke="#e4bd86" strokeOpacity={index % 4 === 0 ? '.83' : '.34'} className={index % 4 === 0 ? 'signal' : undefined}/>)}
      {points.map(([x,y], index) => <g key={index}><circle cx={x} cy={y} r={14} fill="#302522" stroke="#c69d68"/><circle cx={x} cy={y} r={4} fill="#f2ce9a"/></g>)}
      {[[74,'INPUT'],[204,'HIDDEN'],[342,'HIDDEN'],[465,'OUTPUT']].map(([x,label]) => <text key={x} x={x} y="354" textAnchor="middle" fill="#d4a978" fontSize="10" letterSpacing="2">{label}</text>)}
      <path d="M268 93v27m-14-13h28M420 122v19m-9-10h18M122 312v20m-10-10h20" stroke="#e9bd85" opacity=".75"/>
    </svg>
    <button className="art-control" aria-label={moving ? 'Pause cover illustration' : 'Play cover illustration'} onClick={() => setMoving(!moving)}>{moving ? <Pause size={14}/> : <Play size={14}/>} {moving ? 'Pause plate' : 'Animate plate'}</button>
  </figure>;
}

const attentionRows = [
  { weights: [1, null, null], explanation: 'The first token can only use its own value.' },
  { weights: [.25, .75, null], explanation: 'The second token can use values 2 and 6. Its weighted output is 5.' },
  { weights: [.2, .3, .5], explanation: 'The third token can use all three values. Its weighted output is 2.2.' },
];

export function AttentionLab() {
  const [selected, setSelected] = useState(1);
  const reduced = useReducedMotion();
  return <figure className="plate">
    <figcaption><span>ATTENTION MATRIX</span><strong>Choose a query position to see what it can attend to</strong></figcaption>
    <svg viewBox="0 0 395 224" role="img" aria-label="Three by three causal attention matrix. Keys to the right of each query position are masked.">
      <text x="209" y="23" fontSize="13">Key position</text>
      {[1, 2, 3].map((key, index) => <text key={key} x={150 + index * 67} y="47" fontSize="12" textAnchor="middle">{key}</text>)}
      <motion.rect x="37" width="281" height="48" rx="4" fill="none" stroke="var(--accent)" strokeWidth="2"
        initial={false} animate={{ y: 55 + selected * 51 }} transition={{ duration: reduced ? 0 : .25 }}/>
      {attentionRows.map(({ weights }, row) => <g key={row} transform={`translate(0 ${60 + row * 51})`}>
        <text x="52" y="23" fontSize="12">Query {row + 1}</text>
        {weights.map((weight, column) => <g key={column} transform={`translate(${120 + column * 67} 0)`}>
          <rect width="60" height="38" rx="3" fill={weight === null ? 'var(--paper)' : 'var(--accent)'}
            fillOpacity={weight === null ? 1 : .12 + weight * .34} stroke="var(--line)"/>
          <text x="30" y="24" fontSize="12" textAnchor="middle">{weight === null ? 'masked' : weight.toFixed(2)}</text>
        </g>)}
      </g>)}
    </svg>
    <div className="controls" aria-label="Query position">
      {attentionRows.map((_, position) => <button key={position} aria-pressed={selected === position}
        onClick={() => setSelected(position)}>Query {position + 1}</button>)}
    </div>
    <output>{attentionRows[selected].explanation}</output>
  </figure>;
}
