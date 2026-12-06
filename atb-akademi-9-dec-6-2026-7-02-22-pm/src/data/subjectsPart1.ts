import type { Subject, Topic } from '../types/curriculum';

const UPDATED = '2026-12-06';
const SRC_TYMM = 'MEB TYMM 9. Sınıf Öğretim Programı & OGM Materyal (2026–2027)';

interface CompactTopicInput {
  id: string;
  unitId: string;
  order: number;
  title: string;
  curriculumPlace: string;
  subtopics: string[];
  outcomeCode: string;
  outcomeText: string;
  objectives: string[];
  intro: string;
  prerequisites: string[];
  detailedExplanation: string[];
  stepByStep: { step: string; explanation: string }[];
  dailyLifeExamples: string[];
  visualSummary: string;
  labType: Topic['labType'];
  diagramTitle: string;
  diagramNodes: Topic['diagramNodes'];
  solvedExamples: Topic['solvedExamples'];
  commonMistakes: Topic['commonMistakes'];
  summary: string[];
  keyFacts: Topic['keyFacts'];
  checkQuestions: Topic['checkQuestions'];
  seedQuestions?: Topic['seedQuestions'];
}

export function makeTopic(input: CompactTopicInput): Topic {
  return {
    ...input,
    source: SRC_TYMM,
    updatedAt: UPDATED,
    verificationStatus: 'Doğrulandı',
  };
}

