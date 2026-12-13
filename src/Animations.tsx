import { useEffect, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, MotionConfig, useReducedMotion } from 'motion/react';
import { ArrowDownToLine, ArrowRight, Pause, Play, RotateCcw, SkipBack, SkipForward, X } from 'lucide-react';

type Frame = [label: string, explanation: string];
type Demo = { title: string; frames: readonly Frame[]; scene: (step: number) => ReactNode };

function Card({ label, children, active = false }: { label: string; children: ReactNode; active?: boolean }) {
  return <div className={`scene-card ${active ? 'scene-active' : ''}`}><small>{label}</small><div>{children}</div></div>;
}

function Values({ values, tone = 'mint' }: { values: (string | number)[]; tone?: 'mint' | 'gold' }) {
  return <div className={`scene-values ${tone}`}>{values.map((value, index) => <span key={index}>{value}</span>)}</div>;
}

const docs = [
  { id: 'C', name: 'Position encodings', score: 0, x: 48, y: 25 },
  { id: 'B', name: 'Cosine similarity', score: .8, x: 164, y: 83 },
  { id: 'A', name: 'Vector normalization', score: 1, x: 193, y: 170 },
];

function SearchScene({ step }: { step: number }) {
  const rows = step === 2 ? [...docs].reverse() : docs;
  return <div className="search-scene">
    <div className="scene-plot">
      <svg viewBox="0 0 275 219" role="img" aria-label="Unit vectors A, B and C. A points in the same direction as the query.">
        <path d="M35 170H259M48 192V16" className="scene-axis"/>
        <path d="M48 25 A145 145 0 0 1 193 170" className="scene-guide"/>
        {docs.map(({ x, y, id }) => <g key={id}>
          <line className={step === 2 && id === 'C' ? 'scene-axis' : 'scene-ray'} x1="48" y1="170" x2={x} y2={y}/>
          <circle cx={x} cy={y} r="5" className="scene-point"/>
          <text x={x + (id === 'A' ? -14 : 9)} y={y - 9}>{id}</text>
        </g>)}
        <motion.path d="M48 170H193" className="scene-query" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}/>
        <text x="133" y="196" className="scene-gold-text">query (1, 0)</text>
      </svg>
    </div>
    <div className="search-results">
      <small>{step === 0 ? 'INDEXED DOCUMENTS' : step === 1 ? 'COSINE SCORES' : 'TOP 2 RESULTS'}</small>
      {rows.map(({ id, name, score }, index) => <motion.div layout key={id} className={`search-result ${step === 2 && index < 2 ? 'selected-result' : ''}`}>
        <span>{step === 2 && index < 2 ? index + 1 : id}</span>
        <div>{name}{step > 0 && <div className="score-track"><motion.i initial={{ width: 0 }} animate={{ width: `${score * 100}%` }}/></div>}</div>
        {step > 0 && <b>{score.toFixed(2)}</b>}
      </motion.div>)}
    </div>
  </div>;
}

const graphNodes = [[31,144],[120,57],[124,178],[226,116],[216,194],[302,61]];
const graphEdges = [[0,1],[0,2],[1,2],[1,3],[2,3],[2,4],[3,4],[3,5],[4,5]];
const walk = [0, 1, 3, 5];

function GraphScene({ step }: { step: number }) {
  const current = walk[step];
  const [x, y] = graphNodes[current];
  return <div className="wide-scene"><svg viewBox="0 0 360 225" role="img" aria-label={`Graph walk is at node ${'ABCDEF'[current]}`}>
    {graphEdges.map(([a,b]) => <line key={`${a}-${b}`} x1={graphNodes[a][0]} y1={graphNodes[a][1]} x2={graphNodes[b][0]} y2={graphNodes[b][1]} className="scene-axis"/>)}
    {walk.slice(0, step).map((node,i) => <line key={node} x1={graphNodes[node][0]} y1={graphNodes[node][1]} x2={graphNodes[walk[i+1]][0]} y2={graphNodes[walk[i+1]][1]} className="scene-ray"/>)}
    <motion.circle r="24" className="scene-ring" animate={{ cx: x, cy: y }} initial={false}/>
    {graphNodes.map(([nx,ny],i) => <g key={i}><circle cx={nx} cy={ny} r="16" className="graph-node"/><text textAnchor="middle" x={nx} y={ny+5}>{'ABCDEF'[i]}</text></g>)}
    <path d="M327 32v20m-10-10h20" className="scene-query"/><text x="292" y="24" className="scene-gold-text">query</text>
  </svg></div>;
}

