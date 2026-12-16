import { useState } from "react";
import { documents, questions, rankDocuments, attention, attentionKeys, attentionValues, attentionTokens, tokenVocabulary } from "./course-data";

export function Corpus() {
  return <section className="practice" aria-label="Shared project dataset">
    <h2>Our three documents</h2>
    {documents.map(d=><p key={d.id}><b>{d.id.toUpperCase()}</b> — {d.text} <code>[{d.vector.join(", ")}]</code></p>)}
    <p><b>Q1:</b> {questions[0].text} <code>[3, 1]</code></p>
    <p>The two coordinates are invented teaching features, roughly account access and billing. They are not measured model embeddings. The IDs, text and vectors stay fixed throughout the book.</p>
  </section>;
}

export function TokenCheckpoint() {
  const [text, setText] = useState("Reset my password");
  let rest = text;
  const pieces: {text:string;id:number}[] = [];
  while(rest.length) {
    const match = [...tokenVocabulary].sort((a,b)=>b.length-a.length).find(p=>rest.startsWith(p));
    const piece = match ?? Array.from(rest)[0];
    pieces.push({text:piece,id:match ? tokenVocabulary.indexOf(match)+1 : 0});
    rest=rest.slice(piece.length);
  }
  return <section className="practice"><h2>Tokenize the password document's shortened phrase</h2>
    <label>Text <input value={text} maxLength={90} onChange={e=>setText(e.target.value)}/></label>
    <div className="practice-chips">{pieces.map((p,i)=><span key={i}>{p.text.replaceAll(" ","␣")}<small>ID {p.id}</small></span>)}</div>
    <p>IDs: [{pieces.map(p=>p.id).join(", ")}]. Unknown pieces map to ID 0. This toy tokenizer is lossy, unlike a full production tokenizer.</p>
    <button onClick={()=>setText("Reset my password")}>Reset example</button>
  </section>;
}

export function AttentionCheckpoint() {
  const [qx, X] = useState(1), [qy,Y] = useState(0);
  const {weights,output,logits}=attention([qx,qy]);
  return <section className="practice"><h2>Calculate attention for the account question</h2>
    <p>Three allowed earlier tokens and their learned projections are represented by invented key/value pairs.</p>
    <label className="practice-slider">Query x: {qx}<input type="range" min="-2" max="2" step=".5" value={qx} onChange={e=>X(+e.target.value)}/></label>
    <label className="practice-slider">Query y: {qy}<input type="range" min="-2" max="2" step=".5" value={qy} onChange={e=>Y(+e.target.value)}/></label>
    <svg viewBox="0 0 320 175" role="img" aria-label="Attention weights flowing from three earlier tokens to the current position">
    {attentionTokens.map((token,i)=><g key={token}><rect x={8+i*104} y="8" width="96" height="30" rx="5" fill="var(--line)"/><text x={56+i*104} y="27" fill="currentColor" textAnchor="middle" fontSize="12">{token}</text><path d={`M${56+i*104} 38 Q${56+i*104} 100 160 129`} stroke="var(--accent)" strokeWidth={1+weights[i]*10} fill="none"/><text x={56+i*104} y="55" textAnchor="middle" fontSize="10" fill="currentColor">{(weights[i]*100).toFixed(1)}%</text></g>)}
    <rect x="99" y="129" width="122" height="32" rx="5" fill="var(--line)"/><text x="160" y="149" fill="currentColor" textAnchor="middle" fontSize="12">Current position</text></svg>
    {attentionTokens.map((t,i)=><p key={t}><b>{t}</b> · key [{attentionKeys[i].join(", ")}] · value [{attentionValues[i].join(", ")}] · score {logits[i].toFixed(3)} · weight {weights[i].toFixed(3)}</p>)}
    <p aria-live="polite"><b>Weighted value output: [{output.map(v=>v.toFixed(3)).join(", ")}]</b></p>
    <button onClick={()=>{X(1);Y(0)}}>Reset example</button>
  </section>;
}