export const STEM_SUBJECTS: Subject[] = [
  {
    id: 'matematik',
    name: 'Matematik',
    shortCode: 'MAT',
    category: 'zorunlu',
    weeklyHours: 6,
    accentHex: '#0B4F8A',
    surfaceTint: '#EFF6FF',
    description:
      'Türkiye Yüzyılı Maarif Modeli’nin 7 teması boyunca gerçek sayılar, doğrusal ve mutlak değer fonksiyonları, algoritma-mantık, üçgen geometrisi, eşlik-benzerlik, istatistik ve olasılık.',
    heroImage: '/src/assets/images/lab_stem_prism_1796570641097.jpg',
    source: SRC_TYMM,
    updatedAt: UPDATED,
    verificationStatus: 'Doğrulandı',
    units: [
      {
        id: 'mat-u1',
        subjectId: 'matematik',
        order: 1,
        kindLabel: 'Tema',
        title: 'Sayılar',
        description:
          'Gerçek sayıların üslü ve köklü gösterimleri, aralık kavramı, sayı kümelerinin işlem özellikleri ve temel cebirsel özdeşlikler.',
        recommendedWeeks: 6,
        topics: [
          makeTopic({
            id: 'mat-sayilar-uslu-koklu',
            unitId: 'mat-u1',
            order: 1,
            title: 'Gerçek Sayıların Üslü ve Köklü Gösterimleri',
            curriculumPlace: 'Matematik · 1. Tema: Sayılar · Konu 1',
            subtopics: [
              'Tam sayı ve rasyonel üsler',
              'Üslü ifadelerde çarpma, bölme ve üssün üssü',
              'n. dereceden kök tanımı ve köklü ifadelerin özellikleri',
              'Paydayı rasyonel yapma ve bilimsel gösterim',
            ],
            outcomeCode: 'MAT.9.1.1',
            outcomeText:
              'Gerçek sayıların üslü ve köklü gösterimleriyle yapılan işlemlere dair muhakeme yapabilir ve problem çözebilir.',
            objectives: [
              'Negatif ve rasyonel üsleri gerçek sayılar üzerinde doğru yorumlamak',
              'Köklü sayıları üslü sayı biçiminde dönüştürerek sadeleştirmek',
              'Çok büyük ve çok küçük nicelikleri bilimsel gösterimle ifade etmek',
            ],
            intro:
              'Işık yılının kilometre karşılığından bir virüsün nanometre boyutuna kadar doğadaki tüm uç değerleri yazabilmek için üslü ve köklü gösterimler matematiğin en güçlü kısayollarıdır.',
            prerequisites: [
              'Tam sayılarla dört işlem ve işaret kuralları',
              '8. sınıf temel üslü ve kareköklü ifadeler',
              'Asal çarpanlara ayırma',
            ],
            detailedExplanation: [
              'Bir a gerçek sayısının n pozitif tam sayı kuvveti, a’nın kendisiyle n kez çarpımıdır (aⁿ). a ≠ 0 olmak üzere a⁰ = 1 ve a⁻ⁿ = 1 / aⁿ tanımlanır. Rasyonel üslerde a > 0 ve n ≥ 2 tam sayı iken a^(m/n) = ⁿ√(aᵐ) eşitliği geçerlidir.',
              'Tabanları aynı üslü ifadeler çarpılırken üsler toplanır (aᵐ · aⁿ = aᵐ⁺ⁿ), bölünürken payın üssünden paydanın üssü çıkarılır (aᵐ / aⁿ = aᵐ⁻ⁿ). Üssün üssü alınırken üsler çarpılır: (aᵐ)ⁿ = aᵐ·ⁿ.',
              'Köklü ifadelerde kök derecesi çift (2, 4, 6...) ise kök içi gerçek sayılarda negatif olamaz ve ²√(x²) = |x| olur. Kök derecesi tek (3, 5...) ise kök içi negatif olabilir ve ³√(x³) = x olarak çıkar.',
              'Köklü ifadelerde toplama-çıkarma yalnızca kök derecesi ve kök içi aynı (benzer) terimler arasında katsayılar üzerinden yapılır. Paydada kök bulunduğunda eşlenikle çarpılarak payda rasyonel hâle getirilir.',
            ],
            stepByStep: [
              { step: '1. Tabanı asal çarpanlarına ayır', explanation: 'Örneğin 8² = (2³)² = 2⁶ ve √72 = √(36·2) = 6√2 şeklinde en sade tabana in.' },
              { step: '2. Derece ve işaret kontrolü yap', explanation: 'Çift dereceli kökte sonucun negatif olamayacağını ve √(x²) = |x| kuralını kontrol et.' },
              { step: '3. Üs kurallarını uygula', explanation: 'Çarpmada üsleri topla, bölmede çıkar; toplamada ortak çarpan parantezine al.' },
              { step: '4. Sonucu sadeleştir ve doğrula', explanation: 'Paydada kök varsa eşlenikle çarp, bilimsel gösterimde katsayının 1 ≤ |k| < 10 aralığında olduğundan emin ol.' },
            ],
            dailyLifeExamples: [
              'Güneş ile Dünya arasındaki yaklaşık 1,5 × 10⁸ km uzaklığın bilimsel gösterimi',
              'Deprem şiddetini ölçen logaritmik/üstel enerji artışı ve bakterilerin 2ⁿ hızla çoğalması',
              'A4 kâğıt boyutlarının √2 : 1 oranına göre tasarlanması (ikiye katlandığında oran bozulmaz)',
            ],
            visualSummary:
              'Rasyonel üs köprüsü: Üslü gösterim (a^(m/n)) ile köklü gösterim (ⁿ√aᵐ) aynı gerçek sayının iki farklı temsilidir.',
            labType: 'math-function',
            diagramTitle: 'Üslü ve Köklü Gösterim Dönüşüm Şeması',
            diagramNodes: [
              { label: 'Tam Üs (aⁿ)', detail: 'Tekrarlı çarpım; a⁻ⁿ = 1/aⁿ', relation: 'Genişler →' },
              { label: 'Rasyonel Üs (a^(m/n))', detail: 'Pay kuvveti, payda kök derecesini verir', relation: 'Denktir ↔' },
              { label: 'Köklü Gösterim (ⁿ√aᵐ)', detail: 'Çift n için aᵐ ≥ 0 şartı aranır', relation: 'Özel Hâl →' },
              { label: 'Mutlak Değer Kuralı', detail: 'n çift ise ⁿ√(xⁿ) = |x|', relation: 'Güvenli Çıkış' },
            ],
            solvedExamples: [
              {
                title: 'Örnek 1: Üslü İfade Sadeleştirme',
                problem: '(27⁴ · 9⁻²) / 3⁵ işleminin sonucu kaçtır?',
                steps: [
                  'Tüm sayıları 3 tabanında yazalım: 27 = 3³, 9 = 3².',
                  '27⁴ = (3³)⁴ = 3¹² ve 9⁻² = (3²)⁻² = 3⁻⁴.',
                  'Pay: 3¹² · 3⁻⁴ = 3¹²⁻⁴ = 3⁸.',
                  'Bölme: 3⁸ / 3⁵ = 3⁸⁻⁵ = 3³ = 27.',
                ],
                answer: '27',
              },
              {
                title: 'Örnek 2: Çift Dereceli Kök ve İşaret',
                problem: 'x < 0 olmak üzere √(x²) + ³√(x³) − √(4x²) ifadesinin eşiti nedir?',
                steps: [
                  '√(x²) = |x| = −x (çünkü x < 0).',
                  '³√(x³) = x (tek dereceli kökten olduğu gibi çıkar).',
                  '√(4x²) = 2|x| = −2x.',
                  'Toplam: (−x) + x − (−2x) = 2x.',
                ],
                answer: '2x',
              },
            ],
            commonMistakes: [
              { mistake: '√(a² + b²) = a + b yazmak', correction: 'Kök toplamaya dağılmaz! Örnek: √(3² + 4²) = √25 = 5 ≠ 7.' },
              { mistake: '−2⁴ = 16 bulmak', correction: 'Parantez yoksa üs yalnızca 2’ye aittir: −2⁴ = −16; (−2)⁴ = 16.' },
              { mistake: '2³ + 2³ = 2⁶ yazmak', correction: 'Toplamada üs toplanmaz: 2³ + 2³ = 2 · 2³ = 2⁴ = 16.' },
            ],
            summary: [
              'a ≠ 0 için a⁰ = 1 ve a⁻ⁿ = 1/aⁿ.',
              'a^(m/n) = ⁿ√(aᵐ) bağıntısı köklü soruları üslüye çevirerek hızla çözer.',
              'Çift kökte √(x²) = |x|; tek kökte ³√(x³) = x.',
              'Köklü toplamada yalnızca benzer köklerin katsayıları toplanır.',
            ],
            keyFacts: [
              { term: 'Çarpma Kuralı', value: 'aᵐ · aⁿ = aᵐ⁺ⁿ' },
              { term: 'Üssün Üssü', value: '(aᵐ)ⁿ = aᵐ·ⁿ' },
              { term: 'Rasyonel Üs', value: 'a^(m/n) = ⁿ√(aᵐ)' },
              { term: 'Çift Kök Kuralı', value: '²ⁿ√(x²ⁿ) = |x|' },
            ],
            checkQuestions: [
              { prompt: '4⁵ · 2⁻⁷ işleminin sonucu kaçtır?', answer: '8', hint: '4 = 2² yazıp üsleri topla.' },
              { prompt: '√50 − √18 + √8 işlemini sadeleştiriniz.', answer: '4√2', hint: 'Her kökü a√2 biçiminde yaz.' },
              { prompt: '0,00045 sayısının bilimsel gösterimi nedir?', answer: '4,5 × 10⁻⁴', hint: 'Virgülü 4 basamak sağa kaydır.' },
            ],
            seedQuestions: [
              {
                id: 'mat-u1-q-seed-1',
                difficulty: 'Kolay',
                type: 'Çoktan Seçmeli',
                stem: '8² · 4⁻¹ / 2³ işleminin sonucu kaçtır?',
                options: ['1', '2', '4', '8', '16'],
                correctAnswer: '2',
                detailedSolution: '8² = (2³)² = 2⁶, 4⁻¹ = 2⁻². Pay: 2⁶·2⁻² = 2⁴. Bölme: 2⁴ / 2³ = 2¹ = 2.',
                misconceptionFeedback: 'Tabanları eşitlemeden çarpma/bölme yapma; önce tüm sayıları 2 tabanına dönüştür.',
              },
              {
                id: 'mat-u1-q-seed-2',
                difficulty: 'Orta',
                type: 'Doğru / Yanlış',
                stem: 'x negatif bir gerçek sayı iken √(x²) = x eşitliği her zaman doğrudur.',
                options: ['Doğru', 'Yanlış'],
                correctAnswer: 'Yanlış',
                detailedSolution: 'Çift dereceli kökün sonucu negatif olamaz. x < 0 için √(x²) = |x| = −x olur. Örneğin x = −3 iken √((-3)²) = √9 = 3 = −(−3).',
                misconceptionFeedback: 'Kare ile karekökü doğrudan sadeleştirirken sayının işaretini unutmak en sık yapılan hatadır.',
              },
              {
                id: 'mat-u1-q-seed-3',
                difficulty: 'Orta',
                type: 'Boşluk Doldurma',
                stem: '12 / (√5 − √3) ifadesinin paydası rasyonel yapıldığında elde edilen sonuç ____ (√5 + √3) olur. Boşluğa hangi sayı gelmelidir?',
                correctAnswer: '6',
                acceptedAnswers: ['6', '6,0'],
                detailedSolution: 'Pay ve payda (√5 + √3) ile çarpılır: 12(√5 + √3) / (5 − 3) = 12(√5 + √3) / 2 = 6(√5 + √3).',
                misconceptionFeedback: 'İki kare farkını kullanırken (√5)² − (√3)² = 5 − 3 = 2 olduğuna dikkat et.',
              },
              {
                id: 'mat-u1-q-seed-4',
                difficulty: 'Zor',
                type: 'Problem Çözme',
                stem: 'Bir laboratuvardaki bakteri kültürü her 30 dakikada bir 2 katına çıkmaktadır. Başlangıçta 2⁵ bakteri olduğuna göre 3 saat sonunda kaç bakteri oluşur?',
                options: ['2⁸', '2⁹', '2¹⁰', '2¹¹', '2¹²'],
                correctAnswer: '2¹¹',
                detailedSolution: '3 saat = 180 dakika. 180 / 30 = 6 bölünme gerçekleşir. Son bakteri sayısı: 2⁵ · 2⁶ = 2¹¹ = 2048.',
                misconceptionFeedback: 'Saat sayısını doğrudan üsse yazma; bölünme periyodu 30 dakika olduğu için 3 saatte 6 periyot vardır.',
              },
            ],
          }),
          makeTopic({
            id: 'mat-sayilar-aralik-ozdeslik',
            unitId: 'mat-u1',
            order: 2,
            title: 'Gerçek Sayı Aralıkları, Kümeler ve Özdeşlikler',
            curriculumPlace: 'Matematik · 1. Tema: Sayılar · Konu 2',
            subtopics: [
              'Sayı kümeleri (ℕ, ℤ, ℚ, ℚ′, ℝ) ve işlem özellikleri',
              'Açık, kapalı ve yarı açık aralıkların sayı doğrusu ve küme gösterimi',
              'Aralıkların birleşimi ve kesişimi',
              'Tamkare ve iki kare farkı özdeşlikleri',
            ],
            outcomeCode: 'MAT.9.1.2',
            outcomeText:
              'Gerçek sayı aralıklarını farklı temsillerle gösterebilir; sayı kümelerinin özelliklerinden ve özdeşliklerden yararlanarak cebirsel ifadeleri sadeleştirebilir.',
            objectives: [
              'Rasyonel ve irrasyonel sayıları ayırt etmek',
              'Gerçek sayı aralıklarında birleşim ve kesişim işlemlerini uygulamak',
              '(a ± b)² ve a² − b² özdeşliklerini geometrik ve cebirsel olarak kullanmak',
            ],
            intro:
              'Hava sıcaklığının 18°C ile 24°C arasında kalması bir gerçek sayı aralığıdır; bir tarlanın alan değişimini hızlıca hesaplamak ise cebirsel özdeşliklerin işidir.',
            prerequisites: ['Sayı doğrusu kavramı', 'Temel küme sembolleri (∈, ∪, ∩)', 'Çarpmanın toplama üzerine dağılma özelliği'],
            detailedExplanation: [
              'Doğal sayılar ℕ = {0, 1, 2, ...}, tam sayılar ℤ, a/b (b ≠ 0) şeklinde yazılabilenler rasyonel sayılar ℚ, yazılamayanlar (√2, π, e gibi) irrasyonel sayılar ℚ′ olarak adlandırılır. Gerçek sayılar ℝ = ℚ ∪ ℚ′ ve ℚ ∩ ℚ′ = ∅ biçimindedir.',
              'Sayı doğrusunda a < b için: (a, b) açık aralığında uç noktalar dâhil değildir; [a, b] kapalı aralığında a ve b dâhildir; [a, b) ve (a, b] yarı açık aralıklardır. Sonsuzluk sembolleri (−∞, +∞) her zaman açık parantezle yazılır.',
              'İki kare farkı özdeşliği: a² − b² = (a − b)(a + b). Tamkare özdeşlikler: (a + b)² = a² + 2ab + b² ve (a − b)² = a² − 2ab + b². Bu özdeşlikler hem zihinden çarpma hem de rasyonel ifadeleri sadeleştirmede kullanılır.',
            ],
            stepByStep: [
              { step: '1. Uç noktaları kontrol et', explanation: '≤ veya ≥ varsa köşeli parantez [ ], < veya > varsa yay parantez ( ) kullan.' },
              { step: '2. Sayı doğrusunda üst üste çiz', explanation: 'Kesişimde ortak boyalı bölgeyi, birleşimde en az bir kez boyanan tüm bölgeyi al.' },
              { step: '3. Özdeşlik kalıbını tanı', explanation: 'İki terim farkı ve kareler görüyorsan a² − b²; üç terimde ortadaki terim 2ab ise tamkare ara.' },
            ],
            dailyLifeExamples: [
              'Oda termostatının [20, 23] °C aralığında çalışma koşulu',
              '99² = (100 − 1)² = 10000 − 200 + 1 = 9801 zihinden hesabı',
              'Kargo ağırlık tarifelerindeki (0, 2], (2, 5] yarı açık aralık dilimleri',
            ],
            visualSummary: 'ℕ ⊂ ℤ ⊂ ℚ ⊂ ℝ kapsama zinciri ile irrasyonel sayılar ℚ′ birlikte boşluksuz sayı doğrusunu oluşturur.',
            labType: 'math-function',
            diagramTitle: 'Gerçek Sayı Kümeleri Hiyerarşisi',
            diagramNodes: [
              { label: 'Doğal Sayılar (ℕ)', detail: '0, 1, 2, 3, ...', relation: '⊂' },
              { label: 'Tam Sayılar (ℤ)', detail: '..., -2, -1, 0, 1, 2, ...', relation: '⊂' },
              { label: 'Rasyonel Sayılar (ℚ)', detail: 'a/b, b ≠ 0 (sonlu veya devirli ondalık)', relation: '∪ ℚ′ =' },
              { label: 'Gerçek Sayılar (ℝ)', detail: 'ℚ ∪ ℚ′ (tüm sayı doğrusu)', relation: 'Tam Küme' },
            ],
            solvedExamples: [
              {
                title: 'Örnek 1: Aralık Kesişimi ve Birleşimi',
                problem: 'A = [−2, 5) ve B = (1, 7] için A ∩ B ve A ∪ B aralıklarını bulunuz.',
                steps: [
                  'A ∩ B için büyük sol uç ve küçük sağ uç alınır: max(−2, 1) = 1 (açık), min(5, 7) = 5 (açık).',
                  'A ∩ B = (1, 5).',
                  'A ∪ B için küçük sol uç ve büyük sağ uç alınır: [−2, 7].',
                ],
                answer: 'A ∩ B = (1, 5), A ∪ B = [−2, 7]',
              },
              {
                title: 'Örnek 2: İki Kare Farkı Uygulaması',
                problem: '2027² − 2025² işleminin sonucu kaçtır?',
                steps: [
                  'a = 2027, b = 2025 için a² − b² = (a − b)(a + b).',
                  '(2027 − 2025)(2027 + 2025) = 2 · 4052 = 8104.',
                ],
                answer: '8104',
              },
            ],
            commonMistakes: [
              { mistake: '(a + b)² = a² + b² yazmak', correction: 'Ortadaki çarpım terimi 2ab unutulmamalıdır: a² + 2ab + b².' },
              { mistake: 'Sonsuzu köşeli parantezle [−∞, 3] yazmak', correction: 'Sonsuz bir gerçek sayı değildir; her zaman (−∞, 3] yazılır.' },
            ],
            summary: [
              'ℝ = ℚ ∪ ℚ′ ve her gerçek sayı sayı doğrusunda tek bir noktaya karşılık gelir.',
              'Kesişim ortak elemanları, birleşim tüm elemanları kapsar.',
              'a² − b² = (a − b)(a + b) ve (a ± b)² = a² ± 2ab + b².',
            ],
            keyFacts: [
              { term: 'İki Kare Farkı', value: 'a² − b² = (a − b)(a + b)' },
              { term: 'Tamkare Toplam', value: '(a + b)² = a² + 2ab + b²' },
              { term: 'Tamkare Fark', value: '(a − b)² = a² − 2ab + b²' },
              { term: 'Kapalı Aralık', value: '[a, b] = {x ∈ ℝ : a ≤ x ≤ b}' },
            ],
            checkQuestions: [
              { prompt: 'x + y = 7 ve x·y = 10 ise x² + y² kaçtır?', answer: '29', hint: '(x + y)² = x² + 2xy + y² eşitliğini kullan.' },
              { prompt: '[−3, 4] ∩ (0, 6) aralığında kaç tam sayı vardır?', answer: '4', hint: 'Kesişim (0, 4] aralığıdır: 1, 2, 3, 4.' },
            ],
          }),
        ],
      },
      {
        id: 'mat-u2',
        subjectId: 'matematik',
        order: 2,
        kindLabel: 'Tema',
        title: 'Nicelikler ve Değişimler',
        description:
          'Doğrusal fonksiyonlar, mutlak değer fonksiyonları, nitel özellikler, doğrusal denklem ve eşitsizliklerin grafiksel ve cebirsel çözümleri.',
        recommendedWeeks: 8,
        topics: [
          makeTopic({
            id: 'mat-dogrusal-fonksiyon',
            unitId: 'mat-u2',
            order: 1,
            title: 'Doğrusal Fonksiyonlar ve Nitel Özellikleri',
            curriculumPlace: 'Matematik · 2. Tema: Nicelikler ve Değişimler · Konu 1',
            subtopics: [
              'f(x) = ax + b referans ve doğrusal fonksiyonları',
              'Tanım kümesi, görüntü kümesi, fonksiyonun sıfırı',
              'Eğim (değişim oranı), artanlık-azalanlık ve işaret incelemesi',
              'Doğrusal denklem ve eşitsizliklerin grafikle yorumu',
            ],
            outcomeCode: 'MAT.9.2.1',
            outcomeText:
              'Gerçek sayılarda tanımlı doğrusal fonksiyonların ve mutlak değer fonksiyonlarının nitel özelliklerini grafik ve cebirsel temsillerle analiz eder.',
            objectives: [
              'f(x) = mx + n fonksiyonunda eğim m ve y-ekseni kesim noktası n’nin grafik etkisini açıklamak',
              'Fonksiyonun sıfırını, işaret aralıklarını ve artan/azalan durumunu belirlemek',
              'Mutlak değer fonksiyonu f(x) = a|x − h| + k’nın tepe noktasını ve simetri eksenini yorumlamak',
            ],
            intro:
              'Bir taksinin açılış ücreti ve kilometre başına yazdığı tutar, sabit hızla yürüyen bir sporcunun aldığı yol ya da bir bataryanın şarj süresi doğrudan doğrusal fonksiyonlarla modellenir.',
            prerequisites: ['Koordinat düzleminde nokta gösterimi', 'Birinci dereceden bir bilinmeyenli denklemler', 'Oran ve orantı'],
            detailedExplanation: [
              'm, n ∈ ℝ ve m ≠ 0 olmak üzere f: ℝ → ℝ, f(x) = mx + n biçimindeki fonksiyonlara doğrusal fonksiyon denir. m katsayısı doğrunun eğimini (sabit değişim oranını), n ise grafiğin y-eksenini kestiği (0, n) noktasını verir.',
              'Eğim m > 0 ise fonksiyon tüm ℝ’de artandır; m < 0 ise azalandır; m = 0 ise f(x) = n sabit fonksiyondur. Fonksiyonun sıfırı, f(x) = 0 denkleminin kökü olan x = −n/m değeridir (x-eksenini kestiği nokta).',
              'Mutlak değer referans fonksiyonu g(x) = |x|, x = 0’da kırılan V biçimli bir grafiktir. Genel biçim g(x) = a|x − h| + k olduğunda tepe noktası T(h, k), simetri ekseni x = h olur; a > 0 iken kollar yukarı, a < 0 iken kollar aşağı açılır.',
            ],
            stepByStep: [
              { step: '1. Eksen kesim noktalarını bul', explanation: 'x = 0 için y = n; y = 0 için x = −n/m değerlerini hesapla.' },
              { step: '2. Eğimin işaretini yorumla', explanation: 'm > 0 sağa yatık (artan), m < 0 sola yatık (azalan).' },
              { step: '3. İşaret tablosu oluştur', explanation: 'Kök x₀ = −n/m’nin sağında m ile aynı, solunda m ile zıt işaretlidir.' },
              { step: '4. Mutlak değerde kritik noktayı belirle', explanation: 'Mutlak değer içini 0 yapan x = h noktası kırılma (tepe) noktasıdır.' },
            ],
            dailyLifeExamples: [
              'Taksi ücreti: f(x) = 25x + 40 TL (x: kilometre)',
              'Bir aracın hedef hıza (90 km/s) sapma miktarı: h(v) = |v − 90|',
              'Celsius–Fahrenheit sıcaklık dönüşümü: F(C) = 1,8C + 32',
            ],
            visualSummary: 'Aşağıdaki etkileşimli laboratuvarda m, n veya a, h, k sürgülerini kaydırarak doğrunun ve mutlak değer grafiğinin anlık değişimini gözlemle.',
            labType: 'math-function',
            diagramTitle: 'Doğrusal Fonksiyon Nitel Özellikleri',
            diagramNodes: [
              { label: 'Eğim (m)', detail: 'Δy / Δx değişim oranı', relation: 'Belirler →' },
              { label: 'Monotonluk', detail: 'm > 0 artan, m < 0 azalan', relation: 'Birlikte →' },
              { label: 'Fonksiyonun Sıfırı', detail: 'f(x₀) = 0 ⇒ x₀ = −n/m', relation: 'Ayırır →' },
              { label: 'İşaret Bölgeleri', detail: 'f(x) > 0 ve f(x) < 0 aralıkları', relation: 'Eşitsizlik Çözümü' },
            ],
            solvedExamples: [
              {
                title: 'Örnek 1: Doğrusal Fonksiyon Kuralı ve Sıfırı',
                problem: 'f(x) doğrusal fonksiyonu için f(1) = 5 ve f(3) = 11 ise f(x)’in kuralını ve sıfırını bulunuz.',
                steps: [
                  'Eğim m = (11 − 5) / (3 − 1) = 6 / 2 = 3.',
                  'f(x) = 3x + n ve f(1) = 3(1) + n = 5 ⇒ n = 2.',
                  'Kural: f(x) = 3x + 2.',
                  'Sıfırı: 3x + 2 = 0 ⇒ x = −2/3.',
                ],
                answer: 'f(x) = 3x + 2, sıfırı x = −2/3',
              },
              {
                title: 'Örnek 2: Mutlak Değerli Eşitsizlik',
                problem: '|2x − 4| ≤ 6 eşitsizliğinin çözüm aralığını bulunuz.',
                steps: [
                  '−6 ≤ 2x − 4 ≤ 6 yazılır.',
                  'Her tarafa 4 eklenir: −2 ≤ 2x ≤ 10.',
                  'Her taraf 2’ye bölünür: −1 ≤ x ≤ 5 ⇒ [−1, 5].',
                ],
                answer: '[−1, 5]',
              },
            ],
            commonMistakes: [
              { mistake: 'f(x) = 4 − 2x için eğimi 4 almak', correction: 'Eğim x’in katsayısıdır; burada m = −2, y-kesimi 4’tür.' },
              { mistake: '|x − 3| fonksiyonunun tepe noktasını (−3, 0) almak', correction: 'İçini sıfırlayan değer x = +3’tür; tepe noktası (3, 0)’dır.' },
            ],
            summary: [
              'f(x) = mx + n sabit değişim oranına sahip doğrusal fonksiyondur.',
              'Eğim m = (y₂ − y₁) / (x₂ − x₁) ile bulunur.',
              'g(x) = a|x − h| + k grafiğinin tepe noktası T(h, k)’dir.',
            ],
            keyFacts: [
              { term: 'Doğrusal Fonksiyon', value: 'f(x) = mx + n (m ≠ 0)' },
              { term: 'Eğim Formülü', value: 'm = (f(x₂) − f(x₁)) / (x₂ − x₁)' },
              { term: 'Fonksiyonun Sıfırı', value: 'x = −n / m' },
              { term: 'Mutlak Değer Tepe', value: 'T(h, k) — f(x) = a|x − h| + k' },
            ],
            checkQuestions: [
              { prompt: 'f(x) = −3x + 12 fonksiyonu hangi aralıkta pozitiftir?', answer: '(−∞, 4)', hint: '−3x + 12 > 0 eşitsizliğini çöz.' },
              { prompt: 'g(x) = 2|x + 1| − 5 fonksiyonunun alabileceği en küçük değer kaçtır?', answer: '−5', hint: '|x + 1| ≥ 0 olduğundan en küçük değer x = −1’de oluşur.' },
            ],
          }),
        ],
      },
      {
        id: 'mat-u3',
        subjectId: 'matematik',
        order: 3,
        kindLabel: 'Tema',
        title: 'Algoritma ve Bilişim',
        description: 'Algoritma temelli problem çözme, akış şemaları, mantık bağlaçları ve niceleyiciler.',
        recommendedWeeks: 3,
        topics: [
          makeTopic({
            id: 'mat-algoritma-mantik',
            unitId: 'mat-u3',
            order: 1,
            title: 'Algoritma, Mantık Bağlaçları ve Niceleyiciler',
            curriculumPlace: 'Matematik · 3. Tema: Algoritma ve Bilişim · Konu 1',
            subtopics: ['Doğal dil, sözde kod ve akış şeması', 'Önermeler ve ∧, ∨, ⇒, ⇔ bağlaçları', 'Evrensel (∀) ve varlıksal (∃) niceleyiciler'],
            outcomeCode: 'MAT.9.3.1',
            outcomeText: 'Algoritma temelli problemlerin çözümünde mantık bağlaçlarını, niceleyicileri ve akış şemalarını etkin biçimde kullanır.',
            objectives: [
              'Matematiksel bir problemi sonlu ve açık adımlı algoritmaya dönüştürmek',
              've (∧), veya (∨), ise (⇒), ancak ve ancak (⇔) bağlaçlarının doğruluk değerlerini belirlemek',
              'De Morgan kuralları ve niceleyicilerin olumsuzlarını doğru yazmak',
            ],
            intro: 'Bilgisayarların, navigasyon uygulamalarının ve arama motorlarının tamamı doğru/yanlış önermelerle karar veren algoritmalar üzerine kuruludur.',
            prerequisites: ['Sıralama ve karşılaştırma ifadeleri', 'Temel küme kavramı'],
            detailedExplanation: [
              'Kesin olarak doğru (1) veya yanlış (0) hüküm bildiren ifadelere önerme denir. "ve" (p ∧ q) yalnızca her iki önerme 1 iken 1’dir; "veya" (p ∨ q) yalnızca ikisi de 0 iken 0’dır.',
              'Koşullu önerme p ⇒ q yalnızca 1 ⇒ 0 durumunda 0’dır ve p ⇒ q ≡ p′ ∨ q denkliğine sahiptir. İki yönlü koşullu önerme p ⇔ q iki önerme aynı doğruluk değerindeyken 1’dir.',
              'De Morgan kuralları: (p ∧ q)′ ≡ p′ ∨ q′ ve (p ∨ q)′ ≡ p′ ∧ q′. Evrensel niceleyici ∀ ("her") olumsuzlandığında ∃ ("bazı/en az bir") olur.',
              'Bir algoritma giriş, işlem, karar (koşul), döngü ve çıkış adımlarından oluşur; her zaman açık, deterministik ve sonlu olmalıdır.',
            ],
            stepByStep: [
              { step: '1. Giriş ve çıkışı tanımla', explanation: 'Algoritmanın kullanıcıdan hangi veriyi alıp hangi sonucu üreteceğini yaz.' },
              { step: '2. Karar koşullarını bağlaçla ifade et', explanation: 'Örneğin "sayı çift VE 3’ün katı ise" → (n mod 2 = 0) ∧ (n mod 3 = 0).' },
              { step: '3. İzleme tablosu (trace) yap', explanation: 'Örnek bir değerle her adımdaki değişken durumunu takip et.' },
            ],
            dailyLifeExamples: [
              'ATM’nin "Şifre doğru ∧ Bakiye yeterli ⇒ Parayı ver" karar yapısı',
              'Online sınavda oturum girişi ve otomatik notlandırma akış şeması',
            ],
            visualSummary: 'Karar düğümleri (eşkenar dörtgen) mantık bağlaçlarının doğruluk değerine göre Evet (1) veya Hayır (0) dalına yönlenir.',
            labType: 'math-function',
            diagramTitle: 'Mantık Bağlaçları Doğruluk Özeti',
            diagramNodes: [
              { label: 'p ∧ q (VE)', detail: 'Yalnız (1,1) → 1', relation: 'De Morgan' },
              { label: 'p ∨ q (VEYA)', detail: 'Yalnız (0,0) → 0', relation: 'Dönüşür' },
              { label: 'p ⇒ q (İSE)', detail: 'Yalnız (1,0) → 0', relation: '≡ p′ ∨ q' },
              { label: '∀ ve ∃', detail: '(∀x, p(x))′ ≡ ∃x, p′(x)', relation: 'Niceleyici' },
            ],
            solvedExamples: [
              {
                title: 'Örnek 1: Koşullu Önerme',
                problem: '(p ⇒ q) ≡ 0 olduğuna göre (p ∧ q′) ∨ q bileşik önermesinin doğruluk değeri nedir?',
                steps: [
                  'p ⇒ q ≡ 0 ise mutlaka p ≡ 1 ve q ≡ 0’dır.',
                  'q′ ≡ 1 olur.',
                  '(1 ∧ 1) ∨ 0 = 1 ∨ 0 = 1.',
                ],
                answer: '1',
              },
            ],
            commonMistakes: [
              { mistake: '0 ⇒ 0 önermesini 0 sanmak', correction: 'Koşullu önerme yalnızca 1 ⇒ 0 durumunda 0’dır; 0 ⇒ 0 ≡ 1.' },
              { mistake: '"x ≥ 5" ifadesinin olumsuzunu "x ≤ 5" yazmak', correction: 'Eşitlik de kalkar; olumsuzu "x < 5"tir.' },
            ],
            summary: [
              'p ⇒ q ≡ p′ ∨ q ve karşıt tersi q′ ⇒ p′ kendisine denktir.',
              'Algoritma sonlu adımda kesin sonuç üretmelidir.',
              '(∀x)′ = ∃x ve (∃x)′ = ∀x.',
            ],
            keyFacts: [
              { term: 'Koşullu Denklik', value: 'p ⇒ q ≡ p′ ∨ q' },
              { term: 'Karşıt Ters', value: 'p ⇒ q ≡ q′ ⇒ p′' },
              { term: 'De Morgan', value: '(p ∧ q)′ ≡ p′ ∨ q′' },
              { term: 'Akış Şeması Karar', value: 'Eşkenar dörtgen (koşul)' },
            ],
            checkQuestions: [
              { prompt: 'p ≡ 1, q ≡ 0 için (p′ ∨ q) ⇒ p önermesinin doğruluk değeri kaçtır?', answer: '1', hint: '0 ⇒ 1 her zaman 1’dir.' },
              { prompt: '∀x ∈ ℝ, x² ≥ 0 önermesinin olumsuzu nedir?', answer: '∃x ∈ ℝ, x² < 0', hint: '∀ → ∃ ve ≥ → < dönüşümü yap.' },
            ],
          }),
        ],
      },
      {
        id: 'mat-u4',
        subjectId: 'matematik',
        order: 4,
        kindLabel: 'Tema',
        title: 'Geometrik Şekiller',
        description: 'Üçgende açı özellikleri, üçgen eşitsizliği ve açı-kenar bağıntıları.',
        recommendedWeeks: 6,
        topics: [
          makeTopic({
            id: 'mat-ucgen-aci-kenar',
            unitId: 'mat-u4',
            order: 1,
            title: 'Üçgende Açı ve Kenar Özellikleri',
            curriculumPlace: 'Matematik · 4. Tema: Geometrik Şekiller · Konu 1',
            subtopics: ['İç ve dış açılar toplamı', 'İkizkenar ve eşkenar üçgen özellikleri', 'Üçgen eşitsizliği', 'Büyük açı karşısında büyük kenar bağıntısı'],
            outcomeCode: 'MAT.9.4.1',
            outcomeText: 'Üçgende açı ve kenar özellikleriyle ilgili çıkarımlar yaparak geometrik problemleri çözer.',
            objectives: [
              'İki iç açının toplamının komşu olmayan dış açıya eşitliğini uygulamak',
              'Üç kenar uzunluğunun üçgen oluşturma koşulunu (|b − c| < a < b + c) test etmek',
              'Açı ölçülerine göre kenar uzunluklarını sıralamak',
            ],
            intro: 'Köprü kafeslerinden çatı makaslarına kadar mühendislikte en sağlam yapı üçgendir; çünkü kenar uzunlukları sabitlendiğinde şekli bozulmayan tek çokgendir.',
            prerequisites: ['Doğruda açılar (yöndeş, iç ters)', 'Doğru parçası uzunluğu ve mutlak değer'],
            detailedExplanation: [
              'Her üçgende iç açılar toplamı 180°, dış açılar toplamı 360°’dir. Bir dış açı, kendisine komşu olmayan iki iç açının toplamına eşittir.',
              'Üçgen eşitsizliği: Kenar uzunlukları a, b, c olan bir üçgende herhangi bir kenar, diğer iki kenarın farkının mutlak değerinden büyük, toplamından küçüktür: |b − c| < a < b + c.',
              'Bir üçgende büyük açının karşısında uzun kenar, küçük açının karşısında kısa kenar bulunur: m(Â) > m(B̂) > m(Ĉ) ⇔ a > b > c.',
            ],
            stepByStep: [
              { step: '1. Verilen açıları şekle yerleştir', explanation: 'İkizkenar taban açıları ve dış açı teoremini önce uygula.' },
              { step: '2. Üçgen eşitsizliğini yaz', explanation: 'Bilinmeyen x için |b − c| < x < b + c aralığını oluştur.' },
              { step: '3. Ek açı şartını ekle', explanation: 'Geniş açı ise c² > a² + b², dar açı ise c² < a² + b² koşuluyla aralığı daralt.' },
            ],
            dailyLifeExamples: [
              'İki nokta arasındaki en kısa yolun düz doğru olması (üçgen eşitsizliği)',
              'Çelik köprü kafes sistemleri ve üçayak (tripod) dengesi',
            ],
            visualSummary: 'Aşağıdaki etkileşimli üçgen laboratuvarında a, b, c kenarlarını değiştirerek üçgen eşitsizliğini ve açı değerlerini canlı test et.',
            labType: 'math-triangle',
            diagramTitle: 'Üçgen Açı-Kenar İlişkisi',
            diagramNodes: [
              { label: 'İç Açılar', detail: 'A + B + C = 180°', relation: 'Türetir →' },
              { label: 'Dış Açı Teoremi', detail: 'd_C = A + B', relation: 'Bağlar →' },
              { label: 'Üçgen Eşitsizliği', detail: '|b − c| < a < b + c', relation: 'Kontrol →' },
              { label: 'Sıralama', detail: 'A > B ⇔ a > b', relation: 'Büyüklük' },
            ],
            solvedExamples: [
              {
                title: 'Örnek 1: Üçgen Eşitsizliği Tam Sayı Adedi',
                problem: 'Kenar uzunlukları 5 cm, 9 cm ve x cm olan bir üçgende x’in alabileceği kaç farklı tam sayı değeri vardır?',
                steps: [
                  '|9 − 5| < x < 9 + 5',
                  '4 < x < 14',
                  'Tam sayılar: 5, 6, 7, 8, 9, 10, 11, 12, 13 (toplam 9 değer).',
                ],
                answer: '9',
              },
            ],
            commonMistakes: [
              { mistake: 'Kenarları 3, 4, 7 olan üçgen çizilebileceğini sanmak', correction: '3 + 4 = 7 olduğu için üç nokta doğrusal kalır, üçgen oluşmaz.' },
            ],
            summary: [
              'İç açılar toplamı 180°, dış açılar toplamı 360°.',
              '|b − c| < a < b + c sağlanmadıkça üçgen çizilemez.',
              'Büyük açı karşısında uzun kenar yer alır.',
            ],
            keyFacts: [
              { term: 'Üçgen Eşitsizliği', value: '|b − c| < a < b + c' },
              { term: 'İç Açılar Toplamı', value: '180°' },
              { term: 'Geniş Açı Koşulu', value: 'c² > a² + b²' },
              { term: 'Dar Açı Koşulu', value: 'c² < a² + b²' },
            ],
            checkQuestions: [
              { prompt: 'İki kenarı 6 ve 10 olan üçgenin çevresi en fazla kaç tam sayı olabilir?', answer: '31', hint: 'Üçüncü kenar x < 16 olduğundan en çok 15’tir.' },
            ],
          }),
        ],
      },
      {
        id: 'mat-u5',
        subjectId: 'matematik',
        order: 5,
        kindLabel: 'Tema',
        title: 'Eşlik ve Benzerlik',
        description: 'Geometrik dönüşümler (yansıma, öteleme, dönme) ile üçgenlerde eşlik ve benzerlik koşulları.',
        recommendedWeeks: 6,
        topics: [
          makeTopic({
            id: 'mat-eslik-benzerlik',
            unitId: 'mat-u5',
            order: 1,
            title: 'Dönüşümler, Üçgende Eşlik ve Benzerlik',
            curriculumPlace: 'Matematik · 5. Tema: Eşlik ve Benzerlik · Konu 1',
            subtopics: ['Öteleme, yansıma ve dönme dönüşümleri', 'K.A.K., A.K.A., K.K.K. eşlik koşulları', 'A.A., K.A.K., K.K.K. benzerlik koşulları', 'Benzerlik oranı ve alanlar oranı (k²)'],
            outcomeCode: 'MAT.9.5.1',
            outcomeText: 'Üçgenlerin eşlik ve benzerlik koşullarını belirleyerek uzunluk ve alan problemleri çözer.',
            objectives: [
              'İki üçgenin eş (≅) veya benzer (~) olduğunu doğru köşe eşlemesiyle yazmak',
              'Benzerlik oranı k iken çevreler oranının k, alanlar oranının k² olduğunu uygulamak',
            ],
            intro: 'Bir ağacın gölgesinden boyunu hesaplayan Thales’ten mimari maket ölçeklerine kadar benzerlik, doğrudan ölçemediğimiz uzaklıkları hesaplamamızı sağlar.',
            prerequisites: ['Oran-orantı', 'Paralel doğrularla oluşan açılar'],
            detailedExplanation: [
              'Öteleme, yansıma ve dönme şeklin boyutlarını koruyan eşlik dönüşümleridir. İki üçgende karşılıklı kenarlar ve açılar eşitse üçgenler eştir (≅).',
              'İki üçgende karşılıklı açılar eşit ve karşılıklı kenarlar orantılı ise üçgenler benzerdir (~). En sık kullanılan koşul Açı-Açı (A.A.) benzerliğidir: İkişer açısı eşit olan üçgenler benzerdir.',
              'Benzerlik oranı k ise karşılıklı yükseklik, açıortay, kenarortay ve çevreler oranı k; alanlar oranı k² olur.',
            ],
            stepByStep: [
              { step: '1. Eşit açıları işaretle', explanation: 'Ters, yöndeş veya ortak açıları aynı sembolle göster.' },
              { step: '2. Eşit açıların karşısındaki kenarları oranla', explanation: 'Orantıyı kurarken hep aynı üçgenden başlayarak paya yaz.' },
              { step: '3. Alan soruluyorsa karesini al', explanation: 'A(ABC) / A(DEF) = k².' },
            ],
            dailyLifeExamples: [
              'Gölge boyu ile bina yüksekliği ölçümü',
              'Harita ölçekleri ve fotoğraf büyütme/küçültme',
            ],
            visualSummary: 'Benzer iki üçgen aynı şekle, k oranında ölçeklenmiş kenarlara ve k² oranında alanlara sahiptir.',
            labType: 'math-triangle',
            diagramTitle: 'Benzerlik Oranı Etkisi',
            diagramNodes: [
              { label: 'Kenar Oranı', detail: 'a₁ / a₂ = k', relation: 'Eşittir =' },
              { label: 'Çevre Oranı', detail: 'Ç₁ / Ç₂ = k', relation: 'Eşittir =' },
              { label: 'Yardımcı Elemanlar', detail: 'h₁ / h₂ = k', relation: 'Karesi →' },
              { label: 'Alan Oranı', detail: 'A₁ / A₂ = k²', relation: 'Ölçek Karesi' },
            ],
            solvedExamples: [
              {
                title: 'Örnek 1: Gölge Problemi',
                problem: 'Boyu 1,6 m olan bir öğrencinin gölgesi 2 m iken aynı anda bir direğin gölgesi 10 m ölçülüyor. Direğin boyu kaç metredir?',
                steps: ['Güneş ışınları paralel olduğundan oluşan dik üçgenler A.A. benzeridir.', '1,6 / h = 2 / 10 ⇒ 2h = 16 ⇒ h = 8 m.'],
                answer: '8 m',
              },
            ],
            commonMistakes: [
              { mistake: 'Alanlar oranını k almak', correction: 'Alan iki boyutludur; benzerlik oranı k ise alanlar oranı k² olur.' },
            ],
            summary: ['Eşlik k = 1 olan özel bir benzerliktir.', 'A.A., K.A.K. ve K.K.K. temel benzerlik teoremleridir.', 'Alanlar oranı benzerlik oranının karesidir.'],
            keyFacts: [
              { term: 'Eşlik Sembolü', value: '△ABC ≅ △DEF (k = 1)' },
              { term: 'Benzerlik Sembolü', value: '△ABC ~ △DEF' },
              { term: 'Alanlar Oranı', value: 'A₁ / A₂ = k²' },
            ],
            checkQuestions: [
              { prompt: 'Benzerlik oranı 2/3 olan iki üçgenden küçüğünün alanı 20 cm² ise büyüğünün alanı kaç cm²’dir?', answer: '45', hint: 'Alan oranı (2/3)² = 4/9.' },
            ],
          }),
        ],
      },
      {
        id: 'mat-u6',
        subjectId: 'matematik',
        order: 6,
        kindLabel: 'Tema',
        title: 'İstatistiksel Araştırma Süreci',
        description: 'Tek nicel değişken içeren istatistiksel araştırma soruları oluşturma, veri toplama ve özetleme.',
        recommendedWeeks: 3,
        topics: [
          makeTopic({
            id: 'mat-istatistik-sureci',
            unitId: 'mat-u6',
            order: 1,
            title: 'İstatistiksel Araştırma ve Veri Özeti',
            curriculumPlace: 'Matematik · 6. Tema: İstatistiksel Araştırma Süreci · Konu 1',
            subtopics: ['Araştırma sorusu kriterleri', 'Örneklem ve evren', 'Aritmetik ortalama, ortanca (medyan), tepe değer (mod)', 'Açıklık ve standart sapma yorumu'],
            outcomeCode: 'MAT.9.6.1',
            outcomeText: 'Tek nicel değişkenli istatistiksel araştırma sorusu oluşturur, verileri toplar ve merkezi eğilim/yayılım ölçüleriyle yorumlar.',
            objectives: [
              'İstatistiksel soru ile deterministik soruyu ayırt etmek',
              'Ortalama, medyan, mod ve açıklık değerlerini hesaplayıp aykırı değer etkisini yorumlamak',
            ],
            intro: 'Veri çağında doğru karar alabilmek, önce doğru soruyu sormak ve verideki değişkenliği tarafsız biçimde özetlemekle başlar.',
            prerequisites: ['Ondalık sayılarla bölme', 'Tablo ve sütun grafiği okuma'],
            detailedExplanation: [
              'Bir sorunun istatistiksel olabilmesi için değişkenlik içermesi, ölçülebilir veriye dayanması ve hedef grubunun açık olması gerekir.',
              'Merkezi eğilim ölçüleri: Aritmetik ortalama (verilerin toplamı / veri sayısı), medyan (sıralı dizide ortadaki değer) ve mod (en sık tekrar eden değer).',
              'Aykırı değerler (çok büyük veya çok küçük uç veriler) aritmetik ortalamayı ciddi biçimde etkilerken medyanı neredeyse değiştirmez. Açıklık (en büyük − en küçük) yayılımı gösterir.',
            ],
            stepByStep: [
              { step: '1. Veriyi küçükten büyüğe sırala', explanation: 'Medyan, mod ve açıklık için ilk şart doğru sıralamadır.' },
              { step: '2. Merkezi eğilimi hesapla', explanation: 'Aykırı değer varsa medyan daha sağlıklı temsil verir.' },
              { step: '3. Yayılımı yorumla', explanation: 'Standart sapması küçük olan grup daha istikrarlı/homojendir.' },
            ],
            dailyLifeExamples: ['Sınıf deneme sınavı ortalaması ve medyan karşılaştırması', 'Aylık elektrik tüketim takibi'],
            visualSummary: 'İstatistiksel süreç: Soru Oluştur → Veri Topla → Analiz Et → Sonucu Yorumla.',
            labType: 'geography-climate',
            diagramTitle: '4 Aşamalı İstatistiksel Araştırma Döngüsü',
            diagramNodes: [
              { label: '1. Problem', detail: 'Değişkenlik içeren net soru', relation: '→' },
              { label: '2. Veri Toplama', detail: 'Temsil edici örneklem ve ölçüm', relation: '→' },
              { label: '3. Analiz', detail: 'Ortalama, medyan, grafik', relation: '→' },
              { label: '4. Yorum', detail: 'Kanıta dayalı karar ve eleştiri', relation: 'Döngü' },
            ],
            solvedExamples: [
              {
                title: 'Örnek 1: Ortalama, Medyan ve Mod',
                problem: '4, 7, 7, 9, 13 veri grubunun aritmetik ortalamasını, medyanını ve modunu bulunuz.',
                steps: [
                  'Veri sıralıdır (n = 5).',
                  'Ortalama = (4 + 7 + 7 + 9 + 13) / 5 = 40 / 5 = 8.',
                  'Medyan: Ortadaki 3. terim = 7.',
                  'Mod: En çok tekrar eden = 7.',
                ],
                answer: 'Ortalama: 8, Medyan: 7, Mod: 7',
              },
            ],
            commonMistakes: [
              { mistake: 'Veriyi sıralamadan ortadaki sayıyı medyan almak', correction: 'Medyan ancak küçükten büyüğe sıralandıktan sonra bulunur.' },
            ],
            summary: ['Aykırı değer ortalamayı çeker, medyan dayanıklıdır.', 'Küçük standart sapma verilerin ortalamaya yakın olduğunu gösterir.'],
            keyFacts: [
              { term: 'Aritmetik Ortalama', value: 'x̄ = (∑xᵢ) / n' },
              { term: 'Açıklık (Ranj)', value: 'Max − Min' },
              { term: 'Medyan (n çift)', value: 'Ortadaki iki terimin ortalaması' },
            ],
            checkQuestions: [
              { prompt: '2, 5, 8, 9, 10, 14 dizisinin medyanı kaçtır?', answer: '8,5', hint: '(8 + 9) / 2.' },
            ],
          }),
        ],
      },
      {
        id: 'mat-u7',
        subjectId: 'matematik',
        order: 7,
        kindLabel: 'Tema',
        title: 'Veriden Olasılığa',
        description: 'Deneysel ve teorik olasılık, görselleştirme ve olasılık sonuçlarını değerlendirme.',
        recommendedWeeks: 4,
        topics: [
          makeTopic({
            id: 'mat-veriden-olasiliga',
            unitId: 'mat-u7',
            order: 1,
            title: 'Deneysel ve Teorik Olasılık',
            curriculumPlace: 'Matematik · 7. Tema: Veriden Olasılığa · Konu 1',
            subtopics: ['Örnek uzay ve olay kavramı', 'Deneysel (göreli sıklık) olasılık', 'Teorik olasılık ve büyük sayılar yasası', 'Tablo ve grafiklerden olasılık yorumlama'],
            outcomeCode: 'MAT.9.7.1',
            outcomeText: 'Veri ve deney sonuçlarını kullanarak bir olayın gerçekleşme olasılığını hesaplar ve teorik olasılıkla karşılaştırır.',
            objectives: [
              '0 ≤ P(A) ≤ 1 sınırlarını, imkânsız (0) ve kesin (1) olayları yorumlamak',
              'Deney sayısı arttıkça deneysel olasılığın teorik olasılığa yaklaştığını görmek',
            ],
            intro: 'Hava tahminindeki "%70 yağmur" ifadesinden tıbbi test güvenilirliğine kadar belirsizliği sayısallaştıran dil olasılıktır.',
            prerequisites: ['Kesir, ondalık ve yüzde dönüşümleri', 'Frekans tablosu okuma'],
            detailedExplanation: [
              'Eş olası bir örnek uzayda A olayının teorik olasılığı P(A) = s(A) / s(E) formülüyle bulunur. Her olay için 0 ≤ P(A) ≤ 1 ve tümleyen olay için P(A′) = 1 − P(A) geçerlidir.',
              'Deneysel olasılık, bir deneyin tekrarlanmasıyla elde edilen göreli sıklıktır: P_deney(A) = (A’nın gerçekleşme sayısı) / (Toplam deney sayısı). Deney sayısı büyüdükçe deneysel olasılık teorik olasılığa yaklaşır.',
            ],
            stepByStep: [
              { step: '1. Örnek uzay eleman sayısını bul s(E)', explanation: 'Tüm mümkün sonuçları eksiksiz say.' },
              { step: '2. İstenen durum sayısını bul s(A)', explanation: 'Koşulu sağlayan durumları belirle (bazen tümleyenden gitmek daha hızlıdır).' },
              { step: '3. Oranla ve sadeleştir', explanation: 'Sonucun 0 ile 1 arasında olduğunu doğrula.' },
            ],
            dailyLifeExamples: ['Hava durumu yağış olasılığı', 'Kalite kontrol örneklemesinde kusurlu ürün oranı'],
            visualSummary: 'Deney tekrar sayısı ↑ → Deneysel olasılık ≈ Teorik olasılık.',
            labType: 'geography-climate',
            diagramTitle: 'Olasılık Ölçeği',
            diagramNodes: [
              { label: 'P = 0', detail: 'İmkânsız olay (∅)', relation: '→' },
              { label: '0 < P < 0,5', detail: 'Düşük olasılık', relation: '→' },
              { label: 'P = 0,5', detail: 'Eş şanslı olay', relation: '→' },
              { label: 'P = 1', detail: 'Kesin olay (E)', relation: 'Üst Sınır' },
            ],
            solvedExamples: [
              {
                title: 'Örnek 1: Torbadan Top Çekme',
                problem: 'Bir torbada 4 mavi, 5 kırmızı ve 3 yeşil top vardır. Rastgele çekilen bir topun kırmızı OLMAMA olasılığı kaçtır?',
                steps: ['Toplam top = 4 + 5 + 3 = 12.', 'P(Kırmızı) = 5/12.', 'P(Kırmızı′) = 1 − 5/12 = 7/12.'],
                answer: '7/12',
              },
            ],
            commonMistakes: [
              { mistake: 'Olasılık değerini 1’den büyük veya negatif bulmak', correction: 's(A) ≤ s(E) olduğundan olasılık asla 1’i geçemez.' },
            ],
            summary: ['P(A) = s(A) / s(E).', 'P(A) + P(A′) = 1.', 'Büyük tekrarlarda deneysel olasılık teorik değere yaklaşır.'],
            keyFacts: [
              { term: 'Teorik Olasılık', value: 'P(A) = s(A) / s(E)' },
              { term: 'Tümleyen Kuralı', value: 'P(A′) = 1 − P(A)' },
              { term: 'Olasılık Aralığı', value: '0 ≤ P(A) ≤ 1' },
            ],
            checkQuestions: [
              { prompt: 'Bir zar atıldığında üst yüze asal sayı gelme olasılığı kaçtır?', answer: '1/2', hint: 'Asallar: 2, 3, 5 (3 durum / 6).' },
            ],
          }),
        ],
      },
    ],
  },

  {
    id: 'fizik',
    name: 'Fizik',
    shortCode: 'FİZ',
    category: 'zorunlu',
    weeklyHours: 2,
    accentHex: '#0284C7',
    surfaceTint: '#F0F9FF',
    description:
      'Maarif Modeli’nin 4 ana ünitesiyle fizik bilimi ve kariyer keşfi, kuvvet ve hareket, akışkanlarda basınç-kaldırma kuvveti ve enerji dönüşümleri.',
    heroImage: '/src/assets/images/lab_stem_prism_1796570641097.jpg',
    source: SRC_TYMM,
    updatedAt: UPDATED,
    verificationStatus: 'Doğrulandı',
    units: [
      {
        id: 'fiz-u1',
        subjectId: 'fizik',
        order: 1,
        kindLabel: 'Ünite',
        title: 'Fizik Bilimi ve Kariyer Keşfi',
        description: 'Fiziğin alt dalları, fiziksel niceliklerin sınıflandırılması (SI birimleri, skaler/vektörel) ve bilim araştırma merkezleri.',
        recommendedWeeks: 6,
        topics: [
          makeTopic({
            id: 'fiz-bilim-nicelikler',
            unitId: 'fiz-u1',
            order: 1,
            title: 'Fiziğin Alt Dalları ve Fiziksel Nicelikler',
            curriculumPlace: 'Fizik · 1. Ünite: Fizik Bilimi ve Kariyer Keşfi · Konu 1',
            subtopics: ['Fiziğin 8 alt dalı (KAMYONET)', 'Temel büyüklükler (KISAMUZ) ve SI birimleri', 'Türetilmiş, skaler ve vektörel büyüklükler', 'TÜBİTAK, TENMAK, ASELSAN, CERN, NASA, ESA'],
            outcomeCode: 'FİZ.9.1.1',
            outcomeText: 'Fizik biliminin alt dallarını, fiziksel nicelikleri ve bilimsel araştırma merkezlerinin katkılarını sınıflandırır.',
            objectives: [
              '7 temel büyüklüğü SI birimleri ve ölçüm araçlarıyla eşleştirmek',
              'Skaler (yönsüz) ve vektörel (yönlü) nicelikleri ayırt etmek',
            ],
            intro: 'Telefon ekranımızdaki piksellerden MR cihazlarına kadar modern yaşamın her teknolojisi fiziğin alt dallarının ortak ürünüdür.',
            prerequisites: ['Uzunluk, kütle ve zaman birimleri'],
            detailedExplanation: [
              'Fiziğin 8 alt dalı: Mekanik, Elektromanyetizma, Termodinamik, Optik, Katıhâl Fiziği, Atom Fiziği, Nükleer Fizik ve Yüksek Enerji-Plazma Fiziği (kısaca KAMYONET).',
              'SI birim sisteminde 7 temel büyüklük vardır (KISAMUZ): Kütle (kg), Işık şiddeti (cd), Sıcaklık (K), Akım şiddeti (A), Madde miktarı (mol), Uzunluk (m), Zaman (s). Tüm temel büyüklükler skalerdir.',
              'Yalnızca sayı ve birimle ifade edilen büyüklüklere skaler (kütle, zaman, sürat, sıcaklık, enerji); sayı, birim ve yön gerektirenlere vektörel (kuvvet, hız, ivme, yer değiştirme, ağırlık) denir.',
            ],
            stepByStep: [
              { step: '1. KISAMUZ kontrolü yap', explanation: 'Büyüklük 7 temel listede yoksa türetilmiştir.' },
              { step: '2. Yön sorusu sor', explanation: '"Hangi yöne?" sorusu anlamlıysa vektöreldir.' },
              { step: '3. SI birimini doğrula', explanation: 'Örneğin sıcaklığın SI birimi °C değil Kelvin (K)’dir!' },
            ],
            dailyLifeExamples: ['Akıllı telefon işlemcileri: Katıhâl fiziği', 'Gözlük ve fiber optik: Optik', 'Isı yalıtımı ve klima: Termodinamik'],
            visualSummary: 'KISAMUZ temel büyüklüklerinin tamamı skalerdir; yön içeren büyüklükler vektörel oklarla toplanır.',
            labType: 'physics-motion',
            diagramTitle: '7 Temel Büyüklük (SI)',
            diagramNodes: [
              { label: 'Kütle · Uzunluk · Zaman', detail: 'kg · m · s', relation: 'Mekanik temeli' },
              { label: 'Sıcaklık · Akım', detail: 'Kelvin (K) · Amper (A)', relation: 'Termo / Elektrik' },
              { label: 'Işık Şiddeti · Madde', detail: 'Kandela (cd) · Mol', relation: 'Optik / Kimya' },
            ],
            solvedExamples: [
              {
                title: 'Örnek 1: Sınıflandırma',
                problem: 'Sıcaklık, hız, kuvvet ve kütle niceliklerinden hangileri hem temel hem skalerdir?',
                steps: ['Temel büyüklükler: Sıcaklık (K) ve Kütle (kg).', 'Hız ve kuvvet hem türetilmiş hem vektöreldir.'],
                answer: 'Sıcaklık ve kütle',
              },
            ],
            commonMistakes: [
              { mistake: 'Ağırlığı temel ve skaler sanmak', correction: 'Kütle temel-skaler (kg), ağırlık türetilmiş-vektöreldir (N).' },
              { mistake: 'Sıcaklığın SI birimini °C yazmak', correction: 'SI birimi Kelvin (K)’dir.' },
            ],
            summary: ['7 temel büyüklük: KISAMUZ.', 'Sıcaklığın SI birimi Kelvin, uzunluğun metre, kütlenin kilogramdır.', 'Kütle skaler, ağırlık vektöreldir.'],
            keyFacts: [
              { term: 'Sıcaklık (SI)', value: 'Kelvin (K) — Termometre' },
              { term: 'Akım Şiddeti (SI)', value: 'Amper (A) — Ampermetre' },
              { term: 'Işık Şiddeti (SI)', value: 'Kandela (cd) — Fotometre' },
              { term: 'Kuvvet (SI)', value: 'Newton (N) — Dinamometre' },
            ],
            checkQuestions: [
              { prompt: 'Sürat skaler midir vektörel midir?', answer: 'Skaler', hint: 'Sürat alınan yol / zamandır, yön belirtmez.' },
            ],
          }),
        ],
      },
      {
        id: 'fiz-u2',
        subjectId: 'fizik',
        order: 2,
        kindLabel: 'Ünite',
        title: 'Kuvvet ve Hareket',
        description: 'Konum, yer değiştirme, sürat, hız, ivme, hareket grafikleri ve Newton’ın hareket yasaları.',
        recommendedWeeks: 10,
        topics: [
          makeTopic({
            id: 'fiz-kuvvet-hareket',
            unitId: 'fiz-u2',
            order: 1,
            title: 'Doğrusal Hareket, İvme ve Newton Yasaları',
            curriculumPlace: 'Fizik · 2. Ünite: Kuvvet ve Hareket · Konu 1',
            subtopics: ['Alınan yol ve yer değiştirme', 'Ortalama sürat ve ortalama hız', 'İvme kavramı ve x-t, v-t grafikleri', 'Net kuvvet ve F = m·a (Temel Yasa)', 'Eylemsizlik ve etki-tepki'],
            outcomeCode: 'FİZ.9.2.1',
            outcomeText: 'Konum, hız, ivme ve net kuvvet arasındaki ilişkileri grafik ve matematiksel modellerle analiz eder.',
            objectives: [
              'v-t grafiğinin eğiminden ivmeyi, altındaki alandan yer değiştirmeyi hesaplamak',
              'F_net = m · a bağıntısıyla ivme ve net kuvvet problemleri çözmek',
            ],
            intro: 'Frene basan bir araçta öne doğru savrulmamızdan roketlerin uzaya fırlatılmasına kadar tüm hareketler Newton’ın üç yasasına uyar.',
            prerequisites: ['Vektörel toplama', 'Doğrunun eğimi ve dikdörtgen/üçgen alanı'],
            detailedExplanation: [
              'Alınan yol (skaler) izlenen yörüngenin toplam uzunluğu; yer değiştirme Δx = x_son − x_ilk (vektörel) başlangıçtan bitişe çizilen en kısa yönlü doğrudur.',
              'İvme a = Δv / Δt, birim zamandaki hız değişimidir (m/s²). Hız-zaman (v-t) grafiğinin eğimi ivmeyi, zaman ekseniyle arasındaki alan yer değiştirmeyi verir.',
              'Newton’ın 2. Yasası (Temel Yasa): Bir cisme etki eden net kuvvet sıfırdan farklıysa cisim kuvvet yönünde ivmelenir: F_net = m · a.',
            ],
            stepByStep: [
              { step: '1. Cisim üzerindeki kuvvetleri çiz', explanation: 'Aynı yönlüleri topla, zıt yönlüleri çıkar: F_net.' },
              { step: '2. İvmeyi hesapla', explanation: 'a = F_net / m (birim: m/s²).' },
              { step: '3. Hız ve konumu güncelle', explanation: 'v = v₀ + a·t ve Δx = v₀·t + ½·a·t².' },
            ],
            dailyLifeExamples: ['Emniyet kemerinin eylemsizliğe karşı koruması', 'Aynı itme kuvvetiyle boş alışveriş arabasının doludan daha hızlı ivmelenmesi'],
            visualSummary: 'Aşağıdaki etkileşimli fizik laboratuvarında kuvvet (F), kütle (m) ve sürtünmeyi ayarlayıp canlı hareket ve v-t grafiğini izle.',
            labType: 'physics-motion',
            diagramTitle: 'Hareket Grafikleri Okuma Rehberi',
            diagramNodes: [
              { label: 'x-t Grafiği', detail: 'Eğim = Hız (v)', relation: 'Türetir →' },
              { label: 'v-t Grafiği', detail: 'Eğim = İvme (a), Alan = Δx', relation: 'Bağlar →' },
              { label: 'a-t Grafiği', detail: 'Alan = Hız değişimi (Δv)', relation: 'Dinamik' },
              { label: 'F_net = m · a', detail: 'Kuvvet ve ivme daima aynı yönlü', relation: 'Temel Yasa' },
            ],
            solvedExamples: [
              {
                title: 'Örnek 1: İvme ve Hız Hesabı',
                problem: 'Sürtünmesiz yatay düzlemde duran 4 kg kütleli cisme 20 N yatay kuvvet 5 saniye uygulanıyor. Cismin ivmesi ve 5. saniyedeki hızı kaçtır?',
                steps: ['a = F / m = 20 / 4 = 5 m/s².', 'v = v₀ + a·t = 0 + 5·5 = 25 m/s.'],
                answer: 'a = 5 m/s², v = 25 m/s',
              },
            ],
            commonMistakes: [
              { mistake: 'Sabit hızlı harekette net kuvvet olduğunu sanmak', correction: 'Sabit hızda ivme a = 0 olduğundan F_net = 0’dır.' },
            ],
            summary: ['F_net = m · a.', 'v-t grafiğinin eğimi ivme, alanı yer değiştirmedir.', 'Etki-tepki kuvvetleri farklı cisimlere etki eder, birbirini yok etmez.'],
            keyFacts: [
              { term: 'Temel Yasa', value: 'F_net = m · a (N)' },
              { term: 'İvme', value: 'a = (v − v₀) / t (m/s²)' },
              { term: 'Yer Değiştirme', value: 'Δx = v₀t + ½at²' },
              { term: 'Ağırlık', value: 'G = m · g (g ≈ 10 m/s²)' },
            ],
            checkQuestions: [
              { prompt: '10 kg kütleli cisme 35 N sağa, 15 N sola kuvvet etki ederse ivme kaç m/s² olur?', answer: '2', hint: 'F_net = 20 N, a = 20/10.' },
            ],
          }),
        ],
      },
      {
        id: 'fiz-u3',
        subjectId: 'fizik',
        order: 3,
        kindLabel: 'Ünite',
        title: 'Akışkanlar',
        description: 'Durgun sıvı basıncı, Pascal ilkesi, açık hava basıncı, Bernoulli ilkesi ve kaldırma kuvveti.',
        recommendedWeeks: 10,
        topics: [
          makeTopic({
            id: 'fiz-akiskanlar-basinc',
            unitId: 'fiz-u3',
            order: 1,
            title: 'Basınç, Kaldırma Kuvveti ve Akışkan İlkeleri',
            curriculumPlace: 'Fizik · 3. Ünite: Akışkanlar · Konu 1',
            subtopics: ['Durgun sıvı basıncı (P = h·d·g)', 'Pascal ilkesi ve hidrolik sistemler', 'Açık hava basıncı (Torricelli)', 'Arşimet kaldırma kuvveti (F_k = V_b·d_s·g)', 'Bernoulli ilkesi'],
            outcomeCode: 'FİZ.9.3.1',
            outcomeText: 'Akışkanlarda basınç ve kaldırma kuvvetini etkileyen değişkenleri deneysel ve matematiksel olarak açıklar.',
            objectives: [
              'Sıvı basıncının derinlik ve özkütleye bağlı olup kabın şekline bağlı olmadığını göstermek',
              'Yüzen, askıda kalan ve batan cisimler için F_k ile G ilişkisini kurmak',
            ],
            intro: 'Binlerce tonluk çelik gemilerin yüzmesi, hidrolik frenlerin aracı durdurması ve uçak kanatlarının havalanması akışkanlar fiziğiyle açıklanır.',
            prerequisites: ['Özkütle d = m / V', 'Kuvvet dengesi'],
            detailedExplanation: [
              'Durgun sıvının tabana yaptığı basınç P = h · d · g formülüyle bulunur (h: derinlik, d: sıvı özkütlesi, g: yer çekimi ivmesi). Kabın şekline veya sıvı miktarına bağlı değildir.',
              'Pascal İlkesi: Kapalı kaptaki sıvıya uygulanan basınç, sıvının her noktasına aynen iletilir (F₁ / S₁ = F₂ / S₂).',
              'Arşimet İlkesi: Sıvı içindeki cisme, yerini değiştirdiği sıvının ağırlığına eşit yukarı yönlü kaldırma kuvveti etki eder: F_k = V_batan · d_sıvı · g. Yüzen ve askıda kalan cisimlerde F_k = G; batan cisimlerde F_k < G’dir.',
            ],
            stepByStep: [
              { step: '1. Özkütleleri karşılaştır', explanation: 'd_c < d_s yüzer, d_c = d_s askıda kalır, d_c > d_s batar.' },
              { step: '2. Basınçta serbest yüzeye uzaklığı al', explanation: 'h her zaman sıvının en üst açık yüzeyinden aşağı ölçülür.' },
            ],
            dailyLifeExamples: ['Baraj duvarlarının tabana doğru kalınlaşması', 'Oto servislerindeki hidrolik liftler', 'Denizaltıların safra tanklarıyla dalıp çıkması'],
            visualSummary: 'Aşağıdaki etkileşimli akışkan laboratuvarında derinliği, sıvı özkütlesini ve cisim yoğunluğunu değiştirip P ve F_k değerlerini ölç.',
            labType: 'physics-fluid',
            diagramTitle: 'Yüzme – Askıda Kalma – Batma',
            diagramNodes: [
              { label: 'Yüzme', detail: 'd_c < d_s ⇒ F_k = G', relation: 'Dengede' },
              { label: 'Askıda Kalma', detail: 'd_c = d_s ⇒ F_k = G', relation: 'Dengede' },
              { label: 'Batma', detail: 'd_c > d_s ⇒ F_k + N = G (F_k < G)', relation: 'Taban Tepkisi' },
            ],
            solvedExamples: [
              {
                title: 'Örnek 1: Sıvı Basıncı',
                problem: 'Özkütlesi 1000 kg/m³ olan su dolu havuzun 4 m derinliğindeki sıvı basıncı kaç Pascal’dır? (g = 10 m/s²)',
                steps: ['P = h · d · g = 4 · 1000 · 10 = 40.000 Pa = 40 kPa.'],
                answer: '40.000 Pa',
              },
            ],
            commonMistakes: [
              { mistake: 'Geniş kaptaki sıvının daha çok basınç yaptığını sanmak', correction: 'Aynı derinlik ve aynı sıvıda basınç kabın genişliğinden bağımsızdır.' },
            ],
            summary: ['P = h·d·g.', 'F_k = V_batan·d_sıvı·g.', 'Yüzen ve askıda kalan cisimlerde F_k = G.'],
            keyFacts: [
              { term: 'Sıvı Basıncı', value: 'P = h · d · g (Pa)' },
              { term: 'Pascal Su Cenderesi', value: 'F₁ / S₁ = F₂ / S₂' },
              { term: 'Kaldırma Kuvveti', value: 'F_k = V_b · d_s · g' },
              { term: 'Standart 1 atm', value: '76 cmHg ≈ 101.325 Pa' },
            ],
            checkQuestions: [
              { prompt: 'Ağırlığı 30 N olan tahta blok suda yüzüyor. Kaldırma kuvveti kaç Newton’dur?', answer: '30', hint: 'Yüzen cisimlerde F_k = G.' },
            ],
          }),
        ],
      },
      {
        id: 'fiz-u4',
        subjectId: 'fizik',
        order: 4,
        kindLabel: 'Ünite',
        title: 'Enerji',
        description: 'İç enerji, ısı, sıcaklık, hâl değişimi, ısıl denge ve enerji iletim yolları.',
        recommendedWeeks: 10,
        topics: [
          makeTopic({
            id: 'fiz-enerji-isi-sicaklik',
            unitId: 'fiz-u4',
            order: 1,
            title: 'Enerji Türleri, Isı, Sıcaklık ve Verim',
            curriculumPlace: 'Fizik · 4. Ünite: Enerji · Konu 1',
            subtopics: ['Mekanik enerji (kinetik + potansiyel) korunumu', 'Isı, sıcaklık ve iç enerji farkı', 'Q = m·c·ΔT ve ısıl denge', 'İletim, konveksiyon ve ışıma'],
            outcomeCode: 'FİZ.9.4.1',
            outcomeText: 'Enerji dönüşümlerini, korunumunu ve ısı-sıcaklık kavramlarını günlük yaşam bağlamında analiz eder.',
            objectives: [
              'Isı (aktarılan enerji) ile sıcaklık (ortalama kinetik enerji göstergesi) farkını açıklamak',
              'Kinetik ve yer çekimi potansiyel enerjisini hesaplamak',
            ],
            intro: 'Enerji yoktan var edilemez ve yok edilemez; yalnızca bir biçimden diğerine dönüşür. Bir termos çayı neden sıcak tutar? Isı iletim yollarını engellediği için!',
            prerequisites: ['SI birimleri (Joule, Kelvin)', 'Doğrusal denklem çözme'],
            detailedExplanation: [
              'Kinetik enerji E_k = ½ m v², yer çekimi potansiyel enerjisi E_p = m g h’dir. Sürtünmesiz ortamda mekanik enerji E_m = E_k + E_p korunur.',
              'Sıcaklık bir enerji değildir; madde moleküllerinin ortalama öteleme kinetik enerjisinin göstergesidir (termometre ile ölçülür). Isı ise sıcaklığı farklı iki sistem arasında aktarılan enerjidir (kalorimetre ile hesaplanır, birimi Joule veya kalori).',
              'Hâl değişimi yokken alınan/verilen ısı Q = m · c · ΔT’dir. Isı aktarım yolları: İletim (katılar), Konveksiyon/Taşıma (sıvı ve gazlar), Işıma/Radyasyon (boşlukta da yayılır).',
            ],
            stepByStep: [
              { step: '1. Sürtünme durumunu kontrol et', explanation: 'Sürtünme yoksa E_ilk = E_son.' },
              { step: '2. Hâl değişimi var mı bak', explanation: 'Sıcaklık değişiyorsa Q = m·c·ΔT; hâl değişiyorsa Q = m·L kullan.' },
            ],
            dailyLifeExamples: ['Güneş’in Dünya’yı ışıma yoluyla ısıtması', 'Kalorifer peteğinin odayı konveksiyonla ısıtması', 'Çift camlı pencerelerle ısı yalıtımı'],
            visualSummary: 'Sıcak cisimden soğuk cisme ısı akışı, sıcaklıklar eşitlenene (ısıl denge) kadar sürer.',
            labType: 'physics-motion',
            diagramTitle: 'Isı İletim Yolları',
            diagramNodes: [
              { label: 'İletim', detail: 'Katılarda tanecik titreşimiyle', relation: 'Madde gerekir' },
              { label: 'Konveksiyon', detail: 'Akışkanlarda özkütle farkıyla', relation: 'Akışkan gerekir' },
              { label: 'Işıma', detail: 'Elektromanyetik dalgalarla', relation: 'Boşlukta yayılır' },
            ],
            solvedExamples: [
              {
                title: 'Örnek 1: Öz Isı Hesabı',
                problem: '200 g suyun (c = 1 cal/g°C) sıcaklığını 20°C’den 45°C’ye çıkarmak için kaç kalori ısı gerekir?',
                steps: ['ΔT = 45 − 20 = 25°C.', 'Q = m · c · ΔT = 200 · 1 · 25 = 5000 cal.'],
                answer: '5000 cal',
              },
            ],
            commonMistakes: [
              { mistake: '"Bir cismin ısısı" ifadesini kullanmak', correction: 'Cismin ısısı olmaz, iç enerjisi olur; ısı yalnızca aktarılan enerjidir.' },
            ],
            summary: ['E_k = ½mv², E_p = mgh.', 'Q = m·c·ΔT.', 'Isı daima sıcak cisimden soğuk cisme akar.'],
            keyFacts: [
              { term: 'Kinetik Enerji', value: 'E_k = ½ m v² (J)' },
              { term: 'Potansiyel Enerji', value: 'E_p = m g h (J)' },
              { term: 'Isı Alışverişi', value: 'Q = m · c · ΔT' },
              { term: 'Kelvin Dönüşümü', value: 'T(K) = t(°C) + 273' },
            ],
            checkQuestions: [
              { prompt: '2 kg kütleli cisim 6 m/s hızla giderken kinetik enerjisi kaç Joule’dür?', answer: '36', hint: '½ · 2 · 6².' },
            ],
          }),
        ],
      },
    ],
  },

  {
    id: 'kimya',
    name: 'Kimya',
    shortCode: 'KİM',
    category: 'zorunlu',
    weeklyHours: 2,
    accentHex: '#0D9488',
    surfaceTint: '#F0FDFA',
    description:
      'Maarif Modeli’nin 3 teması: Etkileşim (atomdan periyodik tabloya), Çeşitlilik (kimyasal türler arası bağlar) ve Sürdürülebilirlik (yeşil kimya ve nanoparçacıklar).',
    heroImage: '/src/assets/images/lab_stem_prism_1796570641097.jpg',
    source: SRC_TYMM,
    updatedAt: UPDATED,
    verificationStatus: 'Doğrulandı',
    units: [
      {
        id: 'kim-u1',
        subjectId: 'kimya',
        order: 1,
        kindLabel: 'Tema',
        title: 'Etkileşim',
        description: 'Kimya hayattır, laboratuvar güvenliği, atom teorileri, orbitaller, elektron dizilimi ve periyodik sistem.',
        recommendedWeeks: 14,
        topics: [
          makeTopic({
            id: 'kim-atom-periyodik',
            unitId: 'kim-u1',
            order: 1,
            title: 'Atomdan Periyodik Tabloya ve Orbitaller',
            curriculumPlace: 'Kimya · 1. Tema: Etkileşim · Konu 1',
            subtopics: ['Atom modelleri (Dalton, Thomson, Rutherford, Bohr, Modern)', 'Proton, nötron, elektron ve iyon yükü', 's, p, d orbitalleri ve Aufbau elektron dizilimi', 'Periyodik özellikler (atom yarıçapı, iyonlaşma enerjisi, elektronegatiflik)'],
            outcomeCode: 'KİM.9.1.2',
            outcomeText: 'Atom teorilerinden hareketle elektron dizilimini oluşturur ve elementlerin periyodik tablodaki yerlerini özellikleriyle ilişkilendirir.',
            objectives: [
              'Kütle numarası (A = Z + n) ve iyon yükü (p − e) hesaplamak',
              'Aufbau ilkesine göre ilk 36 elementin elektron dizilimini yazmak',
              'Periyodik tabloda grup ve periyot boyunca değişen özellikleri yorumlamak',
            ],
            intro: 'Evrendeki tüm maddeler —soluduğumuz oksijenden telefon pilindeki lityuma— periyodik tablodaki elementlerin elektron düzeninden doğar.',
            prerequisites: ['Element ve bileşik kavramı', 'Temel toplama/çıkarma'],
            detailedExplanation: [
              'Atom numarası Z = proton sayısıdır ve elementin kimliğini belirler. Kütle numarası A = p + n (nükleon sayısı). Nötr atomda p = e; iyon hâlinde Yük = p − e olur.',
              'Modern Atom Teorisi’nde elektronların bulunma olasılığının yüksek olduğu bölgelere orbital denir: s orbitali en fazla 2, p orbitalleri 6, d orbitalleri 10 elektron alır. Sıralama: 1s² 2s² 2p⁶ 3s² 3p⁶ 4s² 3d¹⁰...',
              'Periyodik tabloda soldan sağa doğru atom yarıçapı genellikle azalır; iyonlaşma enerjisi ve elektronegatiflik artar. Yukarıdan aşağıya doğru katman sayısı arttığı için atom yarıçapı artar, iyonlaşma enerjisi azalır.',
            ],
            stepByStep: [
              { step: '1. Proton ve elektronu ayır', explanation: 'Kimyasal kimliği yalnız proton (Z) belirler; bağları değerlik elektronları kurar.' },
              { step: '2. Orbital dizilimini yaz', explanation: 'En büyük baş kuantum sayısı (n) periyodu verir.' },
              { step: '3. Grup ve blok belirle', explanation: 'Son terim s veya p ise A grubu, d ise B grubu.' },
            ],
            dailyLifeExamples: ['Havai fişek renklerinin uyarılmış elektronların ışık yaymasıyla oluşması', 'Neon lambaları ve soygaz kararlılığı'],
            visualSummary: 'Aşağıdaki etkileşimli Atom & Periyodik Tablo laboratuvarında bir element seçip Bohr katmanlarını ve orbital dizilimini anında incele.',
            labType: 'chemistry-atom',
            diagramTitle: 'Periyodik Özellik Eğilimleri',
            diagramNodes: [
              { label: 'Atom Yarıçapı', detail: '→ Azalır · ↓ Artar', relation: 'Kardan Adam' },
              { label: 'İyonlaşma Enerjisi', detail: '→ Genellikle Artar · ↓ Azalır', relation: '2A>3A, 5A>6A' },
              { label: 'Elektronegatiflik', detail: '→ Artar · ↓ Azalır (En yüksek: F)', relation: 'Soygaz hariç' },
              { label: 'Metalik Özellik', detail: '→ Azalır · ↓ Artar', relation: 'Elektron verme' },
            ],
            solvedExamples: [
              {
                title: 'Örnek 1: İyon ve Periyodik Yer',
                problem: '₁₂Mg²⁺ iyonunun elektron sayısını ve nötr Mg atomunun periyodik tablodaki yerini bulunuz.',
                steps: [
                  'p = 12, yük = +2 ⇒ e = 12 − 2 = 10.',
                  'Nötr ₁₂Mg: 1s² 2s² 2p⁶ 3s² (veya 2, 8, 2).',
                  'En büyük katman 3 → 3. periyot; değerlik e⁻ = 2 → 2A grubu.',
                ],
                answer: '10 elektron; 3. periyot 2A grubu',
              },
            ],
            commonMistakes: [
              { mistake: 'İyonun elektron sayısına göre periyodik yer bulmak', correction: 'Periyodik tablodaki yer daima nötr atomun proton sayısına göre belirlenir.' },
            ],
            summary: ['A = p + n, Yük = p − e.', 's(2), p(6), d(10) elektron kapasitesi.', 'Soldan sağa çap küçülür, yukarıdan aşağı büyür.'],
            keyFacts: [
              { term: 'Kütle Numarası', value: 'A = Z + n' },
              { term: 'Aufbau Başlangıcı', value: '1s² 2s² 2p⁶ 3s² 3p⁶ 4s² 3d¹⁰' },
              { term: 'En Elektronegatif', value: 'Flor (₉F)' },
              { term: 'İzotop Atom', value: 'p aynı, n farklı' },
            ],
            checkQuestions: [
              { prompt: '₁₇Cl atomunun periyodu ve grubu nedir?', answer: '3. periyot 7A grubu', hint: '2, 8, 7 dizilimi.' },
            ],
          }),
        ],
      },
      {
        id: 'kim-u2',
        subjectId: 'kimya',
        order: 2,
        kindLabel: 'Tema',
        title: 'Çeşitlilik',
        description: 'Güçlü etkileşimler (iyonik, kovalent, metalik bağ), zayıf etkileşimler ve sıvıların özellikleri.',
        recommendedWeeks: 14,
        topics: [
          makeTopic({
            id: 'kim-turler-baglar',
            unitId: 'kim-u2',
            order: 1,
            title: 'Kimyasal Türler Arası Etkileşimler',
            curriculumPlace: 'Kimya · 2. Tema: Çeşitlilik · Konu 1',
            subtopics: ['İyonik, kovalent (polar/apolar) ve metalik bağlar', 'Lewis elektron nokta yapıları', 'Hidrojen bağı ve Van der Waals kuvvetleri', 'Katı ve sıvıların fiziksel özellikleri'],
            outcomeCode: 'KİM.9.2.1',
            outcomeText: 'Kimyasal bağları güçlü ve zayıf etkileşimler olarak sınıflandırır; bağ türünü maddenin makroskobik özellikleriyle ilişkilendirir.',
            objectives: [
              'Metal-ametal arasında iyonik, ametal-ametal arasında kovalent bağ oluşumunu göstermek',
              'Hidrojen bağının (F, O, N) kaynama noktasına etkisini açıklamak',
            ],
            intro: 'Sofra tuzunun sert bir kristal, suyun oda sıcaklığında sıvı ve oksijenin gaz olmasının tek nedeni atomlar ve moleküller arasındaki bağ türleridir.',
            prerequisites: ['Değerlik elektron sayısı', 'Metal ve ametal sınıflandırması'],
            detailedExplanation: [
              'Güçlü etkileşimler (kimyasal bağlar): İyonik bağ (elektron alışverişi, metal + ametal, örn. NaCl), Kovalent bağ (elektron ortaklaşması, ametal + ametal, örn. H₂O, CO₂), Metalik bağ (metal katyonları ile elektron denizi).',
              'Aynı ametaller arası apolar kovalent (H₂, Cl₂), farklı ametaller arası polar kovalent (HCl, H₂O) bağ oluşur.',
              'Zayıf etkileşimler (fiziksel bağlar): Hâl değişimlerini ve çözünürlüğü belirler. Hidrojen bağı, H atomunun doğrudan F, O veya N atomuna bağlı olduğu moleküller arasında (H₂O, NH₃, HF) görülür ve kaynama noktasını belirgin biçimde yükseltir.',
            ],
            stepByStep: [
              { step: '1. Element türlerini belirle', explanation: 'Metal+Ametal → İyonik; Ametal+Ametal → Kovalent.' },
              { step: '2. Molekül içi vs. moleküller arası ayır', explanation: 'Kimyasal tepkimede güçlü, hâl değişiminde zayıf bağ kopar.' },
            ],
            dailyLifeExamples: ['Suyun hidrojen bağı sayesinde oda sıcaklığında sıvı kalması', 'Tuzun suda çözünerek elektriği iletmesi'],
            visualSummary: 'Bağ enerjisi > 40 kJ/mol ise genellikle güçlü (kimyasal), < 40 kJ/mol ise zayıf (fiziksel) etkileşimdir.',
            labType: 'chemistry-periodic',
            diagramTitle: 'Kimyasal Etkileşim Sınıflandırması',
            diagramNodes: [
              { label: 'İyonik Bağ', detail: 'Elektron alışverişi (NaCl, MgO)', relation: 'Güçlü' },
              { label: 'Kovalent Bağ', detail: 'Elektron ortaklaşması (H₂O, CH₄)', relation: 'Güçlü' },
              { label: 'Metalik Bağ', detail: 'Elektron denizi (Fe, Cu)', relation: 'Güçlü' },
              { label: 'Zayıf Etkileşim', detail: 'Hidrojen bağı (F,O,N), Dipol, London', relation: 'Fiziksel' },
            ],
            solvedExamples: [
              {
                title: 'Örnek 1: Bağ Türü Belirleme',
                problem: 'MgCl₂, O₂ ve HF bileşik/moleküllerindeki güçlü etkileşim türlerini yazınız.',
                steps: ['Mg metal, Cl ametal → İyonik bağ.', 'O₂ aynı ametal → Apolar kovalent bağ.', 'H ve F farklı ametal → Polar kovalent bağ.'],
                answer: 'İyonik, apolar kovalent, polar kovalent',
              },
            ],
            commonMistakes: [
              { mistake: 'Suyun kaynamasında O–H kovalent bağlarının koptuğunu sanmak', correction: 'Kaynama fizikseldir; H₂O molekülleri arasındaki hidrojen bağları kopar.' },
            ],
            summary: ['Metal+Ametal: İyonik; Ametal+Ametal: Kovalent.', 'F, O, N ile doğrudan bağlı H varsa hidrojen bağı oluşur.', 'London kuvvetleri tüm moleküllerde bulunur.'],
            keyFacts: [
              { term: 'Hidrojen Bağı Şartı', value: 'H — (F, O, N)' },
              { term: 'İyonik İletkenlik', value: 'Katı hâlde iletmez, sıvı/sulu hâlde iletir' },
              { term: 'Benzer Benzeri Çözer', value: 'Polar → Polarda, Apolar → Apolarda' },
            ],
            checkQuestions: [
              { prompt: 'CO₂ molekülünde atomlar arası bağ polar mıdır apolar mıdır?', answer: 'Polar kovalent', hint: 'C ve O farklı ametallerdir (molekülün geneli simetrik olduğundan apolardır).' },
            ],
          }),
        ],
      },
      {
        id: 'kim-u3',
        subjectId: 'kimya',
        order: 3,
        kindLabel: 'Tema',
        title: 'Sürdürülebilirlik',
        description: 'Nanoparçacıklar, metal nanoparçacıkların etkileri, yeşil kimya ve ekolojik sürdürülebilirlik.',
        recommendedWeeks: 8,
        topics: [
          makeTopic({
            id: 'kim-surdurulebilirlik',
            unitId: 'kim-u3',
            order: 1,
            title: 'Nanoparçacıklar ve Yeşil Kimya',
            curriculumPlace: 'Kimya · 3. Tema: Sürdürülebilirlik · Konu 1',
            subtopics: ['1–100 nm ölçeği ve nanoparçacıklar', 'Yüzey alanı / hacim oranı', 'Yeşil kimyanın temel ilkeleri', 'Su ayak izi, karbon ayak izi ve geri dönüşüm'],
            outcomeCode: 'KİM.9.3.1',
            outcomeText: 'Nanoparçacıkların çevreye etkilerini ve yeşil kimya uygulamalarının sürdürülebilirliğe katkısını değerlendirir.',
            objectives: [
              'Nanometre ölçeğinin (1 nm = 10⁻⁹ m) madde özelliklerini nasıl değiştirdiğini açıklamak',
              'Atık önleme, enerji verimliliği ve yenilenebilir ham madde ilkelerini günlük hayata bağlamak',
            ],
            intro: 'Maarif Modeli’nin yenilikçi teması Sürdürülebilirlik, kimyanın yalnızca üretim değil doğayı koruma bilimi olduğunu gösterir.',
            prerequisites: ['Bilimsel gösterim (10⁻⁹)', 'Geri dönüşüm kavramı'],
            detailedExplanation: [
              'Nanoparçacıklar en az bir boyutu 1–100 nanometre (1 nm = 10⁻⁹ m) aralığında olan yapılardır. Boyut küçüldükçe yüzey alanı / hacim oranı hızla artar ve maddenin rengi, iletkenliği veya tepkime hızı değişebilir.',
              'Yeşil kimya; atık oluştuktan sonra temizlemek yerine baştan atık oluşumunu önlemeyi, zehirsiz çözücüler kullanmayı, atom ekonomisini ve yenilenebilir kaynakları hedefler.',
            ],
            stepByStep: [
              { step: '1. Ölçeği karşılaştır', explanation: '1 nm = 10⁻⁹ m (bir saç telinin yaklaşık yüz binde biri).' },
              { step: '2. Yaşam döngüsü analizi yap', explanation: 'Ham madde → üretim → kullanım → geri dönüşüm etkisini değerlendir.' },
            ],
            dailyLifeExamples: ['Kendini temizleyen nano kaplama camlar', 'Güneş kremlerindeki TiO₂/ZnO nanoparçacıkları', 'Biyobozunur ambalajlar'],
            visualSummary: 'Boyut ↓ (nano ölçek) ⇒ Yüzey alanı/hacim ↑ ⇒ Yüksek etkinlik (ama ekosistem riski izlenmeli).',
            labType: 'chemistry-periodic',
            diagramTitle: 'Yeşil Kimya Döngüsü',
            diagramNodes: [
              { label: 'Atık Önleme', detail: 'Kirliliği kaynağında azalt', relation: '→' },
              { label: 'Atom Ekonomisi', detail: 'Tepkime girenlerini maksimum ürüne çevir', relation: '→' },
              { label: 'Güvenli Çözücü', detail: 'Toksik kimyasalları ikame et', relation: '→' },
              { label: 'Biyobozunurluk', detail: 'Doğada zararsız parçalanma', relation: 'Sürdürülebilir' },
            ],
            solvedExamples: [
              {
                title: 'Örnek 1: Ölçek Dönüşümü',
                problem: 'Çapı 50 nm olan bir gümüş nanoparçacığın çapı kaç metredir?',
                steps: ['1 nm = 10⁻⁹ m.', '50 nm = 50 × 10⁻⁹ m = 5 × 10⁻⁸ m.'],
                answer: '5 × 10⁻⁸ m',
              },
            ],
            commonMistakes: [
              { mistake: 'Tüm nanoparçacıkların tamamen zararsız olduğunu düşünmek', correction: 'Yüksek reaktiflikleri nedeniyle su ekosistemlerine karışmaları biyolojik risk oluşturabilir.' },
            ],
            summary: ['1 nm = 10⁻⁹ m.', 'Nano ölçekte yüzey alanı / hacim oranı dramatik biçimde artar.', 'Yeşil kimya kirliliği oluşmadan önler.'],
            keyFacts: [
              { term: 'Nano Aralık', value: '1 – 100 nm (1 nm = 10⁻⁹ m)' },
              { term: 'Atom Ekonomisi', value: 'İstenen ürün kütlesi / Toplam giren kütlesi' },
              { term: '3R İlkesi', value: 'Azalt · Yeniden Kullan · Geri Dönüştür' },
            ],
            checkQuestions: [
              { prompt: 'Bir küp daha küçük küplere bölündüğünde toplam yüzey alanı nasıl değişir?', answer: 'Artar', hint: 'Hacim sabit kalır, yeni kesit yüzeyleri eklenir.' },
            ],
          }),
        ],
      },
    ],
  },

  {
    id: 'biyoloji',
    name: 'Biyoloji',
    shortCode: 'BİY',
    category: 'zorunlu',
    weeklyHours: 2,
    accentHex: '#059669',
    surfaceTint: '#ECFDF5',
    description:
      'Maarif Modeli’nin 2 ana teması: Yaşam (bilimsel yöntem, canlıların ortak özellikleri, sınıflandırma ve biyoçeşitlilik) ve Organizasyon (hücre, organeller ve sistemler).',
    heroImage: '/src/assets/images/lab_cell_botany_1796570641256.jpg',
    source: SRC_TYMM,
    updatedAt: UPDATED,
    verificationStatus: 'Doğrulandı',
    units: [
      {
        id: 'biy-u1',
        subjectId: 'biyoloji',
        order: 1,
        kindLabel: 'Tema',
        title: 'Yaşam',
        description: 'Bilimin doğası, bilim etiği, canlıların ortak özellikleri, sınıflandırma ve biyoçeşitlilik.',
        recommendedWeeks: 16,
        topics: [
          makeTopic({
            id: 'biy-yasam-ortak-sinif',
            unitId: 'biy-u1',
            order: 1,
            title: 'Canlıların Ortak Özellikleri ve Sınıflandırma',
            curriculumPlace: 'Biyoloji · 1. Tema: Yaşam · Konu 1',
            subtopics: ['Bilimsel araştırma basamakları ve etik', 'Hücresel yapı, metabolizma, homeostazi', 'İkili adlandırma (Binomial)', 'Üç üst âlem (Bakteri, Arke, Ökaryot) ve 6 âlem', 'Türkiye’nin biyoçeşitliliği'],
            outcomeCode: 'BİY.9.1.2',
            outcomeText: 'Canlıların ortak özelliklerini ve güncel sınıflandırma basamaklarını kanıtlara dayalı olarak analiz eder.',
            objectives: [
              'Anabolizma (yapım) ve katabolizma (yıkım) süreçlerini metabolizma altında açıklamak',
              'Türden âleme sınıflandırma basamaklarını ve ikili adlandırmayı doğru okumak',
            ],
            intro: 'Tek hücreli bir bakteriden dev bir çınar ağacına kadar tüm canlılar ortak biyolojik ilkeleri paylaşır.',
            prerequisites: ['Hücre ve çevre kavramı'],
            detailedExplanation: [
              'Tüm canlılarda ortak olan başlıca özellikler: Hücresel yapı, beslenme, solunum/ATP üretimi, metabolizma (anabolizma + katabolizma), homeostazi (iç denge), boşaltım, uyarılara tepki, adaptasyon, organizasyon, büyüme-gelişme ve üreme (türün devamı için).',
              'Sınıflandırma basamakları (küçükten büyüğe): Tür → Cins → Aile (Familya) → Takım → Sınıf → Şube → Âlem (Türkiye Cumhuriyeti A Takımı Sahada Şut Attı).',
              'İkili adlandırmada (örn. Pinus nigra — Karaçam) ilk sözcük cins adını (büyük harfle), ikinci sözcük tanımlayıcı adı (küçük harfle) verir. Akrabalık için ilk sözcüğe (cins) bakılır!',
            ],
            stepByStep: [
              { step: '1. Türden âleme değişimi hatırla', explanation: 'Birey sayısı ve çeşitlilik artar; ortak özellik ve protein benzerliği azalır.' },
              { step: '2. İkili adlandırmada cins adına bak', explanation: 'Pinus nigra ile Pinus sylvestris aynı cinstir (yakın akraba).' },
            ],
            dailyLifeExamples: ['Terleyerek vücut sıcaklığının 36,5°C’de tutulması (homeostazi)', 'Kaktüs yapraklarının diken şeklini alması (adaptasyon)'],
            visualSummary: 'Tür → Cins → Aile → Takım → Sınıf → Şube → Âlem yönünde ortak özellik azalır, çeşitlilik artar.',
            labType: 'biology-cell',
            diagramTitle: 'Taksonomik Hiyerarşi',
            diagramNodes: [
              { label: 'Tür', detail: 'Çiftleşince verimli döl veren bireyler', relation: '⊂' },
              { label: 'Cins & Aile', detail: 'İlk ad cinsi belirler (Felis leo)', relation: '⊂' },
              { label: 'Takım & Sınıf', detail: 'Örn. Etçiller / Memeliler', relation: '⊂' },
              { label: 'Şube & Âlem', detail: 'En geniş çeşitlilik düzeyi', relation: 'Üst Âlem' },
            ],
            solvedExamples: [
              {
                title: 'Örnek 1: İkili Adlandırma',
                problem: 'I. Morus alba, II. Populus alba, III. Morus nigra türlerinden hangileri daha yakın akrabadır?',
                steps: ['İlk kelime cins adıdır: I ve III "Morus" (dut) cinsindendir.', '"alba" yalnızca renk tanımlayıcısıdır (beyaz).'],
                answer: 'I ve III (Morus alba ve Morus nigra)',
              },
            ],
            commonMistakes: [
              { mistake: 'İkinci kelimesi aynı olan türleri yakın akraba sanmak', correction: 'Akrabalığı ilk kelime (cins adı) belirler.' },
              { mistake: 'Üremeyi bireyin yaşamı için zorunlu sanmak', correction: 'Üreme bireyin değil türün devamı için zorunludur.' },
            ],
            summary: ['Homeostazi kararlı iç dengedir.', 'Üreme türün devamı içindir.', 'Akrabalık cins adına bakılarak belirlenir.'],
            keyFacts: [
              { term: 'Metabolizma', value: 'Anabolizma (yapım) + Katabolizma (yıkım)' },
              { term: 'Homeostazi', value: 'Kararlı iç denge' },
              { term: 'İkili Ad', value: 'Cins adı + Tanımlayıcı ad' },
            ],
            checkQuestions: [
              { prompt: 'Aynı takımda bulunan iki canlı kesinlikle aynı sınıfta mıdır?', answer: 'Evet', hint: 'Bir basamakta ortak olanlar üstteki tüm basamaklarda ortaktır.' },
            ],
          }),
        ],
      },
      {
        id: 'biy-u2',
        subjectId: 'biyoloji',
        order: 2,
        kindLabel: 'Tema',
        title: 'Organizasyon',
        description: 'İnorganik ve organik bileşikler, hücre teorisi, organeller, madde geçişleri ve organizasyon basamakları.',
        recommendedWeeks: 20,
        topics: [
          makeTopic({
            id: 'biy-hucre-organeller',
            unitId: 'biy-u2',
            order: 1,
            title: 'Hücre Yapısı, Organeller ve Madde Geçişleri',
            curriculumPlace: 'Biyoloji · 2. Tema: Organizasyon · Konu 1',
            subtopics: ['Prokaryot ve ökaryot hücre farkları', 'Zarsız, tek zarlı ve çift zarlı organeller', 'Bitki ve hayvan hücresi karşılaştırması', 'Pasif taşıma (difüzyon, osmoz) ve aktif taşıma', 'Hücre → Doku → Organ → Sistem → Organizma'],
            outcomeCode: 'BİY.9.2.2',
            outcomeText: 'Hücrenin yapısal bileşenlerini, organel görevlerini ve zar üzerinden madde geçişlerini modellerle açıklar.',
            objectives: [
              'Ribozom, mitokondri, kloroplast, golgi, ER, lizozom ve koful görevlerini eşleştirmek',
              'ATP harcanan (aktif taşıma, endositoz, ekzositoz) ve harcanmayan (difüzyon, osmoz) geçişleri ayırmak',
            ],
            intro: 'Vücudumuzdaki yaklaşık 37 trilyon hücrenin her biri, enerji santralleri, paketleme tesisleri ve genetik yönetim merkezi bulunan mikroskobik bir şehirdir.',
            prerequisites: ['Canlıların hücresel yapısı'],
            detailedExplanation: [
              'Prokaryot hücrelerde (bakteri ve arkeler) zarla çevrili çekirdek ve zarlı organel yoktur; yalnızca ribozom bulunur. Ökaryot hücrelerde (protista, mantar, bitki, hayvan) çekirdek ve zarlı organeller vardır.',
              'Organeller zar sayısına göre: Zarsız (Ribozom — protein sentezi, Sentrozom — iğ iplikleri); Tek zarlı (ER, Golgi — paketleme/salgı, Lizozom — hücre içi sindirim, Koful, Peroksizom); Çift zarlı (Mitokondri — oksijenli solunum/ATP, Kloroplast — fotosentez).',
              'Pasif taşıma (difüzyon, kolaylaştırılmış difüzyon, osmoz) çok yoğundan az yoğuna gerçekleşir ve ATP harcanmaz. Aktif taşıma az yoğundan çok yoğuna doğru ATP ve enzim kullanılarak gerçekleşir.',
            ],
            stepByStep: [
              { step: '1. Molekül büyüklüğüne bak', explanation: 'Zardan geçebilen küçük molekül → Pasif veya aktif taşıma; büyük molekül → Endositoz/Ekzositoz.' },
              { step: '2. Yoğunluk yönünü kontrol et', explanation: 'Çok → Az: ATP harcanmaz. Az → Çok: ATP harcanır.' },
            ],
            dailyLifeExamples: ['Tuzlanan salatalığın su bırakması (plazmoliz/osmoz)', 'Parfüm kokusunun odaya yayılması (difüzyon)'],
            visualSummary: 'Aşağıdaki etkileşimli Hücre Laboratuvarında organellere tıklayarak zar yapısını, görevini ve bitki/hayvan farkını incele.',
            labType: 'biology-cell',
            diagramTitle: 'Organel Zar Sınıflandırması',
            diagramNodes: [
              { label: 'Zarsız', detail: 'Ribozom, Sentrozom', relation: 'Prokaryotta yalnız ribozom' },
              { label: 'Tek Zarlı', detail: 'ER, Golgi, Lizozom, Koful, Peroksizom', relation: 'Sadece ökaryot' },
              { label: 'Çift Zarlı', detail: 'Mitokondri, Kloroplast (kendi DNA’sı var)', relation: 'Enerji dönüşümü' },
            ],
            solvedExamples: [
              {
                title: 'Örnek 1: Osmoz ve Ortamlar',
                problem: 'Bir bitki hücresi kendisinden daha yoğun (hipertonik) tuzlu suya konulduğunda ne gözlenir?',
                steps: ['Su, hücre içinden dış ortama osmozla çıkar.', 'Hücre büzülür (plazmoliz); merkezi koful küçülür; hücre çeperi ile zar arası mesafe artar.'],
                answer: 'Plazmoliz (su kaybedip büzülme)',
              },
            ],
            commonMistakes: [
              { mistake: 'Bitki hücrelerinin hipertonik ortamda patladığını (hemoliz) sanmak', correction: 'Bitki hücreleri selüloz çeper sayesinde hipotonik ortamda bile patlamaz, turgor hâline geçer.' },
            ],
            summary: ['Ribozom tüm canlı hücrelerde ortaktır.', 'Mitokondri ve kloroplast çift zarlıdır ve kendi DNA/RNA/ribozomlarına sahiptir.', 'Osmoz suyun yarı geçirgen zardan difüzyonudur.'],
            keyFacts: [
              { term: 'Protein Sentezi', value: 'Ribozom (zarsız, evrensel)' },
              { term: 'Oksijenli Solunum', value: 'Mitokondri (çift zarlı)' },
              { term: 'Fotosentez', value: 'Kloroplast (çift zarlı)' },
              { term: 'Salgı & Paketleme', value: 'Golgi aygıtı (tek zarlı)' },
            ],
            checkQuestions: [
              { prompt: 'Prokaryot bir bakteride hangi organel kesinlikle bulunur?', answer: 'Ribozom', hint: 'Zarsız ve protein sentezi yapan organel.' },
            ],
          }),
        ],
      },
    ],
  },
];