function TokenScene({ step }: { step: number }) {
  const pieces = ['AI', '␠engineering'];
  return <div className="scene-stack">
    <Card label="INPUT TEXT" active={step === 0}><strong>AI engineering</strong></Card>
    <div className="token-grid">
      {pieces.map((piece, i) => <div key={piece} className="scene-stack">
        <Card label="TOKEN PIECE" active={step === 0}><code>{piece}</code></Card>
        {step >= 1 && <Card label="VOCABULARY ID" active={step === 1}><Values values={[i]} tone="gold"/></Card>}
        {step >= 2 && <Card label={`EMBEDDING ROW ${i}`} active><Values values={i ? [.8, '0.3', -.4] : [.2, -.1, .7]}/></Card>}
      </div>)}
    </div>
  </div>;
}

function EmbeddingScene({ step }: { step: number }) {
  return <div className="scene-split">
    <div className="scene-stack">
      <Card label="TEXT A" active={step === 0}>Normalize the vector.</Card>
      <Card label="TEXT B" active={step === 0}>Make its length one.</Card>
      <Card label="TEXT C" active={step === 0}>Bake the bread.</Card>
      {step > 0 && <Card label="ENCODER OUTPUT" active><Values values={step === 1 ? ['A · (1, 0)', 'B · (0.8, 0.6)', 'C · (0, 1)'] : ['A ↔ B: 0.8', 'A ↔ C: 0']}/></Card>}
    </div>
    <div className="scene-plot"><svg viewBox="0 0 240 193" role="img" aria-label="Plot of three toy sentence embeddings">
      <path className="scene-axis" d="M33 167H214M48 176V17"/>
      {step > 0 && <><path d="M48 36L181 166M154 88L181 166" className="scene-guide"/>
        {[[181,166,'A'],[154,88,'B'],[48,36,'C']].map(([x,y,name]) => <g key={name}><circle cx={x} cy={y} r="6" className="scene-point"/><text x={Number(x)+10} y={Number(y)-5}>{name}</text></g>)}</>}
      {step === 2 && <path d="M154 88L181 166" className="scene-query"/>}
    </svg></div>
  </div>;
}

function NormalizeScene({ step }: { step: number }) {
  const point = step === 2 ? [63,139] : [175,55];
  return <div className="scene-split"><div className="scene-plot">
    <svg viewBox="0 0 234 203" role="img" aria-label={step === 2 ? 'A unit-length vector in the original direction' : 'A vector of length five with legs of length three and four'}>
      <path d="M35 160H210M35 160V23" className="scene-axis"/>
      <path d="M35 160L195 40" className="scene-guide"/>
      {step === 1 && <><path d="M35 160H175V55" className="scene-ray"/><text x="97" y="184">4</text><text x="185" y="112">3</text></>}
      <motion.line x1="35" y1="160" animate={{ x2: point[0], y2: point[1] }} initial={false} className="scene-query"/>
      <motion.circle r="6" animate={{ cx: point[0], cy: point[1] }} initial={false} className="scene-point"/>
    </svg></div>
    <div className="scene-stack"><Card label="VECTOR" active><Values values={step === 2 ? [0.8, 0.6] : [4, 3]}/></Card>
    <Card label="LENGTH">{['√(4² + 3²)', '√25 = 5', '5 ÷ 5 = 1'][step]}</Card></div>
  </div>;
}

function AttentionScene({ step }: { step: number }) {
  return <div className="scene-stack">
    <div className="scene-split">
      <Card label={step === 0 ? 'SCALED QUERY–KEY SCORES' : 'SOFTMAX WEIGHTS'} active>
        <Values values={step === 0 ? ['0', 'ln 3', 'masked'] : ['0.25', '0.75', '0']}/>
      </Card>
      <Card label="VALUE VECTORS · ONE DIMENSION"><Values values={[2, 6, 0]} tone="gold"/></Card>
    </div>
    <div className="attention-bars">
      {['Token 1', 'Token 2', 'Future token'].map((label, i) => <div key={label}>
        <small>{label}</small><motion.div initial={{ height: 0 }} animate={{ height: step > 0 ? [34, 102, 0][i] : 0 }}/><b>{i === 2 ? 'masked' : step === 0 ? ['0','ln 3'][i] : ['25%','75%'][i]}</b>
      </div>)}
    </div>
    {step === 2 && <Card label="WEIGHTED SUM" active><code>0.25 × 2 + 0.75 × 6 = 5</code></Card>}
  </div>;
}