export function RetrievalCheckpoint({stage="rank"}:{stage?:"embed"|"rank"|"index"|"rag"|"evaluate"}) {
  const [selected,S]=useState(0),[x,X]=useState(3),[y,Y]=useState(1),[scale,M]=useState(1),[budget,B]=useState(2),[threshold,T]=useState(.8);
  const query=questions[selected], valid=x!==0||y!==0;
  const ranked=valid?rankDocuments([x,y]):[];
  const evidence=ranked.slice(0,budget);
  const accepted=ranked[0]&&ranked[0].score>=threshold?ranked[0]:null;
  function choose(i:number){S(i);X(questions[i].vector[0]);Y(questions[i].vector[1]);M(1)}
  return <section className="practice" aria-label={`Shared project: ${stage}`}>
    <h2>{stage==="embed"?"Plot the shared corpus":stage==="index"?"Retrieve from the shared index":stage==="rag"?"Assemble evidence for the same question":stage==="evaluate"?"Check the same four questions":"Rank the same three documents"}</h2>
    <p>Choose a question. Every score is computed from the same vectors, never hard-coded independently.</p>
    <div>{questions.map((q,i)=><button key={q.text} aria-pressed={selected===i} onClick={()=>choose(i)}>{q.text}</button>)}</div>
    <p>Query: <code>[{x}, {y}]</code> · expected source for selected question: {query.expected??"none"}</p>
    {(stage==="embed"||stage==="rank")&&<>
      <svg viewBox="0 0 320 230" role="img" aria-label="Equal-scale plot of the three document vectors and query">
      <path d="M20 180 H300 M70 20 V215" stroke="currentColor" opacity=".4" fill="none"/>
      {documents.map(d=><g key={d.id}><line x1="70" y1="180" x2={70+30*d.vector[0]} y2={180-30*d.vector[1]} stroke="currentColor" opacity=".65" strokeWidth="2"/><circle cx={70+30*d.vector[0]} cy={180-30*d.vector[1]} r="4" fill="currentColor"/><text x={76+30*d.vector[0]} y={171-30*d.vector[1]} fontSize="11" fill="currentColor">{d.id}</text></g>)}
      <path d={`M70 180 L${70+30*x} ${180-30*y}`} stroke="var(--accent)" strokeWidth="4" fill="none"/><circle cx={70+30*x} cy={180-30*y} r="5" fill="var(--accent)"/>
      <text x="190" y="210" fill="currentColor" fontSize="11">Account access →</text><text x="75" y="15" fill="currentColor" fontSize="11">Billing ↑</text>
      </svg>
      <label className="practice-slider">Query x: {x}<input type="range" min="-1" max="5" value={x} onChange={e=>X(+e.target.value)}/></label>
      <label className="practice-slider">Query y: {y}<input type="range" min="-1" max="5" value={y} onChange={e=>Y(+e.target.value)}/></label>
    </>}
    {stage==="rank"&&<label className="practice-slider">Scale invoice magnitude: {scale}<input type="range" min=".5" max="3" step=".5" value={scale} onChange={e=>M(+e.target.value)}/></label>}
    {valid?ranked.map(d=><p key={d.id}><b>{d.id}</b> · [{d.vector.join(", ")}] · cosine {d.score.toFixed(4)}{stage==="rank"&&<> · dot {((x*d.vector[0]+y*d.vector[1])*(d.id==="invoice"?scale:1)).toFixed(2)}</>}</p>):<p>Cosine is undefined for the zero vector.</p>}
    {(stage==="index"||stage==="rag")&&<><label className="practice-slider">Top k: {budget}<input type="range" min="1" max="3" value={budget} onChange={e=>B(+e.target.value)}/></label>
      <p><b>Retrieved IDs:</b> {evidence.map(d=>d.id).join(", ")}</p></>}
    {(stage==="rag"||stage==="evaluate")&&<>
      <label className="practice-slider">Toy relevance threshold: {threshold.toFixed(2)}<input type="range" min="0" max="1" step=".05" value={threshold} onChange={e=>T(+e.target.value)}/></label>
      {stage==="rag"&&<><blockquote>{evidence.map(d=><p key={d.id}>[{d.id}] {d.text}</p>)}</blockquote><p><b>Deterministic evidence preview:</b> {accepted?accepted.text+" ["+accepted.id+"]":"Insufficient evidence."}</p><p>This is a rule-based preview of evidence selection, not an LLM output.</p></>}
      {stage==="evaluate"&&questions.map(q=>{const first=rankDocuments(q.vector)[0];const actual=first.score>=threshold?first.id:null;return <p key={q.text}><b>{actual===q.expected?"Pass":"Fail"}</b> · {q.text} → {actual??"decline"} (expected {q.expected??"decline"})</p>})}
    </>}
    <p>All coordinates are toy data; a production threshold must be calibrated on real, held-out examples.</p>
  </section>;
}
