import { useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowUpRight,
  ArrowRight,
  Snowflake as Brand,
  Radio,
  Thermometer,
  BellRing,
  History,
} from "lucide-react";
import "@fontsource-variable/manrope";
import "./landing.css";
import { initial, zones } from "./domain";

const params = new URLSearchParams(location.search);
const vi = params.has("lang")
  ? params.get("lang") === "vi"
  : document.referrer.split("?")[0].endsWith("/vi.html") ||
    navigator.language.startsWith("vi");
const t = (en: string, vn: string) => (vi ? vn : en);
document.documentElement.lang = t("en", "vi");
const source = "https://github.com/Anhvu1107/frostline-monitor";
const guide = source + "#run-locally";
const publicPage = import.meta.env.MODE === "overview";
const enter = publicPage ? guide : "./app.html";
const flip = () => {
  const url = new URL(location.href);
  url.searchParams.set("lang", vi ? "en" : "vi");
  location.assign(url);
};
const product = "Frostline";
const openText = t("Open monitor", "Theo dõi kho");
function Action() {
  return (
    <a className="action" data-open href={enter}>
      {publicPage ? t("Run locally", "Hướng dẫn chạy") : openText}
      <ArrowRight size={19} />
    </a>
  );
}
const mark = (
  <a href="#start" className="wordmark">
    <Brand size={28} strokeWidth={2.25} />
    {product}
  </a>
);
function Header() {
  return (
    <header id="start">
      <nav className="wrap" aria-label={t("Main", "Điều hướng")}>
        {mark}
        <div className="links">
          <a href="#features">{t("Alert rules", "Quy tắc cảnh báo")}</a>
          <button
            className="lang"
            onClick={flip}
            aria-label={t("Tiếng Việt", "English")}
          >
            {t("VI", "EN")}
          </button>
          <a className="sign" href={publicPage ? source : enter}>
            {publicPage ? t("Source", "Mã nguồn") : t("Sign in", "Đăng nhập")}
            <ArrowUpRight size={16} />
          </a>
        </div>
      </nav>
    </header>
  );
}
function Foot() {
  return (
    <footer className="wrap">
      {mark}
      <span>
        {t("Interactive preview · Sample data", "Xem thử · Dữ liệu mẫu")}
      </span>
      <a href={source}>
        GitHub <ArrowUpRight size={15} />
      </a>
    </footer>
  );
}
function Landing() {
  const [room, select] = useState(0);
  const values = initial.sensors[room].values,
    last = values.at(-1)!;
  const points = values.map((v, i) => i * 20 + "," + (210 - v * 24)).join(" ");
  return (
    <>
      <Header />
      <main>
        <section className="wrap top">
          <div className="kicker">
            <Radio size={16} /> {t("Cold room simulator", "Mô phỏng kho lạnh")}
          </div>
          <h1>
            {t("Catch a temperature rise", "Phát hiện sớm")}{" "}
            <span>{t("before it spreads.", "khi kho lạnh tăng nhiệt.")}</span>
          </h1>
          <p>
            {t(
              "Compare three rooms, follow a warning and see exactly when conditions recover.",
              "Theo dõi ba khu vực, kiểm tra cảnh báo và xác định thời điểm nhiệt độ ổn định trở lại.",
            )}
          </p>
          <Action />
        </section>
        <section className="wrap chart">
          <div className="read">
            <div>
              <small>{t("SAMPLE READING", "SỐ ĐO MẪU")} / 48</small>
              <strong data-result aria-live="polite">
                {last.toFixed(1)}
                <sup>°C</sup>
              </strong>
              <b className={room === 0 ? "alert" : ""}>
                {room === 0
                  ? t("High temperature", "Nhiệt độ cao")
                  : t("Within range", "Trong ngưỡng")}
              </b>
            </div>
            <div className="zones">
              {zones.map((name, i) => (
                <button
                  key={name}
                  data-try={i === 1 ? "" : undefined}
                  aria-pressed={room === i}
                  onClick={() => select(i)}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>
          <figure>
            <svg
              viewBox="-8 0 958 220"
              preserveAspectRatio="none"
              role="img"
              aria-label={t(
                "Temperature over 48 samples",
                "Nhiệt độ qua 48 lần đo",
              )}
            >
              <defs>
                <linearGradient id="ice" x2="0" y2="1">
                  <stop stopColor="#33e5d6" stopOpacity=".42" />
                  <stop offset="1" stopColor="#33e5d6" stopOpacity="0" />
                </linearGradient>
              </defs>
              {[0, 1, 2, 3, 4].map((i) => (
                <path
                  key={i}
                  d={"M0 " + (18 + 48 * i) + "h940"}
                  stroke="#315364"
                />
              ))}
              <polygon
                points={"0,210 " + points + " 940,210"}
                fill="url(#ice)"
              />
              <path stroke="#ff965e" strokeDasharray="8 5" d="M0 66h940" />
              <polyline
                points={points}
                stroke="#56e6dc"
                strokeWidth={3}
                fill="none"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
              <circle cx="940" cy={210 - last * 24} r="7" fill="#fff" />
            </svg>
            <figcaption>
              <span>01</span>
              <span>12</span>
              <span>24</span>
              <span>36</span>
              <span>48</span>
            </figcaption>
          </figure>
        </section>
        <section id="features">
          <div className="wrap">
            <article>
              <Thermometer />
              <h2>{t("Track each room", "Theo dõi từng kho")}</h2>
              <p>
                {t(
                  "Add readings one at a time or import a sequence. Check the last 48 values.",
                  "Nhập từng lần đo hoặc cả chuỗi. Xem lại 48 giá trị gần nhất.",
                )}
              </p>
            </article>
            <article>
              <BellRing />
              <h2>{t("Above 6°C", "Trên 6°C")}</h2>
              <p>
                {t(
                  "Two consecutive high readings open an incident. Acknowledge it while the room cools.",
                  "Hai lần đo cao liên tiếp sẽ mở cảnh báo. Bạn có thể xác nhận cảnh báo và tiếp tục theo dõi.",
                )}
              </p>
            </article>
            <article>
              <History />
              <h2>{t("Back to 5°C", "Về mức 5°C")}</h2>
              <p>
                {t(
                  "Two readings at or below 5°C close the incident. Export the log for review.",
                  "Hai lần đo liên tiếp từ 5°C trở xuống sẽ đóng cảnh báo. Xuất nhật ký để đối chiếu.",
                )}
              </p>
            </article>
          </div>
        </section>
      </main>
      <Foot />
    </>
  );
}

createRoot(document.getElementById("root")!).render(<Landing />);