function QuantScene({ step }: { step: number }) {
  const rows = [['0.64', '3','0.75'], ['−0.42','−2','−0.50'], ['2.00','7','1.75']];
  return <div className="scene-stack">
    <div className="quant-grid">
      <small>WEIGHT</small><small>CODE</small><small>REBUILT</small>
      {rows.flatMap((row, i) => row.map((cell, column) => <span key={`${i}-${column}`} className={column === step ? 'scene-active' : ''}>{column <= step ? cell : '·'}</span>))}
    </div>
    <svg viewBox="0 0 350 76" role="img" aria-label="Four-bit teaching grid from minus seven to seven">
      <path d="M25 33H325" className="scene-ray"/>
      {Array.from({length:15}, (_,i) => <line key={i} x1={25+i*300/14} x2={25+i*300/14} y1="26" y2="40" className="scene-axis"/>)}
      <text x="20" y="62">−7</text><text x="171" y="62">0</text><text x="321" y="62">7</text>
      {step > 0 && <motion.circle r="7" cy="33" initial={{ cx: 25 }} animate={{ cx: 325 }} className="scene-point"/>}
    </svg>
  </div>;
}

function LoraScene({ step }: { step: number }) {
  return <div className="scene-stack">
    <Card label="INPUT x"><Values values={[2, 1]} tone="gold"/></Card>
    <div className="scene-split">
      <Card label="FROZEN PATH · Wx" active={step === 0}><Values values={[2, 1]}/><small>W is the identity in this example</small></Card>
      <Card label={step < 2 ? 'ADAPTER PATH · Ax' : 'ADAPTER PATH · BAx'} active={step > 0}>
        {step === 0 ? <code>A = [1, −1]</code> : step === 1 ? <><code>2 − 1</code><Values values={[1]}/></> : <><code>[3, 2] × 1</code><Values values={[3, 2]}/></>}
      </Card>
    </div>
    {step === 2 && <Card label="ADD THE UPDATE · SCALE = 1" active><code>[2, 1] + [3, 2] = [5, 3]</code></Card>}
  </div>;
}

function ToolsScene({ step }: { step: number }) {
  const content = [['Model proposes', 'get_title({ id: "a" })'], ['Host checks access', 'schema ✓   ID allowed ✓'], ['Catalog returns data', '{ title: "Embeddings" }']];
  return <div className="scene-stack">
    {content.map(([label, value],i) => <Card key={label} label={label} active={step === i}>
      <code>{i <= step ? value : '—'}</code>
    </Card>)}
  </div>;
}

function LocalScene({ step }: { step: number }) {
  const tokens = ['The', ' cat', ' sat', ' down'];
  const visible = step + 2;
  return <div className="scene-stack">
    <Card label="CONTEXT" active><Values values={tokens.slice(0,visible)}/></Card>
    <div className="scene-split">
      <Card label="KV CACHE · ONE LAYER">
        <div className="cache-cells">{tokens.slice(0,visible).map((token,i) => <span key={token} className={i >= 2 && i === visible - 1 ? 'scene-active' : ''}>K{i+1} · V{i+1}</span>)}</div>
      </Card>
      <Card label={step === 0 ? 'PREFILL' : 'DECODE'}>
        <code>{step === 0 ? 'Cache the prompt' : `Reuse ${visible-1} cached pairs\nAppend 1 new pair`}</code>
      </Card>
    </div>
  </div>;
}

function RagScene({ step }: { step: number }) {
  return <div className="scene-stack">
    <Card label="QUESTION" active={step === 0}>Why normalize embeddings?</Card>
    {step > 0 && <div className="scene-split">
      <Card label="EVIDENCE [A] · SELECTED" active>Unit vectors let you use a dot product to get cosine similarity.</Card>
      <Card label="EVIDENCE [B] · OUTSIDE TOP K">Tokenizers split text into model-specific pieces.</Card>
    </div>}
    {step === 2 && <Card label="ANSWER WITH CITATION" active>After L2 normalization, dot product gives cosine similarity. <b>[A]</b></Card>}
  </div>;
}

