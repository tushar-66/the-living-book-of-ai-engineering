// One fictional corpus used across the book. Coordinates are teaching fixtures, not actual embeddings.
export const documents = [
  { id: "reset", text: "Use the reset link to change your password.", vector: [4, 1] as [number, number] },
  { id: "invoice", text: "Download invoices from the billing page.", vector: [1, 4] as [number, number] },
  { id: "refund", text: "Request a refund within thirty days of purchase.", vector: [0, 4] as [number, number] },
] as const;
export const questions = [
  { text: "How can I regain access to my account?", vector: [3, 1] as [number, number], expected: "reset" },
  { text: "Where can I download invoices?", vector: [1, 3] as [number, number], expected: "invoice" },
  { text: "How long can I request a refund?", vector: [0, 3] as [number, number], expected: "refund" },
  { text: "What is tomorrow's weather?", vector: [-1, -1] as [number, number], expected: null },
] as const;
export const cosineScore = (a: readonly number[], b: readonly number[]) => {
  if (a.length !== b.length || !Math.hypot(...a) || !Math.hypot(...b)) throw new Error("Incompatible or zero vector");
  return a.reduce((sum, x, i) => sum + x * b[i], 0)/(Math.hypot(...a)*Math.hypot(...b));
};
export const rankDocuments = (q: readonly number[]) => documents.map(d=>({...d,score:cosineScore(q,d.vector)})).sort((a,b)=>b.score-a.score);
export const tokenVocabulary = ["Reset", " my", " password", " ", "Async"] as const;
export const attentionKeys = [[2,0],[1,0],[0,1]] as const;
export const attentionValues = [[1,0],[0,1],[1,1]] as const;
export const attentionTokens = ["account","reset","access"] as const;
export function attention(q: readonly number[]) {
  const logits=attentionKeys.map(k=>(q[0]*k[0]+q[1]*k[1])/Math.sqrt(2));
  const e=logits.map(s=>Math.exp(s-Math.max(...logits)));
  const weights=e.map(s=>s/e.reduce((a,b)=>a+b,0));
  const output=[0,1].map(i=>attentionValues.reduce((s,v,j)=>s+v[i]*weights[j],0));
  return {logits,weights,output};
}
