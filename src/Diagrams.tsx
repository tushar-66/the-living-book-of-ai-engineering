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
  const layers = [0, 1, 2, 3];
  const cell = (column: number, row: number) => ({
    x: 128 + column * 21 - row * 21,
    y: 45 + column * 9 + row * 9,
  });
  return <figure className="cover-art">
    <figcaption><span>FIG. 01</span><span>LAYER ACTIVATIONS</span></figcaption>
    <svg className={moving && !reduced ? 'moving' : ''} viewBox="0 0 430 270" role="img" aria-label="Illustrative activation grids stacked across four network layers">
      <defs>
        <pattern id="scope-grid" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".8" fill="#6ba7bf" opacity=".4"/></pattern>
        <linearGradient id="plane-fill" x2="1" y2="1" gradientUnits="objectBoundingBox"><stop stopColor="#103b50"/><stop offset="1" stopColor="#19234c"/></linearGradient>
      </defs>
      <rect width="430" height="270" fill="url(#scope-grid)"/>
      {layers.map(layer => <g key={layer} transform={`translate(${layer*32} ${(3-layer)*35})`}>
        <path d="M128 39l108 46-108 46L20 85Z" fill="url(#plane-fill)" stroke="#69cbdc" strokeWidth="1.2"/>
        {Array.from({length:25},(_,i)=>{
          const {x,y}=cell(i%5,Math.floor(i/5));
          const intensity=((i*7+layer*11)%19)/19;
          return <path key={i} d={`M${x} ${y}l18 7.7-18 7.7-18-7.7Z`} fill={layer%2?'#a995ff':'#4ce7e0'} opacity={.13+intensity*.7}/>;
        })}
        <path className="signal" d={`M236 85h${48-layer*8}l12 -12h22`} fill="none" stroke="#86dce8"/>
        <text x={322-layer*8} y="76" fill="#c3dfed" fontFamily="monospace" fontSize="10">L{layer+1}</text>
      </g>)}
    </svg>
    <button className="art-control" aria-label={moving ? 'Pause cover illustration' : 'Play cover illustration'} onClick={() => setMoving(!moving)}>{moving ? <Pause size={14}/> : <Play size={14}/>} {moving ? 'Pause signal' : 'Trace signal'}</button>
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
