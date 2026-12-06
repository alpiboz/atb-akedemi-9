import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Volume2 } from 'lucide-react';
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { LabType } from '../types/curriculum';

interface InteractiveLabProps {
  labType: LabType;
}

export function InteractiveLab({ labType }: InteractiveLabProps) {
  switch (labType) {
    case 'math-function':
      return <MathFunctionLab />;
    case 'math-triangle':
      return <MathTriangleLab />;
    case 'physics-motion':
      return <PhysicsMotionLab />;
    case 'physics-fluid':
      return <PhysicsFluidLab />;
    case 'chemistry-atom':
    case 'chemistry-periodic':
      return <ChemistryPeriodicAtomLab initialTab={labType === 'chemistry-periodic' ? 'periodic' : 'atom'} />;
    case 'biology-cell':
      return <BiologyCellLab />;
    case 'geography-climate':
      return <GeographyClimateLab />;
    case 'history-timeline':
      return <HistoryTimelineLab />;
    case 'english-studio':
      return <EnglishStudioLab />;
    case 'literature-poem':
      return <LiteraturePoemLab />;
    case 'religion-concepts':
      return <ReligionConceptsLab />;
    default:
      return null;
  }
}

/* ================= 1. MATEMATİK FONKSİYON LABORATUVARI ================= */
function MathFunctionLab() {
  const [mode, setMode] = useState<'linear' | 'abs'>('linear');
  const [m, setM] = useState(2);
  const [n, setN] = useState(-2);
  const [a, setA] = useState(1);
  const [h, setH] = useState(1);
  const [k, setK] = useState(-2);

  const size = 320;
  const range = 8;
  const toSvgX = (x: number) => ((x + range) / (2 * range)) * size;
  const toSvgY = (y: number) => ((range - y) / (2 * range)) * size;

  const polylinePoints = useMemo(() => {
    const pts: string[] = [];
    for (let x = -range; x <= range; x += 0.25) {
      const y = mode === 'linear' ? m * x + n : a * Math.abs(x - h) + k;
      if (y >= -range - 4 && y <= range + 4) {
        pts.push(`${toSvgX(x).toFixed(1)},${toSvgY(y).toFixed(1)}`);
      }
    }
    return pts.join(' ');
  }, [mode, m, n, a, h, k]);

  const linearZero = m !== 0 ? (-n / m).toFixed(2) : 'Yok';
  const signText = n >= 0 ? `+ ${n}` : `− ${Math.abs(n)}`;
  const hText = h >= 0 ? `− ${h}` : `+ ${Math.abs(h)}`;
  const kText = k >= 0 ? `+ ${k}` : `− ${Math.abs(k)}`;

  return (
    <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h4 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Etkileşimli Fonksiyon Grafik Laboratuvarı
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Katsayıları kaydırarak eğim, eksen kesim noktası ve tepe noktasını canlı gözlemle.
          </p>
        </div>
        <div className="inline-flex p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => setMode('linear')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              mode === 'linear'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Doğrusal f(x)
          </button>
          <button
            type="button"
            onClick={() => setMode('abs')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              mode === 'abs'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Mutlak Değer |x|
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7 flex justify-center bg-[#F6F8FB] dark:bg-slate-950 rounded-lg border border-slate-200 dark:border-slate-800 p-4">
          <svg
            viewBox={`0 0 ${size} ${size}`}
            className="w-full max-w-[340px] h-auto"
            role="img"
            aria-label="Fonksiyon koordinat düzlemi grafiği"
          >
            {Array.from({ length: 17 }, (_, i) => i - range).map((v) => (
              <g key={v}>
                <line
                  x1={toSvgX(v)}
                  y1={0}
                  x2={toSvgX(v)}
                  y2={size}
                  stroke={v === 0 ? '#334155' : '#CBD5E1'}
                  strokeWidth={v === 0 ? 1.6 : 0.6}
                  strokeOpacity={v === 0 ? 1 : 0.6}
                />
                <line
                  x1={0}
                  y1={toSvgY(v)}
                  x2={size}
                  y2={toSvgY(v)}
                  stroke={v === 0 ? '#334155' : '#CBD5E1'}
                  strokeWidth={v === 0 ? 1.6 : 0.6}
                  strokeOpacity={v === 0 ? 1 : 0.6}
                />
              </g>
            ))}
            <polyline fill="none" stroke="#0B4F8A" strokeWidth={3} points={polylinePoints} strokeLinecap="round" />
            {mode === 'linear' && (
              <>
                <circle cx={toSvgX(0)} cy={toSvgY(n)} r={5} fill="#059669" />
                {m !== 0 && Math.abs(-n / m) <= range && (
                  <circle cx={toSvgX(-n / m)} cy={toSvgY(0)} r={5} fill="#DC2626" />
                )}
              </>
            )}
            {mode === 'abs' && <circle cx={toSvgX(h)} cy={toSvgY(k)} r={5.5} fill="#DC2626" />}
            <text x={size - 16} y={toSvgY(0) - 6} fontSize={11} fill="#475569" fontFamily="IBM Plex Mono">
              x
            </text>
            <text x={toSvgX(0) + 6} y={14} fontSize={11} fill="#475569" fontFamily="IBM Plex Mono">
              y
            </text>
          </svg>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="font-mono text-base font-semibold text-[#0B4F8A] dark:text-sky-300 pb-3 border-b border-slate-200 dark:border-slate-800 tabular-nums">
            {mode === 'linear' ? `f(x) = ${m}x ${signText}` : `g(x) = ${a}|x ${hText}| ${kText}`}
          </div>

          {mode === 'linear' ? (
            <div className="space-y-3">
              <SliderControl label="Eğim (m)" value={m} min={-4} max={4} step={0.5} onChange={setM} />
              <SliderControl label="y-kesim noktası (n)" value={n} min={-6} max={6} step={1} onChange={setN} />
              <dl className="grid grid-cols-2 gap-3 pt-2 text-xs tabular-nums">
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">Monotonluk</dt>
                  <dd className="font-semibold text-slate-900 dark:text-white">
                    {m > 0 ? 'Artan' : m < 0 ? 'Azalan' : 'Sabit'}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">Fonksiyonun Sıfırı</dt>
                  <dd className="font-mono font-semibold text-red-700 dark:text-red-400">x = {linearZero}</dd>
                </div>
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">y-Ekseni Kesimi</dt>
                  <dd className="font-mono font-semibold text-emerald-700 dark:text-emerald-400">(0, {n})</dd>
                </div>
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">f(2) Değeri</dt>
                  <dd className="font-mono font-semibold text-slate-900 dark:text-white">{(m * 2 + n).toFixed(1)}</dd>
                </div>
              </dl>
            </div>
          ) : (
            <div className="space-y-3">
              <SliderControl label="Açıklık (a)" value={a} min={-3} max={3} step={0.5} onChange={setA} />
              <SliderControl label="Yatay öteleme (h)" value={h} min={-5} max={5} step={1} onChange={setH} />
              <SliderControl label="Dikey öteleme (k)" value={k} min={-5} max={5} step={1} onChange={setK} />
              <dl className="grid grid-cols-2 gap-3 pt-2 text-xs tabular-nums">
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">Tepe Noktası</dt>
                  <dd className="font-mono font-semibold text-red-700 dark:text-red-400">T({h}, {k})</dd>
                </div>
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">Simetri Ekseni</dt>
                  <dd className="font-mono font-semibold text-slate-900 dark:text-white">x = {h}</dd>
                </div>
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">Ekstremum</dt>
                  <dd className="font-semibold text-slate-900 dark:text-white">
                    {a > 0 ? `En küçük: ${k}` : a < 0 ? `En büyük: ${k}` : `Sabit: ${k}`}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">Kollar</dt>
                  <dd className="font-semibold text-slate-900 dark:text-white">
                    {a > 0 ? 'Yukarı' : a < 0 ? 'Aşağı' : 'Yatay'}
                  </dd>
                </div>
              </dl>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ================= 2. MATEMATİK ÜÇGEN EŞİTSİZLİĞİ ================= */
function MathTriangleLab() {
  const [a, setA] = useState(6);
  const [b, setB] = useState(8);
  const [c, setC] = useState(10);

  const valid = a + b > c && a + c > b && b + c > a;
  let angA = 0;
  let angB = 0;
  let angC = 0;
  let pts = '';

  if (valid) {
    angA = (Math.acos((b * b + c * c - a * a) / (2 * b * c)) * 180) / Math.PI;
    angB = (Math.acos((a * a + c * c - b * b) / (2 * a * c)) * 180) / Math.PI;
    angC = 180 - angA - angB;

    const maxSide = Math.max(a, b, c);
    const scale = 190 / maxSide;
    const x1 = 50;
    const y1 = 185;
    const x2 = x1 + c * scale;
    const y2 = y1;
    const radA = (angA * Math.PI) / 180;
    const x3 = x1 + b * scale * Math.cos(radA);
    const y3 = y1 - b * scale * Math.sin(radA);
    pts = `${x1},${y1} ${x2},${y2} ${x3.toFixed(1)},${y3.toFixed(1)}`;
  }

  const maxAng = Math.max(angA, angB, angC);
  const triType = !valid
    ? 'Üçgen Oluşmaz'
    : Math.abs(maxAng - 90) < 0.2
      ? 'Dik Açılı Üçgen'
      : maxAng > 90
        ? 'Geniş Açılı Üçgen'
        : 'Dar Açılı Üçgen';

  return (
    <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6">
      <h4 className="font-display text-base font-semibold text-slate-900 dark:text-white mb-1">
        Üçgen Eşitsizliği ve Açı-Kenar Keşif Aracı
      </h4>
      <p className="text-xs text-slate-500 dark:text-slate-400 mb-5">
        Kenar uzunluklarını değiştir: |b − c| &lt; a &lt; b + c sağlanmazsa üçgen kapanmaz.
      </p>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7 bg-[#F6F8FB] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-4 flex flex-col items-center justify-center min-h-[230px]">
          {valid ? (
            <svg viewBox="0 0 300 215" className="w-full max-w-[340px] h-auto" role="img" aria-label="Ölçekli üçgen çizimi">
              <polygon points={pts} fill="#0B4F8A" fillOpacity={0.12} stroke="#0B4F8A" strokeWidth={2.5} />
            </svg>
          ) : (
            <div className="text-center space-y-2 py-8">
              <p className="font-mono text-sm font-semibold text-red-700 dark:text-red-400">
                ▲ GEÇERSİZ: Üçgen eşitsizliği sağlanmadı
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400 max-w-xs">
                Her kenar, diğer iki kenarın toplamından kesinlikle küçük olmalıdır. ({a}, {b}, {c} ile kenarlar birleşmez.)
              </p>
            </div>
          )}
          <div className="mt-2 text-xs font-medium text-slate-700 dark:text-slate-300 tabular-nums">
            Durum: <strong className={valid ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'}>{triType}</strong>
            {valid && ` · Çevre = ${a + b + c} cm`}
          </div>
        </div>
        <div className="lg:col-span-5 space-y-3">
          <SliderControl label="a kenarı" unit="cm" value={a} min={2} max={14} step={1} onChange={setA} />
          <SliderControl label="b kenarı" unit="cm" value={b} min={2} max={14} step={1} onChange={setB} />
          <SliderControl label="c kenarı" unit="cm" value={c} min={2} max={14} step={1} onChange={setC} />
          {valid && (
            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 grid grid-cols-3 gap-2 text-xs font-mono tabular-nums">
              <div>Â = {angA.toFixed(1)}°</div>
              <div>B̂ = {angB.toFixed(1)}°</div>
              <div>Ĉ = {angC.toFixed(1)}°</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ================= 3. FİZİK KUVVET & HAREKET SİMÜLATÖRÜ ================= */
function PhysicsMotionLab() {
  const [force, setForce] = useState(20);
  const [mass, setMass] = useState(4);
  const [friction, setFriction] = useState(0);
  const [running, setRunning] = useState(false);
  const [time, setTime] = useState(0);
  const rafRef = useRef<number | null>(null);
  const lastTsRef = useRef<number | null>(null);

  const netForce = Math.max(0, force - friction);
  const accel = netForce / mass;
  const maxTime = 6;

  useEffect(() => {
    if (!running) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      lastTsRef.current = null;
      return;
    }
    const tick = (ts: number) => {
      if (lastTsRef.current === null) lastTsRef.current = ts;
      const dt = (ts - lastTsRef.current) / 1000;
      lastTsRef.current = ts;
      setTime((prev) => {
        const next = prev + dt;
        if (next >= maxTime) {
          setRunning(false);
          return maxTime;
        }
        return next;
      });
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [running]);

  const velocity = accel * time;
  const displacement = 0.5 * accel * time * time;
  const maxDisp = Math.max(20, 0.5 * accel * maxTime * maxTime);
  const blockPct = Math.min(82, (displacement / maxDisp) * 82);

  return (
    <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h4 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Newton’ın 2. Yasası Hareket Laboratuvarı (F_net = m · a)
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Kuvvet, kütle ve sürtünmeyi ayarlayarak ivme, hız ve yer değiştirmeyi gerçek zamanlı ölç.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (time >= maxTime) setTime(0);
              setRunning((r) => !r);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#0B4F8A] text-white hover:bg-[#083B68] cursor-pointer whitespace-nowrap"
          >
            {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{running ? 'Duraklat' : 'Başlat'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setTime(0);
            }}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Sıfırla</span>
          </button>
        </div>
      </div>

      {/* Calibrated track */}
      <div className="bg-[#F6F8FB] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-5 mb-5">
        <div className="relative h-20 flex items-end border-b-2 border-slate-400 dark:border-slate-600">
          <div
            style={{ transform: `translateX(${blockPct * 3.1}%)` }}
            className="relative w-16 h-12 rounded-md bg-[#0B4F8A] text-white flex items-center justify-center font-mono text-xs font-semibold transition-transform duration-75 will-change-transform"
          >
            {mass} kg
            {force > 0 && (
              <span className="absolute -right-12 top-1/2 -translate-y-1/2 text-[10px] font-mono text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
                → {force}N
              </span>
            )}
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4 text-xs font-mono tabular-nums">
          <div>
            <span className="text-slate-500 block font-sans">Net Kuvvet</span>
            <strong className="text-slate-900 dark:text-white">{netForce.toFixed(1)} N</strong>
          </div>
          <div>
            <span className="text-slate-500 block font-sans">İvme (a)</span>
            <strong className="text-[#0B4F8A] dark:text-sky-300">{accel.toFixed(2)} m/s²</strong>
          </div>
          <div>
            <span className="text-slate-500 block font-sans">Anlık Hız (v)</span>
            <strong className="text-emerald-700 dark:text-emerald-400">{velocity.toFixed(1)} m/s</strong>
          </div>
          <div>
            <span className="text-slate-500 block font-sans">Yol (Δx · t={time.toFixed(1)}s)</span>
            <strong className="text-slate-900 dark:text-white">{displacement.toFixed(1)} m</strong>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <SliderControl label="Uygulanan Kuvvet (F)" unit="N" value={force} min={0} max={50} step={2} onChange={setForce} />
        <SliderControl label="Kütle (m)" unit="kg" value={mass} min={1} max={10} step={1} onChange={setMass} />
        <SliderControl label="Sürtünme (f_s)" unit="N" value={friction} min={0} max={25} step={1} onChange={setFriction} />
      </div>
    </div>
  );
}

/* ================= 4. FİZİK AKIŞKANLAR & BASINÇ ================= */
function PhysicsFluidLab() {
  const [depth, setDepth] = useState(4);
  const [fluidDensity, setFluidDensity] = useState(1000);
  const [objDensity, setObjDensity] = useState(750);

  const pressureKpa = (depth * fluidDensity * 10) / 1000;
  const stateLabel =
    objDensity < fluidDensity ? 'Yüzer (F_k = G)' : objDensity === fluidDensity ? 'Askıda Kalır (F_k = G)' : 'Batar (F_k < G)';
  const submergedRatio = Math.min(1, objDensity / fluidDensity);
  const topOffsetPct = objDensity < fluidDensity ? 22 + submergedRatio * 14 : objDensity === fluidDensity ? 48 : 72;

  return (
    <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6">
      <h4 className="font-display text-base font-semibold text-slate-900 dark:text-white mb-1">
        Akışkan Basıncı ve Arşimet Kaldırma Deneyi
      </h4>
      <p className="text-xs text-slate-500 dark:text-slate-400 mb-5">
        Sıvı ve cisim özkütlesini değiştirerek yüzme, askıda kalma ve batma durumlarını test et.
      </p>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-6 relative h-52 rounded-lg border-2 border-slate-400 dark:border-slate-600 overflow-hidden bg-slate-50 dark:bg-slate-950">
          <div className="absolute inset-x-0 bottom-0 h-[76%] bg-sky-500/25 dark:bg-sky-400/20 border-t-2 border-sky-600" />
          <div
            style={{ top: `${topOffsetPct}%` }}
            className="absolute left-1/2 -translate-x-1/2 w-20 h-12 rounded bg-slate-800 dark:bg-slate-200 text-white dark:text-slate-900 flex items-center justify-center font-mono text-xs font-semibold transition-all duration-200"
          >
            {objDensity}
          </div>
          <div className="absolute bottom-2 right-3 text-xs font-mono text-sky-900 dark:text-sky-200 tabular-nums">
            P = {pressureKpa.toFixed(1)} kPa
          </div>
        </div>
        <div className="lg:col-span-6 space-y-3">
          <SliderControl label="Derinlik (h)" unit="m" value={depth} min={1} max={12} step={1} onChange={setDepth} />
          <SliderControl label="Sıvı Özkütlesi (d_s)" unit="kg/m³" value={fluidDensity} min={600} max={1600} step={50} onChange={setFluidDensity} />
          <SliderControl label="Cisim Özkütlesi (d_c)" unit="kg/m³" value={objDensity} min={400} max={1600} step={50} onChange={setObjDensity} />
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 text-xs flex flex-wrap justify-between gap-2">
            <span>
              Denge Durumu: <strong className="text-[#0B4F8A] dark:text-sky-300">{stateLabel}</strong>
            </span>
            <span className="font-mono tabular-nums">Batan Oran: %{Math.round(submergedRatio * 100)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ================= 5. KİMYA ATOM & PERİYODİK TABLO ================= */
const ELEMENTS = [
  { z: 1, sym: 'H', name: 'Hidrojen', cat: 'Ametal', period: 1, group: '1A', config: '1s¹', shells: [1] },
  { z: 2, sym: 'He', name: 'Helyum', cat: 'Soygaz', period: 1, group: '8A', config: '1s²', shells: [2] },
  { z: 3, sym: 'Li', name: 'Lityum', cat: 'Metal', period: 2, group: '1A', config: '1s² 2s¹', shells: [2, 1] },
  { z: 4, sym: 'Be', name: 'Berilyum', cat: 'Metal', period: 2, group: '2A', config: '1s² 2s²', shells: [2, 2] },
  { z: 5, sym: 'B', name: 'Bor', cat: 'Yarı Metal', period: 2, group: '3A', config: '1s² 2s² 2p¹', shells: [2, 3] },
  { z: 6, sym: 'C', name: 'Karbon', cat: 'Ametal', period: 2, group: '4A', config: '1s² 2s² 2p²', shells: [2, 4] },
  { z: 7, sym: 'N', name: 'Azot', cat: 'Ametal', period: 2, group: '5A', config: '1s² 2s² 2p³', shells: [2, 5] },
  { z: 8, sym: 'O', name: 'Oksijen', cat: 'Ametal', period: 2, group: '6A', config: '1s² 2s² 2p⁴', shells: [2, 6] },
  { z: 9, sym: 'F', name: 'Flor', cat: 'Ametal', period: 2, group: '7A', config: '1s² 2s² 2p⁵', shells: [2, 7] },
  { z: 10, sym: 'Ne', name: 'Neon', cat: 'Soygaz', period: 2, group: '8A', config: '1s² 2s² 2p⁶', shells: [2, 8] },
  { z: 11, sym: 'Na', name: 'Sodyum', cat: 'Metal', period: 3, group: '1A', config: '[Ne] 3s¹', shells: [2, 8, 1] },
  { z: 12, sym: 'Mg', name: 'Magnezyum', cat: 'Metal', period: 3, group: '2A', config: '[Ne] 3s²', shells: [2, 8, 2] },
  { z: 13, sym: 'Al', name: 'Alüminyum', cat: 'Metal', period: 3, group: '3A', config: '[Ne] 3s² 3p¹', shells: [2, 8, 3] },
  { z: 14, sym: 'Si', name: 'Silisyum', cat: 'Yarı Metal', period: 3, group: '4A', config: '[Ne] 3s² 3p²', shells: [2, 8, 4] },
  { z: 15, sym: 'P', name: 'Fosfor', cat: 'Ametal', period: 3, group: '5A', config: '[Ne] 3s² 3p³', shells: [2, 8, 5] },
  { z: 16, sym: 'S', name: 'Kükürt', cat: 'Ametal', period: 3, group: '6A', config: '[Ne] 3s² 3p⁴', shells: [2, 8, 6] },
  { z: 17, sym: 'Cl', name: 'Klor', cat: 'Ametal', period: 3, group: '7A', config: '[Ne] 3s² 3p⁵', shells: [2, 8, 7] },
  { z: 18, sym: 'Ar', name: 'Argon', cat: 'Soygaz', period: 3, group: '8A', config: '[Ne] 3s² 3p⁶', shells: [2, 8, 8] },
  { z: 19, sym: 'K', name: 'Potasyum', cat: 'Metal', period: 4, group: '1A', config: '[Ar] 4s¹', shells: [2, 8, 8, 1] },
  { z: 20, sym: 'Ca', name: 'Kalsiyum', cat: 'Metal', period: 4, group: '2A', config: '[Ar] 4s²', shells: [2, 8, 8, 2] },
];

function ChemistryPeriodicAtomLab({ initialTab }: { initialTab: 'atom' | 'periodic' }) {
  const [selectedZ, setSelectedZ] = useState(initialTab === 'atom' ? 6 : 11);
  const [filter, setFilter] = useState<string>('Tümü');
  const el = ELEMENTS.find((e) => e.z === selectedZ) ?? ELEMENTS[5];

  return (
    <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h4 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Etkileşimli Periyodik Sistem ve Bohr / Orbital Modeli (İlk 20 Element)
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Bir elemente tıkla; katman elektronlarını, orbital dizilimini ve sınıfını incele.
          </p>
        </div>
        <div className="flex flex-wrap gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
          {['Tümü', 'Metal', 'Ametal', 'Yarı Metal', 'Soygaz'].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer whitespace-nowrap ${
                filter === cat ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7 grid grid-cols-5 sm:grid-cols-10 gap-1.5">
          {ELEMENTS.map((item) => {
            const match = filter === 'Tümü' || item.cat === filter;
            const active = item.z === el.z;
            return (
              <button
                key={item.z}
                type="button"
                onClick={() => setSelectedZ(item.z)}
                className={`p-2 rounded-lg border text-center transition-all cursor-pointer ${
                  active
                    ? 'bg-[#0D9488] text-white border-[#0D9488] font-semibold'
                    : match
                      ? 'bg-[#F6F8FB] dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-[#0D9488]'
                      : 'opacity-25 border-slate-200 dark:border-slate-800'
                }`}
              >
                <span className="block font-mono text-[10px] leading-none opacity-75">{item.z}</span>
                <span className="block font-display text-sm font-bold mt-0.5">{item.sym}</span>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-5 flex items-center gap-5 bg-[#F6F8FB] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-4">
          <svg viewBox="0 0 180 180" className="w-32 h-32 shrink-0" role="img" aria-label={`${el.name} Bohr atom modeli`}>
            <circle cx={90} cy={90} r={16} fill="#0D9488" />
            <text x={90} y={94} textAnchor="middle" fontSize={12} fontWeight={700} fill="#FFFFFF" fontFamily="IBM Plex Mono">
              {el.sym}
            </text>
            {el.shells.map((count, sIdx) => {
              const r = 30 + sIdx * 16;
              return (
                <g key={sIdx}>
                  <circle cx={90} cy={90} r={r} fill="none" stroke="#94A3B8" strokeWidth={1} strokeDasharray="3 2" />
                  {Array.from({ length: count }).map((_, eIdx) => {
                    const angle = (eIdx / count) * Math.PI * 2 - Math.PI / 2;
                    return (
                      <circle
                        key={eIdx}
                        cx={90 + r * Math.cos(angle)}
                        cy={90 + r * Math.sin(angle)}
                        r={3.5}
                        fill="#0B4F8A"
                      />
                    );
                  })}
                </g>
              );
            })}
          </svg>
          <div className="space-y-1 text-xs min-w-0">
            <div className="font-display text-lg font-bold text-slate-900 dark:text-white">
              {el.z} · {el.name} ({el.sym})
            </div>
            <div className="text-slate-600 dark:text-slate-300">
              {el.cat} · {el.period}. Periyot {el.group}
            </div>
            <div className="font-mono text-[#0D9488] dark:text-teal-300 font-semibold pt-1">
              {el.config}
            </div>
            <div className="font-mono text-slate-500 dark:text-slate-400">
              Katman: ({el.shells.join(', ')})
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ================= 6. BİYOLOJİ HÜCRE LABORATUVARI ================= */
const ORGANELLES = [
  { id: 'ribozom', name: 'Ribozom', membrane: 'Zarsız', animal: true, plant: true, prokaryote: true, role: 'Tüm canlı hücrelerde protein sentezi gerçekleştirir.' },
  { id: 'mitokondri', name: 'Mitokondri', membrane: 'Çift Zarlı', animal: true, plant: true, prokaryote: false, role: 'Oksijenli solunumla hücrenin temel ATP enerjisini üretir; kendi DNA’sı vardır.' },
  { id: 'kloroplast', name: 'Kloroplast', membrane: 'Çift Zarlı', animal: false, plant: true, prokaryote: false, role: 'Bitki ve alglerde ışık enerjisiyle fotosentez yapar (besin + O₂).' },
  { id: 'golgi', name: 'Golgi Aygıtı', membrane: 'Tek Zarlı', animal: true, plant: true, prokaryote: false, role: 'Salgı maddelerini paketler, düzenler ve hücre dışına taşınmaya hazırlar.' },
  { id: 'lizozom', name: 'Lizozom', membrane: 'Tek Zarlı', animal: true, plant: false, prokaryote: false, role: 'Hücre içi sindirim yapar; yaşlanmış organelleri parçalar (otofaji).' },
  { id: 'sentrozom', name: 'Sentrozom', membrane: 'Zarsız', animal: true, plant: false, prokaryote: false, role: 'Hücre bölünmesi sırasında iğ ipliklerini düzenler.' },
  { id: 'koful', name: 'Merkezi Koful', membrane: 'Tek Zarlı', animal: true, plant: true, prokaryote: false, role: 'Bitkilerde tek ve büyük olup turgor basıncını sağlar; su ve atık depolar.' },
];

function BiologyCellLab() {
  const [cellType, setCellType] = useState<'animal' | 'plant' | 'prokaryote'>('animal');
  const [activeId, setActiveId] = useState('mitokondri');
  const active = ORGANELLES.find((o) => o.id === activeId) ?? ORGANELLES[0];

  const isPresent = (o: (typeof ORGANELLES)[number]) =>
    cellType === 'animal' ? o.animal : cellType === 'plant' ? o.plant : o.prokaryote;

  return (
    <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h4 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Hücre Türleri ve Organel Karşılaştırma Laboratuvarı
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Hücre tipini seç ve hangi organellerin bulunduğunu tıklayarak incele.
          </p>
        </div>
        <div className="inline-flex p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
          {[
            { k: 'animal' as const, label: 'Hayvan' },
            { k: 'plant' as const, label: 'Bitki' },
            { k: 'prokaryote' as const, label: 'Prokaryot' },
          ].map((t) => (
            <button
              key={t.k}
              type="button"
              onClick={() => setCellType(t.k)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer whitespace-nowrap ${
                cellType === t.k ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900">
          <img
            src="/src/assets/images/lab_cell_botany_1796570641256.jpg"
            alt="Ökaryot hücre kesiti bilimsel illüstrasyonu"
            referrerPolicy="no-referrer"
            className="w-full h-56 object-cover"
          />
          <div className="px-3 py-2 text-xs text-slate-600 dark:text-slate-300 border-t border-slate-200 dark:border-slate-800">
            Seçili model: <strong>{cellType === 'animal' ? 'Ökaryot Hayvan Hücresi' : cellType === 'plant' ? 'Ökaryot Bitki Hücresi (Selüloz çeperli)' : 'Prokaryot Hücre (Çekirdek zarsız)'}</strong>
          </div>
        </div>
        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap gap-2">
            {ORGANELLES.map((o) => {
              const has = isPresent(o);
              return (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => setActiveId(o.id)}
                  className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                    activeId === o.id
                      ? 'bg-[#059669] text-white border-[#059669]'
                      : has
                        ? 'bg-[#F6F8FB] dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100'
                        : 'border-dashed border-slate-300 dark:border-slate-700 text-slate-400'
                  }`}
                >
                  {o.name} ({has ? 'Var' : 'Yok'})
                </button>
              );
            })}
          </div>

          <div className="p-4 rounded-lg bg-[#F6F8FB] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <strong className="text-sm text-slate-900 dark:text-white font-display">{active.name}</strong>
              <span aria-hidden="true">·</span>
              <span>{active.membrane}</span>
              <span aria-hidden="true">·</span>
              <span className={isPresent(active) ? 'text-emerald-700 dark:text-emerald-400 font-semibold' : 'text-red-700 dark:text-red-400 font-semibold'}>
                {isPresent(active) ? 'Bu hücrede bulunur' : 'Bu hücrede bulunmaz'}
              </span>
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{active.role}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ================= 7. COĞRAFYA İKLİM GRAFİĞİ & ÖLÇEK ================= */
const CLIMATE_DATA: Record<string, { city: string; maxSeason: string; flora: string; months: { m: string; rain: number; temp: number }[] }> = {
  karadeniz: {
    city: 'Rize (Karadeniz İklimi)',
    maxSeason: 'Sonbahar',
    flora: 'Geniş ve iğne yapraklı gür ormanlar',
    months: [
      { m: 'Oca', rain: 220, temp: 7 }, { m: 'Şub', rain: 175, temp: 7 }, { m: 'Mar', rain: 155, temp: 8 },
      { m: 'Nis', rain: 95, temp: 12 }, { m: 'May', rain: 95, temp: 16 }, { m: 'Haz', rain: 135, temp: 20 },
      { m: 'Tem', rain: 150, temp: 23 }, { m: 'Ağu', rain: 195, temp: 23 }, { m: 'Eyl', rain: 255, temp: 20 },
      { m: 'Eki', rain: 305, temp: 16 }, { m: 'Kas', rain: 260, temp: 12 }, { m: 'Ara', rain: 245, temp: 9 },
    ],
  },
  akdeniz: {
    city: 'Antalya (Akdeniz İklimi)',
    maxSeason: 'Kış',
    flora: 'Kızılçam ormanları ve maki',
    months: [
      { m: 'Oca', rain: 235, temp: 10 }, { m: 'Şub', rain: 160, temp: 11 }, { m: 'Mar', rain: 95, temp: 13 },
      { m: 'Nis', rain: 55, temp: 16 }, { m: 'May', rain: 30, temp: 21 }, { m: 'Haz', rain: 10, temp: 26 },
      { m: 'Tem', rain: 4, temp: 29 }, { m: 'Ağu', rain: 5, temp: 28 }, { m: 'Eyl', rain: 18, temp: 25 },
      { m: 'Eki', rain: 75, temp: 20 }, { m: 'Kas', rain: 140, temp: 15 }, { m: 'Ara', rain: 260, temp: 11 },
    ],
  },
  karasal: {
    city: 'Konya (Ilıman Karasal)',
    maxSeason: 'İlkbahar',
    flora: 'Bozkır (step)',
    months: [
      { m: 'Oca', rain: 38, temp: 0 }, { m: 'Şub', rain: 30, temp: 2 }, { m: 'Mar', rain: 32, temp: 6 },
      { m: 'Nis', rain: 42, temp: 11 }, { m: 'May', rain: 45, temp: 16 }, { m: 'Haz', rain: 25, temp: 20 },
      { m: 'Tem', rain: 8, temp: 24 }, { m: 'Ağu', rain: 6, temp: 23 }, { m: 'Eyl', rain: 12, temp: 19 },
      { m: 'Eki', rain: 28, temp: 13 }, { m: 'Kas', rain: 33, temp: 6 }, { m: 'Ara', rain: 42, temp: 2 },
    ],
  },
  sert: {
    city: 'Erzurum (Sert Karasal)',
    maxSeason: 'Yaz başı / İlkbahar sonu',
    flora: 'Alpin çayırlar',
    months: [
      { m: 'Oca', rain: 20, temp: -9 }, { m: 'Şub', rain: 24, temp: -8 }, { m: 'Mar', rain: 32, temp: -2 },
      { m: 'Nis', rain: 52, temp: 5 }, { m: 'May', rain: 72, temp: 11 }, { m: 'Haz', rain: 55, temp: 15 },
      { m: 'Tem', rain: 28, temp: 19 }, { m: 'Ağu', rain: 18, temp: 19 }, { m: 'Eyl', rain: 22, temp: 14 },
      { m: 'Eki', rain: 46, temp: 8 }, { m: 'Kas', rain: 34, temp: 1 }, { m: 'Ara', rain: 22, temp: -6 },
    ],
  },
};

function GeographyClimateLab() {
  const [region, setRegion] = useState<'karadeniz' | 'akdeniz' | 'karasal' | 'sert'>('karadeniz');
  const [scaleDenom, setScaleDenom] = useState(500000);
  const [mapCm, setMapCm] = useState(6);
  const info = CLIMATE_DATA[region];
  const realKm = (mapCm * scaleDenom) / 100000;

  return (
    <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h4 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Türkiye İklim Grafikleri (Klimatogram) ve Ölçek Hesaplayıcı
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {info.city} · En yağışlı: {info.maxSeason} · Bitki örtüsü: {info.flora}
          </p>
        </div>
        <div className="flex flex-wrap gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
          {([
            ['karadeniz', 'Karadeniz'],
            ['akdeniz', 'Akdeniz'],
            ['karasal', 'Karasal'],
            ['sert', 'Sert Karasal'],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setRegion(key)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer whitespace-nowrap ${
                region === key ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="h-60 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={info.months} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
            <XAxis dataKey="m" tick={{ fontSize: 11 }} />
            <YAxis yAxisId="left" tick={{ fontSize: 11 }} unit=" mm" />
            <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} unit="°C" />
            <Tooltip />
            <Bar yAxisId="left" dataKey="rain" name="Yağış (mm)" fill="#0284C7" radius={[3, 3, 0, 0]} />
            <Line yAxisId="right" type="monotone" dataKey="temp" name="Sıcaklık (°C)" stroke="#DC2626" strokeWidth={2.5} dot={{ r: 3 }} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      <div className="pt-4 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-4 items-end text-xs">
        <label className="block">
          <span className="text-slate-600 dark:text-slate-300 font-medium block mb-1">Harita Ölçeği</span>
          <select
            value={scaleDenom}
            onChange={(e) => setScaleDenom(Number(e.target.value))}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F6F8FB] dark:bg-slate-900 font-mono"
          >
            <option value={100000}>1 / 100.000 (1 cm = 1 km)</option>
            <option value={200000}>1 / 200.000 (1 cm = 2 km)</option>
            <option value={500000}>1 / 500.000 (1 cm = 5 km)</option>
            <option value={1000000}>1 / 1.000.000 (1 cm = 10 km)</option>
          </select>
        </label>
        <SliderControl label="Harita Uzunluğu" unit="cm" value={mapCm} min={1} max={20} step={1} onChange={setMapCm} />
        <div className="p-2.5 rounded-lg bg-[#F6F8FB] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 font-mono tabular-nums">
          <span className="text-slate-500 font-sans block">Gerçek Uzaklık</span>
          <strong className="text-base text-[#15803D] dark:text-emerald-400">{realKm} km</strong>
        </div>
      </div>
    </div>
  );
}

/* ================= 8. TARİH ZAMAN ÇİZELGESİ ================= */
const TIMELINE_EVENTS = [
  { year: 'MÖ 9600', era: 'Eski Çağ', title: 'Göbeklitepe (Şanlıurfa)', detail: 'Bilinen en eski anıtsal inanç merkezi; Neolitik geçişe dair tarih bilgisini dönüştürdü.' },
  { year: 'MÖ 3200', era: 'Eski Çağ', title: 'Yazının İcadı (Sümerler)', detail: 'Çivi yazısının bulunmasıyla Tarih Öncesi dönem sona erdi ve Tarihî Çağlar başladı.' },
  { year: 'MÖ 1280', era: 'Eski Çağ', title: 'Kadeş Antlaşması', detail: 'Hititler ile Mısır arasında imzalanan tarihin bilinen ilk yazılı barış antlaşması.' },
  { year: 'MÖ 7. yy', era: 'Eski Çağ', title: 'Madeni Paranın İcadı (Lidya)', detail: 'Takas ekonomisinin yerini standart değerli para alarak ticareti hızlandırdı.' },
  { year: 'MÖ 209', era: 'Türk Dünyası', title: 'Asya Hun — Mete Han Onlu Sistem', detail: 'Modern ordulara ilham veren onlu askerî teşkilatlanmanın kuruluşu.' },
  { year: 'MS 375', era: 'Orta Çağ', title: 'Kavimler Göçü', detail: 'İlk Çağ kapandı, Orta Çağ başladı; Avrupa’da feodalite ve bugünkü milletlerin temeli atıldı.' },
  { year: 'MS 552', era: 'Türk Dünyası', title: 'Kök Türk Devleti', detail: 'Tarihte "Türk" adını devlet adı olarak kullanan ilk siyasi teşekkül (Orhun Yazıtları).' },
  { year: 'MS 751', era: 'Orta Çağ', title: 'Talas Savaşı', detail: 'Kâğıt üretimi Çin dışına (Semerkant) yayıldı; Türk-İslam etkileşimi hızlandı.' },
  { year: 'MS 1453', era: 'Orta Çağ', title: 'İstanbul’un Fethi', detail: 'Orta Çağ sona erdi, Yeni Çağ başladı.' },
];

function HistoryTimelineLab() {
  const [selected, setSelected] = useState(0);
  const ev = TIMELINE_EVENTS[selected];

  return (
    <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6">
      <h4 className="font-display text-base font-semibold text-slate-900 dark:text-white mb-1">
        Etkileşimli Kronoloji ve Medeniyetler Zaman Çizelgesi
      </h4>
      <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
        Dönüm noktalarına tıklayarak neden–sonuç ilişkilerini incele.
      </p>
      <div className="flex gap-2 overflow-x-auto pb-3">
        {TIMELINE_EVENTS.map((item, idx) => (
          <button
            key={item.year}
            type="button"
            onClick={() => setSelected(idx)}
            className={`px-3 py-2 rounded-lg border text-left shrink-0 transition-colors cursor-pointer ${
              selected === idx
                ? 'bg-[#B45309] text-white border-[#B45309]'
                : 'bg-[#F6F8FB] dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-[#B45309]'
            }`}
          >
            <span className="block font-mono text-[11px] opacity-85">{item.year}</span>
            <span className="block text-xs font-semibold whitespace-nowrap">{item.title.split('(')[0].trim()}</span>
          </button>
        ))}
      </div>
      <div className="mt-3 p-4 rounded-lg bg-[#F6F8FB] dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
        <div className="text-xs text-slate-500 dark:text-slate-400 font-mono">
          {ev.year} · {ev.era}
        </div>
        <div className="font-display text-base font-semibold text-slate-900 dark:text-white mt-0.5">{ev.title}</div>
        <p className="text-sm text-slate-700 dark:text-slate-300 mt-1">{ev.detail}</p>
      </div>
    </div>
  );
}

/* ================= 9. İNGİLİZCE KELİME KARTLARI & TELAFFUZ ================= */
const FLASHCARDS = [
  { en: 'punctual', tr: 'dakik', theme: 'Theme 1–3', ex: 'A punctual student arrives in class on time.' },
  { en: 'generous', tr: 'cömert', theme: 'Theme 3', ex: 'My grandmother is very generous and supportive.' },
  { en: 'detached house', tr: 'müstakil ev', theme: 'Theme 5', ex: 'They live in a detached house with solar panels.' },
  { en: 'sustainable', tr: 'sürdürülebilir', theme: 'Theme 7', ex: 'We should choose sustainable energy sources.' },
  { en: 'endangered', tr: 'nesli tükenmekte olan', theme: 'Theme 7', ex: 'Caretta caretta turtles are endangered species.' },
  { en: 'local cuisine', tr: 'yerel mutfak', theme: 'Theme 6', ex: 'Visitors love trying local cuisine at the food festival.' },
];

function EnglishStudioLab() {
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [speechNotice, setSpeechNotice] = useState('');
  const card = FLASHCARDS[idx];

  const speak = (text: string) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-US';
      u.rate = 0.92;
      window.speechSynthesis.speak(u);
      setSpeechNotice('');
    } else {
      setSpeechNotice('Tarayıcınız sesli okuma (SpeechSynthesis) özelliğini desteklemiyor.');
    }
  };

  return (
    <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <h4 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Kelime Kartları ve Sesli Telaffuz Stüdyosu
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Kartı çevirerek Türkçe anlamını gör, hoparlör düğmesiyle İngilizce telaffuzu dinle.
          </p>
        </div>
        <span className="font-mono text-xs text-slate-500 tabular-nums">
          {idx + 1} / {FLASHCARDS.length}
        </span>
      </div>

      <div className="p-6 rounded-lg bg-[#F6F8FB] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-center space-y-3">
        <div className="text-xs text-slate-500">{card.theme}</div>
        <div className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          {flipped ? card.tr : card.en}
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-300 italic">“{card.ex}”</p>
        <div className="flex flex-wrap justify-center gap-2 pt-2">
          <button
            type="button"
            onClick={() => setFlipped((f) => !f)}
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#4F46E5] text-white hover:bg-indigo-700 cursor-pointer"
          >
            {flipped ? 'İngilizceyi Göster' : 'Türkçesini Göster'}
          </button>
          <button
            type="button"
            onClick={() => speak(`${card.en}. ${card.ex}`)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-800 cursor-pointer"
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>Dinle (EN)</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setFlipped(false);
              setIdx((p) => (p + 1) % FLASHCARDS.length);
            }}
            className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-800 cursor-pointer"
          >
            Sonraki Kart
          </button>
        </div>
        {speechNotice && <p className="text-xs text-amber-700">{speechNotice}</p>}
      </div>
    </div>
  );
}

/* ================= 10. EDEBİYAT ŞİİR ÇÖZÜMLEYİCİ ================= */
const POEM_LINES = [
  { text: 'Yüce dağlar başında bir garip yel eser', rhyme: 'a', note: 'Kişileştirme (teşhis): yele "garip" duygusu yüklenmiş. Kök: es- (-er geniş zaman).' },
  { text: 'Gönül penceresinden sessiz bir ay düşer', rhyme: 'a', note: 'Açık/kapalı istiare: "gönül penceresi". "-er" redif; "s / ş" ayrımı: yalnız geniş zaman redifi.' },
  { text: 'Yollarım uzar gider mavi sabahlara', rhyme: 'b', note: 'İmge: "mavi sabahlar" umut ve ferahlık çağrıştırır.' },
  { text: 'Kollarım açılır hep yeni baharlara', rhyme: 'b', note: 'Yollarım / Kollarım iç uyak: "-larım" redif, "-ol" tam uyak (2 ses).' },
];

function LiteraturePoemLab() {
  const [lineIdx, setLineIdx] = useState(0);
  return (
    <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6">
      <h4 className="font-display text-base font-semibold text-slate-900 dark:text-white mb-1">
        Şiir Ahenk ve Söz Sanatları Çözümleyici (Özgün Örnek Dörtlük)
      </h4>
      <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
        Kafiye şeması: aabb (düz uyak). İncelemek için herhangi bir dizeye tıkla.
      </p>
      <div className="space-y-1.5">
        {POEM_LINES.map((l, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setLineIdx(i)}
            className={`w-full flex items-center justify-between gap-4 px-4 py-2.5 rounded-lg border text-left text-sm transition-colors cursor-pointer ${
              lineIdx === i
                ? 'bg-[#9F1239]/10 border-[#9F1239] text-slate-900 dark:text-white font-medium'
                : 'bg-[#F6F8FB] dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
            }`}
          >
            <span>{l.text}</span>
            <span className="font-mono text-xs text-[#9F1239] dark:text-rose-300 shrink-0">{l.rhyme}</span>
          </button>
        ))}
      </div>
      <p className="mt-3 text-xs text-slate-700 dark:text-slate-300 bg-[#F6F8FB] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-3">
        <strong>Çözümleme:</strong> {POEM_LINES[lineIdx].note}
      </p>
    </div>
  );
}

/* ================= 11. DKAB KAVRAM HARİTASI ================= */
const ESMA_ITEMS = [
  { name: 'Er-Rahmân', meaning: 'Dünyada bütün varlıklara merhamet eden, rızık veren.' },
  { name: 'El-Alîm', meaning: 'Gizli-açık her şeyi sınırsız ilmiyle bilen.' },
  { name: 'El-Hâlık', meaning: 'Her şeyi yoktan, bir ölçü ve düzen içinde yaratan.' },
  { name: 'El-Hakîm', meaning: 'Her işinde hikmet, amaç ve denge bulunan.' },
  { name: 'El-Adl', meaning: 'Mutlak adalet sahibi, kimseye haksızlık etmeyen.' },
];

function ReligionConceptsLab() {
  const [selected, setSelected] = useState(0);
  return (
    <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6">
      <h4 className="font-display text-base font-semibold text-slate-900 dark:text-white mb-1">
        Esma-i Hüsna ve Tefekkür İnceleyici
      </h4>
      <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
        Bir kavrama tıklayarak anlamını ve günlük yaşamdaki yansımasını oku.
      </p>
      <div className="flex flex-wrap gap-2 mb-3">
        {ESMA_ITEMS.map((item, i) => (
          <button
            key={item.name}
            type="button"
            onClick={() => setSelected(i)}
            className={`px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${
              selected === i
                ? 'bg-[#0F766E] text-white border-[#0F766E]'
                : 'bg-[#F6F8FB] dark:bg-slate-900 border-slate-200 dark:border-slate-700'
            }`}
          >
            {item.name}
          </button>
        ))}
      </div>
      <div className="p-4 rounded-lg bg-[#F6F8FB] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm text-slate-700 dark:text-slate-300">
        <strong className="text-slate-900 dark:text-white">{ESMA_ITEMS[selected].name}:</strong>{' '}
        {ESMA_ITEMS[selected].meaning}
      </div>
    </div>
  );
}

/* ================= SHARED SLIDER ================= */
function SliderControl({
  label,
  value,
  min,
  max,
  step,
  unit = '',
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  onChange: (v: number) => void;
}) {
  return (
    <label className="block space-y-1">
      <div className="flex items-center justify-between text-xs">
        <span className="text-slate-600 dark:text-slate-300 font-medium">{label}</span>
        <span className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
          {value} {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-[#0B4F8A] cursor-pointer"
      />
    </label>
  );
}
