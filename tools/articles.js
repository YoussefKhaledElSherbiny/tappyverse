// Articles: /articles/<slug>/ and /ar/articles/<slug>/. Text lives in tools/articles/<slug>.en.md and .ar.md.
// To add one: write the two .md files, add an entry at the top of LIST, rebuild.
const fs = require('fs'), path = require('path');
const LIST = [
  { slug: 'mahjong-solitaire-dead-ends', game: 'mahjong', date: '2027-01-02',
    en: { h1: 'Why You Get Stuck in Mahjong Solitaire: 3,000 Boards Tested', title: 'Why You Get Stuck in Mahjong Solitaire (3,000 Tested)', desc: 'Even solvable Mahjong boards end in dead ends. In 3,000 Turtle deals, matching bottom tiles won 18.4% vs 57.9% when unblocking key stacks first.', short: '3,000 solvable Turtle boards tested: why bottom-first loses and what triples your win rate.' },
    ar: { h1: 'لماذا تتوقف في ماهجونغ سوليتير؟ اختبرنا 3,000 لوحة', title: 'لماذا تتوقف في ماهجونغ سوليتير؟ اختبار 3,000 لوحة', desc: 'حتى اللوحات القابلة للحل تنتهي أحيانًا بلا حركات. في 3,000 لوحة سلحفاة، فاز اللعب العشوائي 40.6% مقابل 57.9% عند فتح الأكوام أولًا.', short: 'اختبرنا 3,000 لوحة سلحفاة قابلة للحل: العادة التي ترفع الفوز لأكثر من 3 أضعاف.' } },
  { slug: 'block-puzzle-survival-strategy', game: 'block-puzzle', date: '2027-01-02',
    en: { h1: 'Why 8×8 Block Puzzle Games End: 3,000 Games Tested', title: 'Why 8×8 Block Puzzle Games End: 3,000 Games Tested', desc: 'Chasing fast clears averaged 19.4 pieces, while avoiding holes and saving 3×3 room averaged 170.7 pieces. See which shapes end the most games.', short: '3,000 games tested: the 4 shapes that cause most Game Overs and how to last 9× longer.' },
    ar: { h1: 'لماذا تنتهي لعبة البلوكات 8×8؟ اختبرنا 3,000 جولة', title: 'لماذا تنتهي لعبة البلوكات 8×8؟ اختبار 3,000 جولة', desc: 'مسح الصفوف بسرعة صمد 19.4 قطعة فقط، بينما حفظ مساحة 3×3 وتجنّب الثغرات صمد 170.7 قطعة. اعرف أكثر 4 قطع تُنهي اللعب.', short: 'اختبرنا 3,000 جولة: أكثر 4 قطع تُنهي اللعب وكيف تصمد 9 أضعاف المدة.' } },
  { slug: 'sudoku-minimum-clues', game: 'sudoku', date: '2027-01-02',
    en: { h1: 'How Many Clues Does a Sudoku Need? Why 17 Is the Minimum', title: 'Minimum Clues in Sudoku: Why 17 Is the Limit', desc: 'A 9×9 Sudoku needs at least 17 clues for one unique solution. See how clue counts compare across Easy, Medium, Hard and Expert puzzles.', short: 'Why 16 clues can never have one solution, and why fewer clues does not always mean harder.' },
    ar: { h1: 'كم رقمًا يحتاج لغز سودوكو؟ لماذا 17 هو الحد الأدنى', title: 'الحد الأدنى لأرقام سودوكو: لماذا 17 رقمًا؟', desc: 'يحتاج لغز سودوكو 9×9 إلى 17 رقمًا معطًى على الأقل لحل وحيد. تعرف على عدد الأرقام في مستويات سهل ومتوسط وصعب وخبير ولماذا لا تعني القلة صعوبة أكبر.', short: 'لماذا يستحيل وجود حل وحيد بـ16 رقمًا، ولماذا لا تعني قلة الأرقام صعوبة أكبر.' } },
  { slug: 'solitaire-odds-of-winning', game: 'solitaire', date: '2026-12-28',
    en: { h1: 'What Are the Odds of Winning Solitaire? We Tested 100,000 Deals', title: 'Odds of Winning Solitaire: 100,000 Deals Tested', desc: 'A careful player wins about 53% of Draw 1 games and 17% of Draw 3. See which habits cost the most wins, from 100,000 tested Solitaire deals.', short: 'What 100,000 deals say about Draw 1, Draw 3 and the habits that cost you wins.' },
    ar: { h1: 'ما فرص الفوز في سوليتير؟ اختبرنا 100,000 توزيعة', title: 'فرص الفوز في سوليتير: اختبار 100,000 توزيعة', desc: 'اللاعب الحذر يفوز في نحو 53% من ألعاب سحب 1 و17% من سحب 3. اعرف أي العادات تكلفك أكثر، من اختبار 100,000 توزيعة سوليتير.', short: 'ماذا تقول 100,000 توزيعة عن سحب 1 وسحب 3 والعادات التي تكلفك الفوز.' } },
  { slug: 'best-first-word', game: 'daily-word', date: '2026-12-28',
    en: { h1: 'The Best First Word for Five-Letter Word Games: 842 Words Tested', title: 'Best First Word for 5-Letter Word Games, Tested', desc: 'We tried 842 words and five popular openers as the first guess. TRACE came first; AUDIO and ADIEU did much worse. See the full results.', short: 'TRACE, CRATE or AUDIO? We tried them all against every answer.' },
    ar: { h1: 'أفضل كلمة أولى في كلمة اليوم: اختبرنا 842 كلمة', title: 'أفضل كلمة أولى في لعبة كلمة اليوم', desc: 'جربنا 842 كلمة وخمس كلمات بداية مشهورة كتخمين أول. جاءت TRACE في المركز الأول، وكانت AUDIO وADIEU أسوأ بكثير. إليك النتائج.', short: 'هل TRACE أم CRATE أم AUDIO؟ جربناها كلها أمام كل الإجابات.' } },
  { slug: 'is-every-freecell-game-winnable', game: 'freecell', date: '2026-12-28',
    en: { h1: 'Is Every FreeCell Game Winnable? We Solved All 32,000', title: 'Is Every FreeCell Game Winnable? All 32,000 Solved', desc: 'Of the 32,000 classic FreeCell games, 31,999 can be won. Only #11982 is impossible. See what happens with three, two or one free cell.', short: 'All 32,000 classic games checked. Only one cannot be won.' },
    ar: { h1: 'هل يمكن الفوز بكل لعبة فري سيل؟ حللنا الـ32,000 كلها', title: 'هل يمكن الفوز بكل لعبة فري سيل؟', desc: 'من بين 32,000 لعبة فري سيل كلاسيكية يمكن الفوز بـ31,999. اللعبة رقم 11982 وحدها مستحيلة. وماذا يحدث بثلاث خانات حرة أو أقل؟', short: 'فحصنا الألعاب الكلاسيكية الـ32,000 كلها. واحدة فقط لا يمكن الفوز بها.' } }
];
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const inline = s => esc(s).replace(/\\\*/g, '\u0001')
  .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, t, u) => { u = u.replace('https://tappyverse.me', ''); return u[0] === '/' ? `<a href="${u}">${t}</a>` : `<a href="${u}" target="_blank" rel="noopener">${t}</a>`; })
  .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/^\*(.+)\*$/, '<em>$1</em>').replace(/\u0001/g, '*');
