import React, { useEffect, useState } from 'react';
import { AlertCircle, Send, Trash2 } from 'lucide-react';
import type { Subject } from '../types/curriculum';

interface AiTutorViewProps {
  subjects: Subject[];
  initialSubjectId?: string;
  initialTopicId?: string;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

type TutorMode = 'explain' | 'solve' | 'hint' | 'example' | 'misconception';

const MODES: { id: TutorMode; label: string; desc: string }[] = [
  { id: 'explain', label: 'Konu Anlat', desc: 'Sade 9. sınıf anlatımı' },
  { id: 'solve', label: 'Adım Adım Çöz', desc: 'Numaralı çözüm adımları' },
  { id: 'hint', label: 'Sokratik İpucu', desc: 'Cevabı vermeden yönlendir' },
  { id: 'example', label: 'Farklı Örnek', desc: 'Günlük yaşamdan 2 örnek' },
  { id: 'misconception', label: 'Hata Tara', desc: 'Kavram yanılgısını bul' },
];

export function AiTutorView({ subjects, initialSubjectId, initialTopicId }: AiTutorViewProps) {
  const [subjectId, setSubjectId] = useState(initialSubjectId || subjects[0]?.id || 'matematik');
  const subject = subjects.find((s) => s.id === subjectId) ?? subjects[0];
  const subjectTopics = subject.units.flatMap((u) => u.topics.map((t) => ({ unit: u, topic: t })));
  const [topicId, setTopicId] = useState(initialTopicId || subjectTopics[0]?.topic.id || '');
  const activePair = subjectTopics.find((p) => p.topic.id === topicId) ?? subjectTopics[0];

  const [mode, setMode] = useState<TutorMode>('explain');
  const [statusLoading, setStatusLoading] = useState(true);
  const [aiConfigured, setAiConfigured] = useState<boolean | null>(null);
  const [statusMessage, setStatusMessage] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [errorText, setErrorText] = useState('');

  useEffect(() => {
    if (initialSubjectId) setSubjectId(initialSubjectId);
    if (initialTopicId) setTopicId(initialTopicId);
  }, [initialSubjectId, initialTopicId]);

  useEffect(() => {
    let active = true;
    setStatusLoading(true);
    fetch('/api/ai/status')
      .then((r) => r.json())
      .then((data: { configured?: boolean; message?: string }) => {
        if (!active) return;
        setAiConfigured(Boolean(data.configured));
        setStatusMessage(data.message || '');
      })
      .catch(() => {
        if (!active) return;
        setAiConfigured(false);
        setStatusMessage('Sunucu bağlantı durumu doğrulanamadı.');
      })
      .finally(() => {
        if (active) setStatusLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const sendMessage = async (textOverride?: string) => {
    const content = (textOverride ?? input).trim();
    if (!content || sending) return;
    setErrorText('');

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: content,
      timestamp: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    if (!textOverride) setInput('');
    setSending(true);

    try {
      const res = await fetch('/api/ai/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: content,
          mode,
          subjectName: subject.name,
          unitName: activePair?.unit.title ?? '',
          topicName: activePair?.topic.title ?? '',
          outcomeCode: activePair?.topic.outcomeCode ?? '',
          outcomeText: activePair?.topic.outcomeText ?? '',
          history: messages.slice(-6).map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        reply?: string;
        error?: string;
        configured?: boolean;
      };
      if (data.configured === false) {
        setAiConfigured(false);
      }
      if (!res.ok || !data.reply) {
        setErrorText(data.error || 'Öğretmen yanıtı alınamadı.');
        return;
      }
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.reply!,
          timestamp: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch {
      setErrorText('Sunucuya ulaşılamadı. İnternet bağlantınızı kontrol edin.');
    } finally {
      setSending(false);
    }
  };

  const quickPrompts = activePair
    ? [
        `"${activePair.topic.title}" konusunu bana sıfırdan basitçe özetler misin?`,
        `Bu konuda 9. sınıf öğrencilerinin en sık yaptığı hata nedir?`,
        `${activePair.topic.checkQuestions[0]?.prompt || 'Bana bu konudan örnek bir soru sor ve ipucu ver.'}`,
      ]
    : [];

  return (
    <div className="space-y-6">
      <header className="border-b border-slate-200 dark:border-slate-800 pb-5">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Müfredat Odaklı Sunucu Tabanlı Asistan · MADE BY ATB
        </p>
        <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white mt-1">
          Yapay Zekâ Destekli Öğretmen
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
          Seçtiğin 9. sınıf dersine ve MEB öğrenme çıktısına bağlı kalarak konuları farklı örneklerle anlatır, adım adım çözer veya doğrudan cevabı vermeden düşündürücü ipuçları sunar.
        </p>
      </header>

      {/* Honest server-side API key status (no API key input UI, no fake AI fallback) */}
      {!statusLoading && aiConfigured === false && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 flex items-start gap-3 text-xs text-amber-950 dark:text-amber-200"
        >
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-amber-700 dark:text-amber-400" />
          <div className="space-y-1">
            <strong className="block font-semibold">Yapay Zekâ API Anahtarı Sunucuda Henüz Etkin Değil</strong>
            <p>
              {statusMessage ||
                'Sunucu ortam değişkenlerinde GEMINI_API_KEY tanımlı değil. Güvenlik gereği anahtar tarayıcıya yazılmaz ve sahte yanıt üretilmez. Anahtar sunucu gizli değişkenlerine eklendiğinde bu modül otomatik olarak etkinleşir.'}
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Context controls */}
        <aside className="lg:col-span-4 bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-5 text-xs">
          <div className="space-y-3">
            <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
              Müfredat Bağlamı
            </h2>
            <label className="block space-y-1">
              <span className="text-slate-600 dark:text-slate-300 font-medium">Ders</span>
              <select
                value={subjectId}
                onChange={(e) => {
                  const nextS = subjects.find((s) => s.id === e.target.value);
                  setSubjectId(e.target.value);
                  setTopicId(nextS?.units[0]?.topics[0]?.id ?? '');
                }}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F6F8FB] dark:bg-slate-900"
              >
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1">
              <span className="text-slate-600 dark:text-slate-300 font-medium">Konu</span>
              <select
                value={topicId}
                onChange={(e) => setTopicId(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F6F8FB] dark:bg-slate-900"
              >
                {subjectTopics.map(({ unit, topic }) => (
                  <option key={topic.id} value={topic.id}>
                    {unit.order}. {topic.title}
                  </option>
                ))}
              </select>
            </label>
            {activePair && (
              <div className="p-3 rounded-lg bg-[#F6F8FB] dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
                <div className="font-mono font-semibold text-[#0B4F8A] dark:text-sky-300">
                  {activePair.topic.outcomeCode}
                </div>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  {activePair.topic.outcomeText}
                </p>
              </div>
            )}
          </div>

          <div className="space-y-2 pt-4 border-t border-slate-100 dark:border-slate-800">
            <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
              Öğretim Modu
            </h2>
            <div className="space-y-1.5">
              {MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMode(m.id)}
                  className={`w-full text-left px-3 py-2 rounded-lg border transition-colors cursor-pointer ${
                    mode === m.id
                      ? 'bg-[#0B4F8A] text-white border-[#0B4F8A]'
                      : 'bg-[#F6F8FB] dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="font-semibold">{m.label}</div>
                  <div className={`text-[11px] ${mode === m.id ? 'text-sky-100' : 'text-slate-500'}`}>
                    {m.desc}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Conversation pane */}
        <section className="lg:col-span-8 bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl flex flex-col min-h-[540px]">
          <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
            <span className="font-medium text-slate-700 dark:text-slate-200">
              {subject.name} · {activePair?.topic.title} ·{' '}
              <span className={aiConfigured ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-500'}>
                {statusLoading ? 'Kontrol ediliyor' : aiConfigured ? 'Bağlı' : 'Anahtar bekleniyor'}
              </span>
            </span>
            {messages.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setMessages([]);
                  setErrorText('');
                }}
                className="inline-flex items-center gap-1 text-slate-500 hover:text-red-700 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Temizle</span>
              </button>
            )}
          </div>

          <div className="flex-1 p-5 space-y-4 overflow-y-auto max-h-[460px]">
            {messages.length === 0 ? (
              <div className="py-8 space-y-5">
                <div className="max-w-lg space-y-1.5">
                  <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                    Merhaba! Hangi noktada takıldın?
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Anlamadığın bir adımı, çözmek istediğin bir soruyu veya emin olmadığın bir kavramı yazabilirsin.
                  </p>
                </div>
                <div className="space-y-2">
                  <div className="text-xs font-medium text-slate-500">Örnek sorular:</div>
                  {quickPrompts.map((qp, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => sendMessage(qp)}
                      className="block w-full text-left px-4 py-2.5 rounded-lg bg-[#F6F8FB] dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-[#0B4F8A] text-xs text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                    >
                      {qp}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                      m.role === 'user'
                        ? 'bg-[#0B4F8A] text-white'
                        : 'bg-[#F6F8FB] dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100'
                    }`}
                  >
                    <div className={`text-[10px] font-mono mb-1 ${m.role === 'user' ? 'text-sky-200' : 'text-slate-500'}`}>
                      {m.role === 'user' ? 'Öğrenci' : 'ATB AI Öğretmen'} · {m.timestamp}
                    </div>
                    {m.text}
                  </div>
                </div>
              ))
            )}
            {sending && (
              <div className="text-xs text-slate-500 font-mono">Öğretmen yanıtı hazırlanıyor...</div>
            )}
            {errorText && (
              <div
                role="alert"
                className="p-3 rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 text-xs text-red-800 dark:text-red-200"
              >
                {errorText}
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-4 border-t border-slate-200 dark:border-slate-800 flex gap-2"
          >
            <label className="sr-only" htmlFor="ai-tutor-input">
              Öğretmene sorunuz
            </label>
            <input
              id="ai-tutor-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Sorunu veya anlamadığın kavramı yaz..."
              className="flex-1 px-4 py-2.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F6F8FB] dark:bg-slate-900 text-slate-900 dark:text-white"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#0B4F8A] hover:bg-[#083B68] disabled:opacity-40 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              <Send className="w-4 h-4" />
              <span>Gönder</span>
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
