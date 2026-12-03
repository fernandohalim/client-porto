import { PIGGY, RIDE } from "@/content/piggy";

type Point = [number, number];

// time runs across on wide screens and down on phones; the two lanes lie along it
const WIDE = { box: [1200, 500] as Point, phone: 205, cloud: 400, tall: false, top: 0 };
const TALL = { box: [375, 640] as Point, phone: 218, cloud: 318, tall: true, top: 40 };

const written = (t: number) =>
  `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;

// One morning on two lines. What is written down on the phone goes straight to the cloud,
// except in the tunnel: there it waits, and comes out as soon as the train does.
function Ride({ shape }: { shape: typeof WIDE }) {
  const { box, phone, cloud, tall, top } = shape;
  const long = tall ? box[1] : box[0];
  const along = (t: number) => ((t - RIDE.from) / (RIDE.to - RIDE.from)) * long;
  const at = (a: number, lane: number): Point => (tall ? [lane, a] : [a, lane]);
  const put = (a: number, lane: number) => at(a, lane).map((n) => n.toFixed(1)).join(" ");
  const [into, out] = [along(RIDE.in), along(RIDE.out)];

  let waiting = 0;
  const dots = RIDE.spent.map((s) => {
    const from = along(s.at);
    const under = s.at > RIDE.in && s.at < RIDE.out;
    const to = under ? out + (tall ? 22 : 30) * ++waiting : from;
    const reach = (cloud - phone) * (tall ? 0.2 : 0.75);
    const d = under
      ? tall
        ? `M${put(from, phone)}C${put(from + 10, cloud - 30)} ${put(out - 60, cloud)} ${put(to, cloud)}`
        : `M${put(from, phone)}C${put(from, phone + reach)} ${put(to - 110, phone + 60)} ${put(to, cloud)}`
      : `M${put(from, phone)}L${put(to, cloud)}`;
    return { ...s, from, to, under, d };
  });

  return (
    <svg
      viewBox={`0 0 ${box.join(" ")}`}
      className={tall ? "piggy-ride-tall" : "piggy-ride-wide"}
      aria-hidden
    >
      <path
        className="piggy-tunnel"
        d={
          tall
            ? `M0 ${into}H${box[0]}V${out}H0Z`
            : `M${into} ${box[1]}V150A120 120 0 0 1 ${into + 120} 30H${out - 120}A120 120 0 0 1 ${out} 150V${box[1]}Z`
        }
      />
      <path className="piggy-lane" d={`M${put(top, phone)}L${put(into, phone)}M${put(out, phone)}L${put(long, phone)}`} />
      <path className="piggy-lane" data-under d={`M${put(into, phone)}L${put(out, phone)}`} />
      <path className="piggy-lane" d={`M${put(top, cloud)}L${put(into, cloud)}M${put(out, cloud)}L${put(long, cloud)}`} />
      <path className="piggy-lane" data-lost d={`M${put(into, cloud)}L${put(out, cloud)}`} />

      {dots.map((s) => (
        <g key={s.name} data-under={s.under || undefined}>
          <path className="piggy-send" d={s.d} />
          <circle cx={at(s.from, phone)[0]} cy={at(s.from, phone)[1]} r={tall ? 7 : 10} />
          <circle cx={at(s.to, cloud)[0]} cy={at(s.to, cloud)[1]} r={tall ? 5 : 7} />
          <text
            x={tall ? phone - 20 : s.from}
            y={tall ? s.from - 3 : phone - 58}
            textAnchor={tall ? "end" : "middle"}
          >
            {s.name}
            <tspan className="piggy-ride-note" x={tall ? phone - 20 : s.from} dy={tall ? 17 : 26}>
              {s.note}
            </tspan>
          </text>
        </g>
      ))}

      {tall ? (
        <>
          <text className="piggy-ride-name" x={phone + 24} y={22} textAnchor="end">
            {PIGGY.tunnel.phone}
          </text>
          <text className="piggy-ride-name" x={cloud} y={22} textAnchor="middle">
            {PIGGY.tunnel.cloud}
          </text>
          <text className="piggy-ride-name" data-under x={20} y={into + 30}>
            {PIGGY.tunnel.inside}
          </text>
          <text x={phone - 20} y={out + 30} textAnchor="end">
            {written(RIDE.out)}
            <tspan className="piggy-ride-note" x={phone - 20} dy={17}>
              {PIGGY.tunnel.back}
            </tspan>
          </text>
        </>
      ) : (
        <>
          <text className="piggy-ride-name" x={36} y={phone + 38}>
            {PIGGY.tunnel.phone}
          </text>
          <text className="piggy-ride-name" x={36} y={cloud + 38}>
            {PIGGY.tunnel.cloud}
          </text>
          <text className="piggy-ride-name" data-under x={(into + out) / 2} y={84} textAnchor="middle">
            {PIGGY.tunnel.inside}
          </text>
          <text x={out + 24} y={cloud + 44}>
            {written(RIDE.out)}
            <tspan className="piggy-ride-note" dx={10}>
              {PIGGY.tunnel.back}
            </tspan>
          </text>
        </>
      )}
    </svg>
  );
}

export default function Tunnel() {
  return (
    <div className="piggy-ride">
      <Ride shape={WIDE} />
      <Ride shape={TALL} />
      <ul className="sr-only">
        {RIDE.spent.map((s) => (
          <li key={s.name}>
            {s.name}, {s.note}: on the phone at {written(s.at)}, in the cloud at{" "}
            {written(s.at > RIDE.in && s.at < RIDE.out ? RIDE.out : s.at)}
          </li>
        ))}
      </ul>
    </div>
  );
}
