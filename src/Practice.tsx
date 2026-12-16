import { useRef, useState, type ReactNode } from "react";

function Lab({
  title,
  prompt,
  children,
}: {
  title: string;
  prompt: string;
  children: ReactNode;
}) {
  return (
    <section className="practice">
      <h2>{title}</h2>
      <p>{prompt}</p>
      {children}
    </section>
  );
}
function Slider({
  label,
  value,
  set,
  min,
  max,
  step = 1,
}: {
  label: string;
  value: number;
  set: (n: number) => void;
  min: number;
  max: number;
  step?: number;
}) {
  return (
    <label className="practice-slider">
      {label} <b>{value}</b>
      <input
        type="range"
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(e) => set(+e.target.value)}
      />
    </label>
  );
}
function Bar({
  name,
  value,
  max = 1,
}: {
  name: string;
  value: number;
  max?: number;
}) {
  return (
    <div className="practice-bar">
      <span>{name}</span>
      <i>
        <b style={{ width: Math.min(100, (100 * value) / max) + "%" }} />
      </i>
      <strong>{Number(value.toFixed(2))}</strong>
    </div>
  );
}
const tickets = [
  [
    "“When does this order’s refund window close?”",
    "Verified lookup",
    "Use the order date and applicable policy to calculate the deadline.",
  ],
  [
    "“Which support queue handles this message?”",
    "Classifier",
    "Examples of labeled tickets teach a model to recognize intent across different wording.",
  ],
  [
    "“Explain the return policy in simpler words.”",
    "Grounded generation",
    "Give the generator the policy, then check that its explanation preserves the conditions.",
  ],
];
export function Routing() {
  const [i, select] = useState(0),
    [choice, pick] = useState("");
  const [question, answer, why] = tickets[i];
  return (
    <Lab
      title="Take the help desk"
      prompt="Choose the operation that should produce the requested output."
    >
      <blockquote>{question}</blockquote>
      {tickets.map(([, label]) => (
        <button key={label} onClick={() => pick(label)}>
          {label}
        </button>
      ))}
      {choice && (
        <p role="status">
          {choice === answer
            ? "Correct. "
            : choice === "Classifier"
              ? "A classifier can identify the request. The requested output needs another operation. "
              : choice === "Verified lookup"
                ? "A lookup supplies facts. Consider what the reader wants done with them. "
                : "Generating words alone cannot establish a deadline or assign a reliable queue. "}
          {choice === answer && why}
        </p>
      )}
      <button
        onClick={() => {
          select((i + 1) % 3);
          pick("");
        }}
      >
        Next ticket →
      </button>
    </Lab>
  );
}
export function Grid() {
  const [x, X] = useState(1),
    [y, Y] = useState(1),
    [shear, S] = useState(0);
  const plane = useRef<SVGSVGElement>(null);
  function drag(clientX: number, clientY: number) {
    const matrix = plane.current?.getScreenCTM();
    if (!matrix) return;
    const point = new DOMPoint(clientX, clientY).matrixTransform(
      matrix.inverse(),
    );
    const nextY = Math.max(-2, Math.min(2, Math.round(-point.y / 20)));
    Y(nextY);
    X(Math.max(-2, Math.min(2, Math.round(point.x / 20 - shear * nextY))));
  }
  return (
    <Lab
      title="Bend the coordinate grid"
      prompt="Predict which coordinate will change when you increase the shear. Drag the point or use the input sliders. Each vertical line tilts by the same amount."
    >
      <svg
        ref={plane}
        style={{ touchAction: "none", cursor: "crosshair" }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          drag(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId))
            drag(e.clientX, e.clientY);
        }}
        viewBox="-110 -84 220 168"
        aria-label="Grid under horizontal shear"
        role="img"
      >
        <g transform={`matrix(1 0 ${-shear} 1 0 0)`}>
          {[-60, -40, -20, 0, 20, 40, 60].map((n) => (
            <path
              key={n}
              d={`M${n} -70v140 M-75 ${n}h150`}
              stroke="currentColor"
              opacity=".22"
            />
          ))}
          <path
            d={`M0 0L${20 * x} ${-20 * y}`}
            stroke="var(--accent)"
            strokeWidth="3"
          />
          <circle cx={20 * x} cy={-20 * y} r="3" fill="currentColor" />
        </g>
      </svg>
      <Slider label="Input x" min={-2} max={2} value={x} set={X} />
      <Slider label="Input y" min={-2} max={2} value={y} set={Y} />
      <Slider
        label="Shear"
        min={-1}
        max={1}
        step={0.25}
        value={shear}
        set={S}
      />
      <p>
        Output = ({x} + {shear} × {y}, {y}) ={" "}
        <b>
          ({x + shear * y}, {y})
        </b>
        . Set y to zero to find a whole line of points that stays fixed.
      </p>
    </Lab>
  );
}
export function Split() {
  const [memorize, M] = useState(false),
    [leak, L] = useState(false);
  return (
    <Lab
      title="Can you trust this test score?"
      prompt="Four training tickets have labels billing, billing, billing, tech. Four fresh tickets have two of each label. Choose how the classifier predicts."
    >
      <button aria-pressed={memorize} onClick={() => M(!memorize)}>
        {memorize ? "Memorize IDs" : "Always predict billing"} · switch model
      </button>
      <button aria-pressed={leak} onClick={() => L(!leak)}>
        {leak ? "Training IDs reused" : "Fresh test IDs"} · switch test set
      </button>
      <Bar name="Training accuracy" value={memorize ? 1 : 0.75} />
      <Bar name="Test accuracy" value={leak ? (memorize ? 1 : 0.75) : 0.5} />
      <p>
        {leak
          ? "The test reuses the four original records. This score measures recognition of seen examples."
          : "Every test ID is new. Even the memorizer must fall back to billing and misses both technical tickets."}
      </p>
    </Lab>
  );
}
export function Train() {
  const [w, W] = useState(1),
    [rate, R] = useState(0.1),
    [hidden, H] = useState(false);
  const error = 2 * w - 6,
    gradient = 4 * error;
  return (
    <Lab
      title="Train one routing weight"
      prompt="The input is 2 and the target is 6. Predict whether the next update will move the weight toward 3."
    >
      <Slider
        label="Learning rate"
        min={0.05}
        max={0.5}
        step={0.05}
        value={rate}
        set={R}
      />
      <Bar name="Absolute error" value={Math.abs(error)} max={8} />
      <p>
        Prediction 2 × {w.toFixed(2)} = {(2 * w).toFixed(2)}. Loss ={" "}
        {(error ** 2).toFixed(2)}. Gradient = {gradient.toFixed(2)}.
      </p>
      <button
        disabled={Math.abs(w) > 1e6}
        onClick={() => W(w - rate * gradient)}
      >
        Apply one update
      </button>
      <button onClick={() => W(1)}>Reset weight</button>
      <p>
        Try 0.25, then 0.5. At the larger rate, watch the prediction jump across
        the target and the error grow.
      </p>
      <h3>Which corners can one score separate?</h3>
      <p>
        The four binary inputs represent two signals. Exactly one active signal
        allows automatic routing (1); both or neither require clarification (0). Compare the linear score x + y with the two-unit ReLU
        construction in this lesson.
      </p>
      <button aria-pressed={hidden} onClick={() => H(!hidden)}>
        {hidden ? "Two hidden units" : "Single linear score"} · switch network
      </button>
      <div className="corner-board">
        {[
          [0, 1],
          [1, 1],
          [0, 0],
          [1, 0],
        ].map(([x, y]) => {
          const predicted = hidden
            ? Math.max(0, x - y) + Math.max(0, y - x)
            : Number(x + y >= 1);
          return (
            <div
              key={x + "," + y}
              className={predicted === Math.abs(x - y) ? "matching" : ""}
            >
              ({x}, {y})<strong>{predicted}</strong>
              <small>Target {Math.abs(x - y)}</small>
            </div>
          );
        })}
      </div>
    </Lab>
  );
}
export function Tokens() {
  const [input, I] = useState("AI engineering");
  const vocab = [" engineering", "AI", " "];
  let rest = input;
  const pieces: { piece: string; id: number }[] = [];
  while (rest) {
    const piece = vocab.find((p) => rest.startsWith(p)) ?? Array.from(rest)[0];
    pieces.push({
      piece,
      id: vocab.includes(piece) ? vocab.indexOf(piece) : 3,
    });
    rest = rest.slice(piece.length);
  }
  return (
    <Lab
      title="Inspect a toy tokenizer"
      prompt="Delete the space before engineering. This greedy tokenizer takes the longest available piece and maps each unknown character to row 3."
    >
      <label>
        Input text
        <input
          maxLength={64}
          value={input}
          onChange={(e) => I(e.target.value)}
        />
      </label>
      <div className="practice-chips">
        {pieces.map(({ piece, id }, i) => (
          <span key={i}>
            {piece.replaceAll(" ", "␣")}
            <small>
              ID {id} · row {["(1,0)", "(0,1)", "(0,0)", "(−1,0)"][id]}
            </small>
          </span>
        ))}
      </div>
      <p>
        {pieces.length} tokens. The vocabulary contains “␣engineering”, “AI”,
        and a single space.
      </p>
    </Lab>
  );
}
export function Mask() {
  const [q, Q] = useState(1),
    [masked, M] = useState(true);
  const weights = [1, 3, 2].map((n, i) => (masked && i > q ? 0 : n)),
    total = weights.reduce((a, b) => a + b);
  return (
    <Lab
      title="Look through a causal mask"
      prompt="All three toy queries have the same raw scores. Change the query position to isolate the effect of masking."
    >
      <Slider
        label="Query position"
        min={1}
        max={3}
        value={q + 1}
        set={(n) => Q(n - 1)}
      />
      <button aria-pressed={masked} onClick={() => M(!masked)}>
        {masked ? "Causal mask on" : "Causal mask off"}
      </button>
      {weights.map((n, i) => (
        <Bar key={i} name={"Key " + (i + 1)} value={n / total} />
      ))}
      <p>
        With values [2, 6, 0], this query returns{" "}
        <b>{((2 * weights[0] + 6 * weights[1]) / total).toFixed(2)}</b>. Turning
        the mask off at position 1 allows future tokens to influence its
        prediction.
      </p>
    </Lab>
  );
}
export function Sample() {
  const [temp, T] = useState(1),
    [topP, P] = useState(1),
    [tokens, S] = useState<string[]>([]);
  const previous = tokens.at(-1) ?? "start",
    words = previous === "Use" ? ["the", "a", "your"] : previous === "the" ? ["reset", "billing", "refund"] : previous === "reset" ? ["link", "page", "email"] : ["Use", "Contact", "Delete"];
  const masses = [2, 1, 0].map((v) => Math.exp(v / temp)),
    sum = masses.reduce((a, b) => a + b);
  let cumulative = 0;
  const eligible = masses.map((mass) => {
    const keep = cumulative < topP;
    cumulative += mass / sum;
    return keep ? mass : 0;
  });
  const allowed = eligible.reduce((a, b) => a + b);
  function append(sample: boolean) {
    const n = sample ? Math.random() * allowed : 0;
    S([
      ...tokens,
      words[n < masses[0] ? 0 : n < masses[0] + masses[1] ? 1 : 2],
    ]);
  }
  return (
    <Lab
      title="Sample the reset answer"
      prompt="Compare greedy and sampled continuations. This toy model uses a hand-written table conditioned on the previous word."
    >
      <blockquote>{tokens.join(" ") || "Begin a sequence…"}</blockquote>
      <Slider
        label="Temperature"
        min={0.2}
        max={2}
        step={0.2}
        value={temp}
        set={T}
      />
      <Slider
        label="Top-p cutoff"
        min={0.1}
        max={1}
        step={0.1}
        value={topP}
        set={P}
      />
      {words.map((w, i) => (
        <Bar key={w} name={w} value={eligible[i] / allowed} />
      ))}
      <p>
        The bars show probabilities after retaining the smallest leading set
        whose total mass reaches the cutoff and renormalizing it.
      </p>
      <button onClick={() => append(false)}>Choose most likely</button>
      <button onClick={() => append(true)}>Sample a token</button>
      <button onClick={() => S([])}>Restart</button>
    </Lab>
  );
}
export function Cache() {
  const [prompt, P] = useState(4),
    [step, S] = useState(2);
  return (
    <Lab
      title="Scrub a decode trace"
      prompt="Count the positions whose keys and values must be projected at this step in a simple decoder."
    >
      <Slider label="Prompt tokens" min={1} max={8} value={prompt} set={P} />
      <Slider
        label="Decode step (0 = prefill)"
        min={0}
        max={6}
        value={step}
        set={S}
      />
      <div className="practice-chips" aria-label="Cache positions">
        {Array.from({ length: prompt + step }, (_, i) => (
          <span key={i}>
            {i + 1}
            <small>{i < prompt ? "prompt" : "decode"}</small>
          </span>
        ))}
      </div>
      <Bar name="Without caching" value={prompt + step} max={14} />
      <Bar name="With caching" value={step ? 1 : prompt} max={14} />
      <p>
        {prompt + step} positions now occupy the cache. The new query can still
        attend to earlier keys. These bars count projected positions, not
        elapsed milliseconds.
      </p>
    </Lab>
  );
}
const passages = [
  "Reset your password",
  "Refund your purchase",
  "Download an invoice",
];
export function Neighbors() {
  const [i, S] = useState(0);
  const cases = [
    ["Regain access", "Reset your password", [0.94, 0.13, 0.08]],
    ["Return my order", "Refund your purchase", [0.09, 0.91, 0.28]],
    ["Account issue", "Ambiguous", [0.67, 0.25, 0.64]],
  ] as const;
  const [query, intent, scores] = cases[i];
  return (
    <Lab
      title="Search without shared words"
      prompt="Compare exact word overlap with illustrative semantic scores. Try the ambiguous query last."
    >
      {cases.map(([q], j) => (
        <button key={q} aria-pressed={j === i} onClick={() => S(j)}>
          {q}
        </button>
      ))}
      <svg
        viewBox="0 0 330 145"
        aria-label="Illustrative projection with query near candidate passages"
        role="img"
      >
        <path
          d="M20 120H310M20 120V14"
          fill="none"
          stroke="currentColor"
          opacity=".3"
        />
        {[
          [65, 48],
          [250, 82],
          [127, 102],
        ].map(([x, y], j) => (
          <g key={x}>
            <circle cx={x} cy={y} r="5" fill="currentColor" />
            <text x={x - 20} y={y - 10} fill="currentColor" fontSize="10">
              {["Password", "Refund", "Invoice"][j]}
            </text>
          </g>
        ))}
        <circle
          cx={[70, 244, 93][i]}
          cy={[53, 76, 77][i]}
          r="8"
          fill="none"
          stroke="var(--accent)"
          strokeWidth="3"
        />
      </svg>
      <small>
        The ring is the query. The map illustrates neighborhoods; scores below
        are supplied independently.
      </small>
      {passages.map((p, j) => (
        <Bar key={p} name={p} value={scores[j]} />
      ))}
      <p>
        Exact word overlap for “{query}” is zero across these titles.{" "}
        {intent === "Ambiguous"
          ? "Two plausible neighbors score similarly. Ask whether the user needs account access or billing help."
          : "The intended passage is “" + intent + "”."}{" "}
        These scores are teaching fixtures.
      </p>
    </Lab>
  );
}
export function Rankings() {
  const [scale, S] = useState(1);
  return (
    <Lab
      title="Can length reverse a ranking?"
      prompt="Query (1, 0) perfectly aligns with A = (1, 0). B starts at (0.8, 0.6). Enlarge B without rotating it."
    >
      <Slider
        label="Length of B"
        min={0.5}
        max={3}
        step={0.25}
        value={scale}
        set={S}
      />
      <Bar name="Dot product A" value={1} max={2.4} />
      <Bar name="Dot product B" value={0.8 * scale} max={2.4} />
      <p>
        Dot-product winner:{" "}
        <b>{scale === 1.25 ? "tie" : scale > 1.25 ? "B" : "A"}</b>. Cosine keeps
        A first, 1.00 versus 0.80. Find the exact scale where the raw scores
        tie.
      </p>
    </Lab>
  );
}
export function SearchBudget() {
  const [budget, B] = useState(2);
  const walk = [
    ["A", 0.42],
    ["D", 0.75],
    ["B", 0.91],
    ["F", 0.97],
  ] as const;
  const ranked = walk
    .slice(0, budget)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2);
  return (
    <Lab
      title="Spend a search budget"
      prompt="Follow a fixed candidate traversal. An exhaustive scan of six documents finds F and B. How many visits recover both?"
    >
      <Slider
        label="Candidates visited"
        min={1}
        max={4}
        value={budget}
        set={B}
      />
      <svg
        viewBox="0 0 320 130"
        role="img"
        aria-label="Visited path through four graph candidates"
      >
        <path
          d="M25 96L112 64L185 89L280 30"
          fill="none"
          stroke="var(--line)"
          strokeWidth="3"
        />
        {[
          [25, 96],
          [112, 64],
          [185, 89],
          [280, 30],
        ].map(([x, y], i) => (
          <g key={x}>
            <circle
              cx={x}
              cy={y}
              r={budget === i + 1 ? 12 : 8}
              fill={i < budget ? "var(--accent)" : "var(--line)"}
            />
            <text x={x} y={y - 17} textAnchor="middle" fill="currentColor">
              {walk[i][0]}
            </text>
          </g>
        ))}
      </svg>
      <div className="practice-chips">
        {walk.map(([id, score], i) => (
          <span key={id} style={{ opacity: i < budget ? 1 : 0.4 }}>
            {id}
            <small>{i < budget ? score : "unvisited"}</small>
          </span>
        ))}
      </div>
      <p>
        Returned: {ranked.map(([id]) => id).join(", ")}. Recall@2 ={" "}
        {ranked.filter(([id]) => id === "B" || id === "F").length}/2. This fixed
        walk illustrates the budget trade-off; real index traversals depend on
        the query and graph.
      </p>
    </Lab>
  );
}
export function Evidence() {
  const [budget, B] = useState(1),
    [valid, V] = useState(true);
  return (
    <Lab
      title="Assemble an evidence packet"
      prompt="A customer asks how long they have to return a sale item. The retriever returns the general rule first and the sale exception second."
    >
      <Slider label="Passage slots" min={1} max={2} value={budget} set={B} />
      <button aria-pressed={valid} onClick={() => V(!valid)}>
        {valid ? "Sale policy available" : "Sale policy removed"}
      </button>
      <blockquote>
        [A] Standard items may be returned within 30 days.
        {budget === 2 && valid && (
          <p>[B] Sale items may be returned within 7 days.</p>
        )}
      </blockquote>
      <p>
        <b>Evidence-grounded response</b> ·{" "}
        {valid && budget === 2
          ? "Sale items have a seven-day window [B]."
          : "The supplied passages do not establish the sale-item deadline."}
      </p>
    </Lab>
  );
}
export function Inspector() {
  const [id, S] = useState("a");
  const state =
    id === "a"
      ? "Executed · returned “locked”"
      : id === "b"
        ? "Denied · outside the permitted records"
        : id.trim() === ""
          ? "Invalid argument · supply an ID"
          : "Unavailable · no permitted matching record";
  return (
    <Lab
      title="Inspect an account status request"
      prompt="The host validates the ID, checks permissions, then looks it up. Record a is allowed, b is denied, and other nonempty IDs in this fixture are allowed but absent."
    >
      <label>
        Requested record
        <input value={id} maxLength={20} onChange={(e) => S(e.target.value)} />
      </label>
      <code>get_account_status({JSON.stringify(id)})</code>
      <p>{state}</p>
      <p>
        Detailed reasons appear in this teaching trace. The caller should
        receive the same unavailable response for denied and missing records.
      </p>
    </Lab>
  );
}
export function Cases() {
  const [i, S] = useState(0),
    [guess, G] = useState("");
  const rows = [
    [
      "Reset link?",
      "reset",
      "billing",
      "billing",
      "Open billing.",
      "Retrieval",
    ],
    [
      "Refund deadline?",
      "refund",
      "refund",
      "—",
      "I cannot find the deadline.",
      "Prompt assembly",
    ],
    [
      "Invoice location?",
      "invoice",
      "invoice",
      "invoice: billing page",
      "Visit settings.",
      "Generation",
    ],
  ];
  const [question, expected, found, prompt, answer, fault] = rows[i];
  return (
    <Lab
      title="Investigate a failed answer"
      prompt="Locate the earliest stage that lost or misused the evidence."
    >
      {rows.map(([q], j) => (
        <button
          key={q}
          onClick={() => {
            S(j);
            G("");
          }}
        >
          {q}
        </button>
      ))}
      <blockquote>
        {question}
        <p>
          Expected source: {expected} · Retrieved: {found}
        </p>
        <p>Prompt evidence: {prompt}</p>
        <p>Answer: {answer}</p>
      </blockquote>
      {rows.map((r) => (
        <button key={r[5]} onClick={() => G(r[5])}>
          {r[5]}
        </button>
      ))}
      {guess && (
        <p role="status">
          {guess === fault
            ? "Correct."
            : "Trace the expected source from left to right."}{" "}
          {guess === fault &&
            "The first failing stage is " + fault.toLowerCase() + "."}
        </p>
      )}
    </Lab>
  );
}
export function Quant() {
  const [scale, S] = useState(0.25),
    [weight, W] = useState(2);
  const raw = Math.round(weight / scale),
    code = Math.min(7, Math.max(-7, raw)),
    restored = code * scale;
  return (
    <Lab
      title="Snap a weight to a code"
      prompt="Explore positive weights on a uniform grid. Compare a rounding error with a clipped value."
    >
      <Slider
        label="Original weight"
        min={0}
        max={3}
        step={0.05}
        value={weight}
        set={W}
      />
      <Slider
        label="Grid spacing"
        min={0.1}
        max={0.5}
        step={0.05}
        value={scale}
        set={S}
      />
      <svg
        viewBox="0 0 320 65"
        role="img"
        aria-label="Quantization grid with original and rebuilt weight"
      >
        {Array.from({ length: 8 }, (_, i) => (
          <path
            key={i}
            d={`M${12 + i * scale * 83} 22v22`}
            stroke="currentColor"
          />
        ))}
        <circle cx={12 + weight * 83} cy="15" r="5" fill="var(--accent)" />
        <circle cx={12 + restored * 83} cy="49" r="5" fill="currentColor" />
      </svg>
      <p>
        Upper dot: original weight. Lower dot: reconstructed weight. Rounded
        code {raw} → stored code {code} → rebuilt {restored.toFixed(2)}.
        Absolute error {Math.abs(weight - restored).toFixed(2)}.{" "}
        {raw > 7
          ? "The upper code limit clips the result."
          : "The value is within the grid’s code range after rounding."}
      </p>
    </Lab>
  );
}
export function Adapter() {
  const [rank, R] = useState(1),
    [gain, G] = useState(1);
  return (
    <Lab
      title="Size and scale an adapter"
      prompt="Use a 64 × 64 projection. Rank controls trainable capacity. Scale the example adapter output separately to see how it joins the frozen output."
    >
      <Slider label="Rank" min={1} max={32} value={rank} set={R} />
      <Bar name="Dense weights" value={4096} max={4096} />
      <Bar name="Adapter weights" value={128 * rank} max={4096} />
      <Slider
        label="Update multiplier"
        min={0}
        max={2}
        step={0.25}
        value={gain}
        set={G}
      />
      <p>
        For an illustrative adapter output [3, 2], the combined output is [2, 1]
        + {gain} × [3, 2] ={" "}
        <b>
          [{2 + 3 * gain}, {1 + 2 * gain}]
        </b>
        . Rank alone cannot predict the learned output or its quality.
      </p>
    </Lab>
  );
}
export function Bench() {
  const loadFlag = (key: string) => {
    try {
      return localStorage.getItem("book-capstone-" + key) === "true";
    } catch {
      return false;
    }
  };
  const [aliases, A] = useState(() => loadFlag("aliases")),
    [abstain, B] = useState(() => loadFlag("abstain"));
  function save(key: string, value: boolean) {
    try {
      localStorage.setItem("book-capstone-" + key, String(value));
    } catch {
      /* Storage is optional. */
    }
  }
  const results = [
    ["“Reset password”", "reset", "reset"],
    [
      "“Regain access”",
      "reset",
      aliases ? "reset" : abstain ? "decline" : "billing",
    ],
    ["“Weather tomorrow?”", "decline", abstain ? "decline" : "billing"],
  ];
  return (
    <Lab
      title="Run the assistant’s regression fixtures"
      prompt="The baseline recognizes literal requests and defaults to billing otherwise. Repair paraphrase handling and unsupported requests independently."
    >
      <button
        aria-pressed={aliases}
        onClick={() => {
          A(!aliases);
          save("aliases", !aliases);
        }}
      >
        Resolve access paraphrase
      </button>
      <button
        aria-pressed={abstain}
        onClick={() => {
          B(!abstain);
          save("abstain", !abstain);
        }}
      >
        Decline unrelated questions
      </button>
      {results.map(([q, expected, actual]) => (
        <p key={q}>
          <b>{expected === actual ? "Pass" : "Fail"}</b> · {q} → {actual}{" "}
          (expected {expected})
        </p>
      ))}
      <p>
        {results.filter(([, e, a]) => e === a).length}/3 checks pass. Your
        checkpoint is saved in this browser when storage is available. These
        deterministic fixtures verify specific behaviors. Add an unseen
        paraphrase before judging generalization.
      </p>
    </Lab>
  );
}
export function Benchmark() {
  const [a, A] = useState(3),
    [b, B] = useState(4),
    [countA, CA] = useState(60),
    [countB, CB] = useState(60);
  return (
    <Lab
      title="Compare two benchmark runs"
      prompt="Start with two 60-token runs. Enter their output counts and measured decode durations to compare throughput. Keep prompt processing separate."
    >
      <Slider
        label="Run A generated tokens"
        min={1}
        max={240}
        value={countA}
        set={CA}
      />
      <Slider
        label="Run B generated tokens"
        min={1}
        max={240}
        value={countB}
        set={CB}
      />
      <Slider
        label="Run A seconds"
        min={1}
        max={10}
        step={0.25}
        value={a}
        set={A}
      />
      <Slider
        label="Run B seconds"
        min={1}
        max={10}
        step={0.25}
        value={b}
        set={B}
      />
      <Bar
        name="A tokens/sec"
        value={countA / a}
        max={Math.max(countA / a, countB / b)}
      />
      <Bar
        name="B tokens/sec"
        value={countB / b}
        max={Math.max(countA / a, countB / b)}
      />
      <p>
        B delivers {(countB / b / (countA / a)).toFixed(2)}× the decode
        throughput of A. For your own data, compare the model tag, output count
        and context conditions before interpreting a difference.
      </p>
    </Lab>
  );
}
