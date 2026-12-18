import type { Props } from "./main";

import { useState } from "react";
import { Snowflake, Activity, Radio, TriangleAlert, Check } from "lucide-react";
import { report, zones } from "./domain";
export default function App({ state, send }: Props) {
  const [zone, set] = useState(0);
  const [value, edit] = useState("4.2");
  const readings = report(state);
  const { values, tick } = state.sensors[zone];
  const low = Math.min(0, Math.floor(Math.min(...values))),
    high = Math.max(10, Math.ceil(Math.max(...values)));
  const y = (v: number) => 220 - (200 * (v - low)) / (high - low);
  const path = values
    .map((v, i) => (i ? "L" : "M") + (40 + i * 14) + "," + y(v))
    .join(" ");
  return (
    <main className="stack">
      <header className="spread">
        <div className="brand">
          <Snowflake />
          Frostline
        </div>
        <span className="pill">
          <Radio size={16} /> Simulator · 5 min intervals
        </span>
      </header>
      <div className="intro">
        <small className="kicker">
          Warehouse 02 &nbsp; / &nbsp; Refrigeration
        </small>
        <h1>Cold room overview</h1>
      </div>
      <div className="zones">
        {readings.map((r, i) => (
          <button key={i} aria-pressed={zone === i} onClick={() => set(i)}>
            <span className="spread">
              {r.zone}
              <small className={"pill " + (r.open ? "hot" : "")}>
                {r.open ? "Alert" : "Stable"}
              </small>
            </span>
            <strong>{r.current.toFixed(1)}°C</strong>
            <small>
              Average {r.mean.toFixed(1)}° &nbsp; / &nbsp; Peak{" "}
              {r.peak.toFixed(1)}°
            </small>
          </button>
        ))}
      </div>
      <div className="layout">
        <section className="panel stack">
          <div className="spread">
            <h2 className="row">
              <Activity size={20} />
              {zones[zone]}
            </h2>
            <small>Latest 48 samples</small>
          </div>
          <svg
            viewBox="0 0 720 255"
            role="img"
            aria-label={
              "Temperature history, peak " +
              readings[zone].peak +
              " degrees Celsius"
            }
          >
            <defs>
              <linearGradient id="fill" x2="0" y2="1">
                <stop stopColor="#26bbaf" stopOpacity=".38" />
                <stop offset="1" stopColor="#26bbaf" stopOpacity="0" />
              </linearGradient>
            </defs>
            {[0, 0.25, 0.5, 0.75, 1].map((f) => (
              <g key={f}>
                <path d={"M40 " + (220 - 200 * f) + " h660"} stroke="#e1e8e8" />
                <text x="0" y={225 - 200 * f}>
                  {(low + f * (high - low)).toFixed(1)}°
                </text>
              </g>
            ))}
            <path
              d={"M40 " + y(6) + " h660"}
              stroke="#d26031"
              strokeDasharray="6 4"
            />
            <text x="45" y={y(6) - 6}>
              6°C limit
            </text>
            <path d={path + " V220 H40Z"} fill="url(#fill)" />
            <path
              d={path}
              fill="none"
              stroke="#008a80"
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
            {values.map((v, i) => (
              <circle
                key={i}
                cx={40 + i * 14}
                cy={y(v)}
                r={v > 6 ? 5 : 2}
                fill={v > 6 ? "#de562d" : "#008a80"}
              >
                <title>
                  #{tick - 47 + i} · {v}°C
                </title>
              </circle>
            ))}
            {[0, 12, 24, 36, 47].map((i) => (
              <text x={40 + i * 14} textAnchor="middle" y="246" key={i}>
                #{tick - 47 + i}
              </text>
            ))}
          </svg>
          <form
            className="row"
            onSubmit={(e) => {
              e.preventDefault();
              void send({ type: "sample", zone, value: +value });
            }}
          >
            <label htmlFor="temp">Next reading (°C)</label>
            <input
              id="temp"
              type="number"
              step=".1"
              min="-50"
              max="50"
              value={value}
              onChange={(e) => edit(e.target.value)}
              required
            />
            <button className="primary">Add sample</button>
          </form>
        </section>
        <section className="panel stack">
          <h2>Incident log</h2>
          <small>
            Alerts open after two readings above 6°C and close after two at or
            below 5°C.
          </small>
          <div className="stack events">
            {state.incidents.map((i) => (
              <article key={i.id} className="stack">
                <div className="spread">
                  <b>{zones[i.zone]}</b>
                  {i.end ? (
                    <span className="pill">
                      <Check size={14} />
                      Recovered
                    </span>
                  ) : (
                    <span className="hot pill">
                      <TriangleAlert size={14} />
                      High
                    </span>
                  )}
                </div>
                <small>
                  Sample #{i.start} → {i.end ? "#" + i.end : "Ongoing"}
                </small>
                {i.ack ? (
                  <b>Acknowledged</b>
                ) : (
                  <button onClick={() => send({ type: "ack", id: i.id })}>
                    Acknowledge
                  </button>
                )}
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
