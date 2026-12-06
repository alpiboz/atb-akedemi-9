import React, { useMemo, useState } from 'react';
import { Download, FileSpreadsheet, Search } from 'lucide-react';
import type { MasterTableRow, Subject } from '../types/curriculum';
import { CURRICULUM_CHANGES_REPORT, OFFICIAL_SOURCES, WEEKLY_SCHEDULE_SUMMARY } from '../data/sources';
import { toCsv } from '../utils/analytics';
import { downloadTurkishPdf } from '../utils/pdfReports';

interface CurriculumMasterViewProps {
  subjects: Subject[];
  rows: MasterTableRow[];
  onOpenTopic: (topicId: string) => void;
}

export function CurriculumMasterView({ subjects, rows, onOpenTopic }: CurriculumMasterViewProps) {
  const [activeTab, setActiveTab] = useState<'table' | 'schedule' | 'changes' | 'sources'>('table');
  const [query, setQuery] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'zorunlu' | 'secmeli'>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('tr-TR');
    return rows.filter((r) => {
      if (categoryFilter !== 'all' && r.category !== categoryFilter) return false;
      if (subjectFilter !== 'all' && r.subjectId !== subjectFilter) return false;
      if (!q) return true;
      return (
        r.subject.toLocaleLowerCase('tr-TR').includes(q) ||
        r.unit.toLocaleLowerCase('tr-TR').includes(q) ||
        r.topic.toLocaleLowerCase('tr-TR').includes(q) ||
        r.subtopics.toLocaleLowerCase('tr-TR').includes(q) ||
        r.outcomeCode.toLocaleLowerCase('tr-TR').includes(q) ||
        r.outcome.toLocaleLowerCase('tr-TR').includes(q)
      );
    });
  }, [rows, query, subjectFilter, categoryFilter]);

  const handleExportCsv = () => {
    const csv = toCsv(
      ['Ders', 'Kategori', 'Saat', 'Ünite/Tema', 'Konu', 'Alt Konular', 'Kod', 'Öğrenme Çıktısı', 'Kaynak', 'Doğrulama', 'Soru'],
      filtered.map((r) => [
        r.subject,
        r.category === 'zorunlu' ? 'Zorunlu' : 'Seçmeli',
        r.weeklyHours,
        r.unit,
        r.topic,
        r.subtopics,
        r.outcomeCode,
        r.outcome,
        r.source,
        r.verificationStatus,
        r.questionCount,
      ])
    );
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ATB-AKADEMI-9-MUFREDAT-TABLOSU.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportPdf = () => {
    downloadTurkishPdf({
      fileName: 'ATB-AKADEMI-9-MUFREDAT-ARASTIRMA.pdf',
      title: '9. Sınıf MEB Müfredat Araştırma Raporu',
      subtitle: 'Türkiye Yüzyılı Maarif Modeli (2026–2027) Ana Veri Tablosu ve Değişiklik Analizi',
      metaLine: `Toplam ${rows.length} konu · ${subjects.length} ders · Doğrulama tarihi: 2026-12-06 · MADE BY ATB`,
      sections: [
        {
          heading: '1. Haftalık Ders Çizelgesi Özeti (TTKB)',
          table: {
            headers: ['Okul Türü', 'Ortak', 'Rehberlik', 'Seçmeli', 'Toplam', 'Not'],
            colWidths: [0.22, 0.08, 0.1, 0.09, 0.08, 0.43],
            rows: WEEKLY_SCHEDULE_SUMMARY.map((w) => [
              w.schoolType,
              String(w.mandatoryHours),
              String(w.guidanceHours),
              String(w.electiveHours),
              String(w.totalHours),
              w.note,
            ]),
          },
        },
        {
          heading: '2. 9. Sınıf Müfredat Ana Veri Tablosu',
          table: {
            headers: ['Ders', 'Ünite / Tema', 'Konu', 'Kod', 'Doğrulama'],
            colWidths: [0.18, 0.24, 0.32, 0.12, 0.14],
            rows: filtered.map((r) => [r.subject, r.unit, r.topic, r.outcomeCode, r.verificationStatus]),
          },
        },
        {
          heading: '3. Önceki Müfredat – Maarif Modeli Karşılaştırması',
          table: {
            headers: ['Ders', 'Yeni Yapı', 'Temel Değişim'],
            colWidths: [0.18, 0.38, 0.44],
            rows: CURRICULUM_CHANGES_REPORT.map((c) => [c.subject, c.newTymmStructure, c.keyShift]),
          },
        },
      ],
    });
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Aşama 1 · Resmî MEB Doğrulaması · 2026–2027 · MADE BY ATB
          </p>
          <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white mt-1">
            9. Sınıf Müfredat Ana Veri Tablosu
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
            Türkiye Yüzyılı Maarif Modeli kapsamındaki tüm zorunlu ve seçmeli derslerin ünite, konu, alt konu, öğrenme çıktısı, kaynak ve doğrulama kayıtları.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F172A] text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>CSV İndir</span>
          </button>
          <button
            type="button"
            onClick={handleExportPdf}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B4F8A] hover:bg-[#083B68] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>Müfredat Raporu (PDF)</span>
          </button>
        </div>
      </header>

      {/* Segmented tabs */}
      <div className="flex flex-wrap gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800 w-fit">
        {[
          { id: 'table' as const, label: `Ana Veri Tablosu (${rows.length})` },
          { id: 'schedule' as const, label: 'Haftalık Ders Çizelgesi' },
          { id: 'changes' as const, label: 'Maarif Modeli Değişiklikleri' },
          { id: 'sources' as const, label: `Resmî Kaynaklar (${OFFICIAL_SOURCES.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === t.id
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {activeTab === 'table' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl p-4">
            <label className="md:col-span-6 relative block">
              <span className="sr-only">Müfredatta ara</span>
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ders, ünite, konu, alt konu veya kazanım kodu ara (örn. MAT.9.2.1)..."
                className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F6F8FB] dark:bg-slate-900 text-slate-900 dark:text-white"
              />
            </label>
            <label className="md:col-span-3 block">
              <span className="sr-only">Ders filtresi</span>
              <select
                value={subjectFilter}
                onChange={(e) => setSubjectFilter(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F6F8FB] dark:bg-slate-900"
              >
                <option value="all">Tüm Dersler</option>
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="md:col-span-3 block">
              <span className="sr-only">Kategori filtresi</span>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as 'all' | 'zorunlu' | 'secmeli')}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F6F8FB] dark:bg-slate-900"
              >
                <option value="all">Zorunlu + Seçmeli</option>
                <option value="zorunlu">Yalnız Zorunlu Dersler</option>
                <option value="secmeli">Yalnız Seçmeli Dersler</option>
              </select>
            </label>
          </div>

          <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs min-w-[960px]">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-[#F6F8FB] dark:bg-slate-900 text-slate-600 dark:text-slate-300">
                  <th className="py-3 px-4 font-semibold">Ders</th>
                  <th className="py-3 px-4 font-semibold">Ünite / Tema</th>
                  <th className="py-3 px-4 font-semibold">Konu</th>
                  <th className="py-3 px-4 font-semibold">Alt Konu</th>
                  <th className="py-3 px-4 font-semibold">Öğrenme Çıktısı</th>
                  <th className="py-3 px-4 font-semibold">Kaynak</th>
                  <th className="py-3 px-4 font-semibold text-right">Doğrulama</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 align-top">
                    <td className="py-3.5 px-4 font-medium text-slate-900 dark:text-white whitespace-nowrap">
                      <div>{r.subject}</div>
                      <div className="text-[11px] text-slate-500 font-normal tabular-nums">
                        {r.category === 'zorunlu' ? 'Zorunlu' : 'Seçmeli'} · {r.weeklyHours} sa
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 dark:text-slate-300">{r.unit}</td>
                    <td className="py-3.5 px-4">
                      <button
                        type="button"
                        onClick={() => onOpenTopic(r.topicId)}
                        className="font-semibold text-[#0B4F8A] dark:text-sky-300 hover:underline text-left cursor-pointer"
                      >
                        {r.topic}
                      </button>
                      <div className="text-[11px] font-mono text-slate-500 mt-0.5 tabular-nums">
                        {r.questionCount} soru
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-400 max-w-[220px]">{r.subtopics}</td>
                    <td className="py-3.5 px-4 text-slate-700 dark:text-slate-300 max-w-[260px]">
                      <span className="font-mono font-semibold text-slate-900 dark:text-white">{r.outcomeCode}:</span>{' '}
                      {r.outcome}
                    </td>
                    <td className="py-3.5 px-4 text-slate-500 dark:text-slate-400 max-w-[160px]">{r.source}</td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap font-medium">
                      <span
                        className={
                          r.verificationStatus === 'Doğrulandı'
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-amber-700 dark:text-amber-400'
                        }
                      >
                        {r.verificationStatus === 'Doğrulandı' ? '✓ Doğrulandı' : '△ Kısmen Doğrulandı'}
                      </span>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-slate-500">
                      Arama ölçütlerine uyan müfredat kaydı bulunamadı.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'schedule' && (
        <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs min-w-[680px]">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-[#F6F8FB] dark:bg-slate-900 text-slate-600 dark:text-slate-300">
                <th className="py-3 px-4 font-semibold">Lise Türü</th>
                <th className="py-3 px-4 font-semibold text-right">Ortak Ders</th>
                <th className="py-3 px-4 font-semibold text-right">Rehberlik</th>
                <th className="py-3 px-4 font-semibold text-right">Seçmeli</th>
                <th className="py-3 px-4 font-semibold text-right">Toplam</th>
                <th className="py-3 px-4 font-semibold">Önemli Not</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 tabular-nums">
              {WEEKLY_SCHEDULE_SUMMARY.map((w) => (
                <tr key={w.schoolType}>
                  <td className="py-3.5 px-4 font-semibold text-slate-900 dark:text-white">{w.schoolType}</td>
                  <td className="py-3.5 px-4 text-right font-mono">{w.mandatoryHours}</td>
                  <td className="py-3.5 px-4 text-right font-mono">{w.guidanceHours}</td>
                  <td className="py-3.5 px-4 text-right font-mono">{w.electiveHours}</td>
                  <td className="py-3.5 px-4 text-right font-mono font-bold text-[#0B4F8A] dark:text-sky-300">
                    {w.totalHours} saat
                  </td>
                  <td className="py-3.5 px-4 text-slate-600 dark:text-slate-400">{w.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'changes' && (
        <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs min-w-[760px]">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-[#F6F8FB] dark:bg-slate-900 text-slate-600 dark:text-slate-300">
                <th className="py-3 px-4 font-semibold">Ders</th>
                <th className="py-3 px-4 font-semibold">Önceki Müfredat</th>
                <th className="py-3 px-4 font-semibold">Yeni Maarif Modeli (2026–2027)</th>
                <th className="py-3 px-4 font-semibold">Temel Değişiklik</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 align-top">
              {CURRICULUM_CHANGES_REPORT.map((c) => (
                <tr key={c.subject}>
                  <td className="py-3.5 px-4 font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                    {c.subject}
                  </td>
                  <td className="py-3.5 px-4 text-slate-500 dark:text-slate-400">{c.previousStructure}</td>
                  <td className="py-3.5 px-4 text-slate-900 dark:text-slate-100 font-medium">{c.newTymmStructure}</td>
                  <td className="py-3.5 px-4 text-slate-700 dark:text-slate-300">{c.keyShift}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'sources' && (
        <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs min-w-[740px]">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-[#F6F8FB] dark:bg-slate-900 text-slate-600 dark:text-slate-300">
                <th className="py-3 px-4 font-semibold">Kurum</th>
                <th className="py-3 px-4 font-semibold">Kaynak Başlığı</th>
                <th className="py-3 px-4 font-semibold">Kapsam</th>
                <th className="py-3 px-4 font-semibold">Tarih</th>
                <th className="py-3 px-4 font-semibold text-right">Durum</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {OFFICIAL_SOURCES.map((s) => (
                <tr key={s.id}>
                  <td className="py-3.5 px-4 font-semibold text-slate-900 dark:text-white">{s.institution}</td>
                  <td className="py-3.5 px-4">
                    <div className="text-slate-900 dark:text-white font-medium">{s.title}</div>
                    <div className="font-mono text-[11px] text-slate-500">{s.url}</div>
                  </td>
                  <td className="py-3.5 px-4 text-slate-600 dark:text-slate-400">{s.scope}</td>
                  <td className="py-3.5 px-4 font-mono text-slate-500 tabular-nums whitespace-nowrap">
                    {s.verifiedDate}
                  </td>
                  <td className="py-3.5 px-4 text-right font-medium text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
                    ✓ {s.status}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