const demos = {
  'vector-search': { title: 'From query vector to ranked results', scene: step => <SearchScene step={step}/>, frames: [
    ['Plot the query and documents', 'The query is (1, 0). A points along the same axis, B tilts upward, and C is perpendicular.'],
    ['Score each document', 'These vectors have unit length, so the dot product equals cosine similarity. With query (1, 0), the score is each document’s x-coordinate.'],
    ['Return the top two', 'Sort the scores descending. A (1.00) and B (0.80) survive the cutoff. C (0.00) is left out.'],
  ] },
  graph: { title: 'Follow a nearest-neighbor graph', scene: step => <GraphScene step={step}/>, frames: [
    ['Start at A', 'A is the entry point. Compare its immediate neighbors B and C against the query.'],
    ['Move toward the query', 'B is closer to the query than A and C. Inspect neighbors of B next.'],
    ['Inspect the next neighborhood', 'Move to D. From D, the search can discover F without scoring every point in the index.'],
    ['Stop at F', 'F is the best point reached by this greedy walk. A different graph or entry point can produce a different result.'],
  ] },
  embeddings: { title: 'How text gains coordinates', scene: step => <EmbeddingScene step={step}/>, frames: [
    ['Start with three sentences', 'A and B express a similar idea using different words. C describes an unrelated task.'],
    ['Encode each sentence', 'A retrieval encoder returns one vector per sentence. These two-dimensional coordinates are illustrative.'],
    ['Compare directions', 'The cosine between A and B is 0.8. A and C are perpendicular, which gives a score of 0.'],
  ] },
  normalize: { title: 'Shrink a vector to unit length', scene: step => <NormalizeScene step={step}/>, frames: [
    ['Start at (4, 3)', 'The endpoint is four units right and three up. The vector starts at the origin.'],
    ['Measure its length', 'The legs form a right triangle. The hypotenuse is √(4² + 3²) = 5.'],
    ['Divide both coordinates by five', 'The endpoint moves toward the origin to (0.8, 0.6). The vector still points in the same direction.'],
  ] },
  tokenizers: { title: 'From text to an embedding row', scene: step => <TokenScene step={step}/>, frames: [
    ['Split the input', 'In this toy tokenizer, the second piece includes the preceding space, shown as ␠.'],
    ['Look up vocabulary IDs', 'The tokenizer maps AI to ID 0 and ␠engineering to ID 1. IDs are table addresses.'],
    ['Gather the learned rows', 'The embedding lookup gathers row 0 and row 1. The output has two tokens and three features per token.'],
  ] },
  attention: { title: 'How a token mixes earlier values', scene: step => <AttentionScene step={step}/>, frames: [
    ['Score permitted keys', 'For query position 2, use toy logits 0 and ln 3. Mask position 3 before computing softmax.'],
    ['Turn logits into weights', 'Exponentiating gives 1 and 3. Divide by their sum of 4 to get 0.25 and 0.75. The masked position gets zero.'],
    ['Mix the value vectors', 'Multiply 2 by 0.25 and 6 by 0.75. Add them to get the attention output 5.'],
  ] },
  quantization: { title: 'What rounding and clipping change', scene: step => <QuantScene step={step}/>, frames: [
    ['Start with three weights', 'Use a symmetric code range from −7 to 7 and a shared step size of 0.25.'],
    ['Divide, round, and clip', '2.00 ÷ 0.25 gives 8. The largest allowed code is 7, so the quantizer clips it.'],
    ['Multiply each code by the scale', 'Reconstruct 7 as 1.75. The original 2.00 is now off by 0.25, illustrating clipping error.'],
  ] },
  lora: { title: 'Trace the frozen path and the adapter', scene: step => <LoraScene step={step}/>, frames: [
    ['Run the frozen base projection', 'The toy base matrix is the identity, so input [2, 1] produces [2, 1]. The adapter receives the same input.'],
    ['Compress through A', 'The rank-one adapter first computes [1, −1] · [2, 1] = 1. Two input features become one intermediate value.'],
    ['Expand through B and add', 'B maps that scalar to [3, 2]. With scale 1, adding the base output gives [5, 3].'],
  ] },
  tools: { title: 'Follow a tool call through the host', scene: step => <ToolsScene step={step}/>, frames: [
    ['The model proposes a call', 'The model asks for catalog record a using the declared get_title function.'],
    ['The host validates and authorizes', 'The host checks the function and argument schema, then confirms the user may read record a.'],
    ['Return the result to the model', 'The host executes the lookup and pairs its result with the original call so generation can continue.'],
  ] },
  local: { title: 'Watch the KV cache grow during decoding', scene: step => <LocalScene step={step}/>, frames: [
    ['Prefill the prompt', 'Process both input tokens and store their keys and values for each layer.'],
    ['Decode the next position', 'After sampling “sat,” process it using the two cached pairs and append its own key and value.'],
    ['Decode with three cached pairs', 'The same process appends a key and a value for “down.” Cache size grows with processed context length.'],
  ] },
  rag: { title: 'Turn retrieved evidence into a cited answer', scene: step => <RagScene step={step}/>, frames: [
    ['Read the question', 'The retriever uses the question to find a passage likely to support the answer.'],
    ['Select a relevant passage', 'The normalization passage ranks above the tokenizer passage and enters the prompt as source [A].'],
    ['Generate an answer grounded in [A]', 'The answer makes a claim supported by the retrieved passage and includes its source identifier.'],
  ] },
} satisfies Record<string, Demo>;