const cells = r => r.replace(/^\||\|$/g, '').split('|').map(c => inline(c.trim()));
// A small Markdown subset: ## headings, paragraphs, lists, tables, bold, links, and *whole-paragraph* italics.
function render(md) {
  return md.replace(/\r/g, '').trim().split(/\n{2,}/).map(b => {
    const l = b.split('\n');
    if (b.startsWith('## ')) return `<h2>${inline(b.slice(3))}</h2>`;
    if (l[0][0] === '|') return `<div class="tbl"><table><thead><tr>${cells(l[0]).map(c => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${l.slice(2).map(r => `<tr>${cells(r).map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    if (/^\d+\. /.test(b)) return `<ol class="steps">${l.map(x => `<li>${inline(x.replace(/^\d+\. /, ''))}</li>`).join('')}</ol>`;
    if (/^- /.test(b)) return `<ul class="tips">${l.map(x => `<li>${inline(x.slice(2))}</li>`).join('')}</ul>`;
    return `<p>${inline(l.join(' '))}</p>`;
  }).join('\n');
}
LIST.forEach(a => ['en', 'ar'].forEach(k => { a[k].html = render(fs.readFileSync(path.join(__dirname, 'articles', `${a.slug}.${k}.md`), 'utf8')); }));
module.exports = LIST;
