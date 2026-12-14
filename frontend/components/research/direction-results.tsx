"use client";

import { useState } from "react";
import styles from "./research-article.module.css";

// Table 7, pooled counts across the ten test folds. Rows are true directions.
const directions = ["Forward", "Backward", "Lateral"];
const conditional = [[200, 11, 36], [5, 150, 12], [18, 23, 139]];
const gated = [[200, 8, 31, 8], [4, 147, 10, 6], [18, 19, 134, 9]];

export function DirectionResults() {
  const [useGate, setUseGate] = useState(true);
  const matrix = useGate ? gated : conditional;
  const labels = useGate ? [...directions, "Rejected"] : directions;
  return (
    <figure className={styles.matrix}>
      <div className={styles.selector} role="group" aria-label="Fall gate">
        <button type="button" aria-pressed={!useGate} onClick={() => setUseGate(false)}>Direction alone</button>
        <button type="button" aria-pressed={useGate} onClick={() => setUseGate(true)}>With fall gate</button>
      </div>
      <table>
        <caption className="sr-only">Annotated falls by true direction (rows) and model output (columns)</caption>
        <thead>
          <tr><th scope="col">Actual</th>{labels.map(label => <th scope="col" key={label}>{label}</th>)}</tr>
        </thead>
        <tbody>
          {matrix.map((counts, row) => {
            const total = counts.reduce((sum, value) => sum + value, 0);
            return (
              <tr key={directions[row]}>
                <th scope="row">{directions[row]}</th>
                {counts.map((value, column) => (
                  <td key={labels[column]} style={{
                    backgroundColor: `rgb(80 48 152 / ${0.035 + 0.94 * value / total})`,
                    color: value / total > 0.56 ? "white" : "var(--text)",
                  }}>
                    {value}
                    <small>{(100 * value / total).toFixed(1)}%</small>
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
      <figcaption aria-live="polite">
        <span>Table 7</span> Each row shows the outcomes for one true direction across both datasets.
        {useGate
          ? " The gate rejected 23 of 594 labeled falls. Of the remaining 571, the model assigned the correct direction to 481."
          : " Given all 594 labeled falls, the direction head got 489 right. It most often confused a forward fall with a lateral one."}
      </figcaption>
    </figure>
  );
}