export type Topic = keyof typeof demos;

const gifs = import.meta.glob('./gifs/*.gif', { eager: true, import: 'default', query: '?url' }) as Record<string, string>;

export function Animation({ topic }: { topic: Topic }) {
  const { title, frames, scene } = demos[topic];
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [showGif, setShowGif] = useState(false);
  const reduced = useReducedMotion();
  const gif = gifs[`./gifs/${topic}.gif`];

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => setStep(value => (value + 1) % frames.length), 4200);
    return () => window.clearInterval(timer);
  }, [playing, frames.length]);

  function select(index: number) {
    setPlaying(false);
    setStep((index + frames.length) % frames.length);
  }

  return <figure className="animation" data-topic={topic}>
    <figcaption className="animation-heading"><div><span className="eyebrow">ANIMATED WALKTHROUGH</span><strong>{title}</strong></div></figcaption>
    <div className="animation-frame">
      <div className="scene" aria-hidden="true" inert>
        <MotionConfig reducedMotion="user"><AnimatePresence mode="popLayout" initial={false}>
          <motion.div key={step} initial={{ opacity: 0, y: reduced ? 0 : 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0 : .22 }} className="scene-inner">{scene(step)}</motion.div>
        </AnimatePresence></MotionConfig>
      </div>
      <div className="animation-caption" aria-live={playing ? 'off' : 'polite'}>
        <span>{String(step + 1).padStart(2, '0')}</span><div><strong>{frames[step][0]}</strong><p>{frames[step][1]}</p></div>
      </div>
    </div>
    <div className="animation-controls controls">
      <button aria-label="Previous step" onClick={() => select(step - 1)}><SkipBack size={16}/></button>
      <button className="play-scene" aria-label={playing ? 'Pause animation' : 'Play animation'} onClick={() => { setShowGif(false); setPlaying(!playing); }}>{playing ? <Pause size={16}/> : <Play size={16}/>} {playing ? 'Pause' : 'Play'}</button>
      <button aria-label="Next step" onClick={() => select(step + 1)}><SkipForward size={16}/></button>
      <button aria-label="Reset animation" onClick={() => select(0)}><RotateCcw size={16}/></button>
      <div className="scene-steps" aria-label="Walkthrough steps">{frames.map(([label], index) => <button key={label} aria-label={`Step ${index + 1}: ${label}`} aria-current={index === step ? 'step' : undefined} onClick={() => select(index)}/>)}</div>
      <span role="status">Step {step + 1} of {frames.length}</span>
    </div>
    {gif && <div className="gif-tools">
      <button aria-expanded={showGif} onClick={() => { setPlaying(false); setShowGif(!showGif); }}>{showGif ? <><X size={14}/> Hide GIF</> : 'View GIF'}</button>
      <a href={gif} download={`${topic}.gif`}><ArrowDownToLine size={14}/> Download GIF</a>
    </div>}
    {gif && showGif && <img className="scene-gif" src={gif} alt={`${title}. ${frames.map(([, explanation]) => explanation).join(' ')}`}/>}
  </figure>;
}
