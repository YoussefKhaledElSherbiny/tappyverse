// Written guidance for the category pages, shown under the game list. Plain HTML; "~/" becomes "/" or "/ar/".
const en = {
  Cards: `
<h2>Which card game should you play first?</h2>
<ul>
<li><strong>New to solitaire:</strong> start with <a href="~/games/solitaire/">Klondike</a> on Draw 1. The rules take a minute to learn and most deals can be won.</li>
<li><strong>You like planning ahead:</strong> choose <a href="~/games/freecell/">FreeCell</a>. Every card is face up from the start, so a loss is almost never bad luck.</li>
<li><strong>You want a longer game:</strong> <a href="~/games/spider-solitaire/">Spider</a> uses two decks. Learn it with 1 suit, then move to 2 suits when you win regularly.</li>
<li><strong>You have five minutes:</strong> <a href="~/games/poker-grid/">Poker Grid</a> is one puzzle a day. You swap cards to make the best hands, and there is no betting.</li>
</ul>
<h2>Luck and skill in each game</h2>
<p>Klondike hides many cards, so luck matters and some deals cannot be solved at all. Spider sits in the middle: with 1 suit nearly every game can be won, while 4 suits is hard even for experienced players. FreeCell is close to pure skill, because nearly every deal has a solution if you can find it.</p>
<h2>Three habits that help in every solitaire game</h2>
<ol>
<li><strong>Turn over hidden cards first.</strong> A move that shows a new card is usually worth more than a tidy-looking one.</li>
<li><strong>Protect empty columns.</strong> An empty column is space to rearrange cards. Fill it only when you know what you will do next.</li>
<li><strong>Look before you deal.</strong> New cards from the stock cover your options, so check every column first.</li>
</ol>`,
  Puzzle: `
<h2>Find a puzzle that suits your mood</h2>
<ul>
<li><strong>Pure logic, no guessing:</strong> <a href="~/games/sudoku/">Sudoku</a>, <a href="~/games/sun-moon/">Sun &amp; Moon</a>, <a href="~/games/star-grid/">Star Grid</a> and <a href="~/games/hidden-pixels/">Hidden Pixels</a>. Each step can be worked out from what is already on the board.</li>
<li><strong>Relaxed and visual:</strong> <a href="~/games/mahjong/">Mahjong Solitaire</a>, <a href="~/games/tube-sort/">Tube Sort</a> and <a href="~/games/pipe-turn/">Pipe Turn</a>.</li>
<li><strong>Fewest moves wins:</strong> <a href="~/games/paint-spill/">Paint Spill</a>, <a href="~/games/glow-grid/">Glow Grid</a> and <a href="~/games/tile-shift/">Tile Shift</a>. Solving them is the first step, and solving them neatly is the real challenge.</li>
<li><strong>Words and numbers:</strong> <a href="~/games/daily-word/">Daily Word</a> and <a href="~/games/number-crunch/">Number Crunch</a>.</li>
<li><strong>No end point:</strong> <a href="~/games/block-puzzle/">Block Puzzle</a> continues until no piece fits, so it is about beating your own score.</li>
</ul>
<h2>What to do when you are stuck</h2>
<ol>
<li>Look for the most crowded row, column or area. The fewer spaces are left, the fewer answers are possible.</li>
<li>Ask what cannot go somewhere, not only what can. Ruling things out solves most logic puzzles.</li>
<li>In move-count puzzles, picture the finished board and work backwards from it.</li>
<li>Take a break. Your game is saved, and a fresh look often shows a move you had missed.</li>
</ol>`,
  Board: `
<h2>Which chess level should you choose?</h2>
<p>Start one level lower than you think you need, and move up after you win three games in a row. The Beginner level makes mistakes like a person who is still learning, so it is a good place to practise finishing a won game. The Master level looks several moves ahead and will usually punish a piece that is left without protection.</p>
<h2>What the pieces are worth</h2>
<p>These values help you decide whether a swap is fair. A pawn is 1, a knight 3, a bishop 3, a rook 5 and a queen 9. The king has no value, because losing it ends the game. Giving up a rook for a knight is usually a bad trade, unless it wins something bigger straight away.</p>
<h2>A simple plan for the first ten moves</h2>
<ol>
<li>Move a centre pawn two squares, so your bishop and queen can get out.</li>
<li>Bring out your knights and bishops before you move the same piece twice.</li>
<li>Castle early. It puts your king in a safer place and brings a rook into the game.</li>
<li>Keep the queen at home for a while. If she comes out too soon, she gets chased and you lose time.</li>
<li>Connect your rooks by clearing the pieces between them.</li>
</ol>
<h2>Ask this before every move</h2>
<p>“What did my opponent’s last move threaten?” Many beginner games are lost because a piece was left where it could be taken for free. Check every capture and every check on the board, for both sides, before you touch a piece.</p>
<h2>How a game can end in a draw</h2>
<ul>
<li><strong>Stalemate:</strong> the player to move is not in check but has no legal move. Watch for this when you are far ahead.</li>
<li><strong>Not enough pieces:</strong> for example, a king and one bishop cannot force checkmate against a lone king.</li>
<li><strong>Repetition:</strong> the same position appears three times.</li>
<li><strong>Fifty-move rule:</strong> fifty moves by each side pass with no capture and no pawn move.</li>
</ul>
<p>For openings, tactics and endgames in more detail, read the <a href="~/games/chess/guide/">full chess guide</a>. If you enjoy planning ahead without an opponent, <a href="~/games/freecell/">FreeCell</a> and <a href="~/games/star-grid/">Star Grid</a> use the same kind of thinking.</p>`
};
const ar = {
  Cards: `
<h2>بأي لعبة ورق تبدأ؟</h2>
<ul>
<li><strong>جديد على السوليتير:</strong> ابدأ مع <a href="~/games/solitaire/">كلوندايك</a> بسحب ورقة واحدة. تتعلم القواعد في دقيقة، ومعظم التوزيعات يمكن الفوز بها.</li>
<li><strong>تحب التخطيط:</strong> اختر <a href="~/games/freecell/">فري سيل</a>. كل الأوراق مكشوفة من البداية، فالخسارة نادرًا ما تكون بسبب الحظ.</li>
<li><strong>تريد لعبة أطول:</strong> يستخدم <a href="~/games/spider-solitaire/">سوليتير العنكبوت</a> مجموعتي ورق. تعلّمه بلون واحد ثم انتقل إلى لونين عندما تفوز بانتظام.</li>
<li><strong>لديك خمس دقائق:</strong> <a href="~/games/poker-grid/">شبكة البوكر</a> لغز واحد كل يوم. تبدّل الأوراق لتكوين أفضل الأيادي، بلا أي مراهنات.</li>
</ul>
<h2>الحظ والمهارة</h2>
<p>يخفي كلوندايك أوراقًا كثيرة، فللحظ دور وبعض التوزيعات لا حل لها. وسوليتير العنكبوت في المنتصف: بلون واحد يمكن الفوز بكل لعبة تقريبًا، أما بأربعة ألوان فهو صعب حتى على الخبراء. وفري سيل مهارة شبه خالصة، لأن لكل توزيعة تقريبًا حلًا إذا وجدته.</p>
<h2>ثلاث عادات تفيدك في كل ألعاب السوليتير</h2>
<ol>
<li><strong>اكشف الأوراق المخفية أولًا.</strong> الحركة التي تكشف ورقة جديدة أهم غالبًا من حركة ترتّب الشكل فقط.</li>
<li><strong>حافظ على الأعمدة الفارغة.</strong> العمود الفارغ مساحة لإعادة الترتيب، فلا تملأه إلا إذا عرفت خطوتك التالية.</li>
<li><strong>انظر قبل أن توزّع.</strong> الأوراق الجديدة تغطي خياراتك، فراجع كل عمود أولًا.</li>
</ol>`,
  Puzzle: `
<h2>اختر اللغز المناسب لمزاجك</h2>
<ul>
<li><strong>منطق خالص دون تخمين:</strong> <a href="~/games/sudoku/">سودوكو</a> و<a href="~/games/sun-moon/">شمس وقمر</a> و<a href="~/games/star-grid/">شبكة النجوم</a> و<a href="~/games/hidden-pixels/">البكسلات المخفية</a>. كل خطوة يمكن استنتاجها مما على اللوحة.</li>
<li><strong>هادئة وبصرية:</strong> <a href="~/games/mahjong/">ماهجونغ سوليتير</a> و<a href="~/games/tube-sort/">فرز الأنابيب</a> و<a href="~/games/pipe-turn/">أدر الأنابيب</a>.</li>
<li><strong>الأقل حركات هو الأفضل:</strong> <a href="~/games/paint-spill/">بقعة الألوان</a> و<a href="~/games/glow-grid/">شبكة الإضاءة</a> و<a href="~/games/tile-shift/">لغز الأرقام المنزلقة</a>.</li>
<li><strong>كلمات وأرقام:</strong> <a href="~/games/daily-word/">كلمة اليوم</a> و<a href="~/games/number-crunch/">تحدي الأرقام</a>.</li>
<li><strong>بلا نهاية محددة:</strong> تستمر <a href="~/games/block-puzzle/">لعبة البلوكات</a> حتى لا يبقى مكان لأي قطعة، فالهدف أن تتخطى نتيجتك السابقة.</li>
</ul>
<h2>ماذا تفعل عندما تتعثر؟</h2>
<ol>
<li>ابحث عن أكثر صف أو عمود أو منطقة امتلاءً. كلما قلّت الخانات الفارغة قلّت الاحتمالات.</li>
<li>اسأل عما لا يمكن وضعه هنا، لا عما يمكن فقط. الاستبعاد يحل معظم ألغاز المنطق.</li>
<li>في ألغاز عدد الحركات تخيّل اللوحة النهائية وفكّر من النهاية إلى البداية.</li>
<li>خذ استراحة. لعبتك محفوظة، والنظرة الجديدة تكشف غالبًا حركة فاتتك.</li>
</ol>`,
  Board: `
<h2>أي مستوى شطرنج تختار؟</h2>
<p>ابدأ بمستوى أقل مما تظن أنك تحتاجه، وانتقل إلى الأعلى بعد ثلاثة انتصارات متتالية. يخطئ مستوى المبتدئ مثل شخص ما زال يتعلم، فهو مناسب للتدرب على إنهاء مباراة رابحة. أما مستوى الأستاذ فيحسب عدة نقلات مقدمًا، وغالبًا ما يعاقبك على أي قطعة تتركها دون حماية.</p>
<h2>قيمة القطع</h2>
<p>تساعدك هذه القيم على معرفة إن كان التبادل عادلًا: البيدق 1، والحصان 3، والفيل 3، والرخ 5، والوزير 9. وليس للملك قيمة لأن خسارته تنهي المباراة. التضحية برخ مقابل حصان صفقة سيئة غالبًا، إلا إذا كسبت بها ما هو أكبر مباشرة.</p>
<h2>خطة بسيطة لأول عشر نقلات</h2>
<ol>
<li>حرّك بيدقًا من الوسط مربعين ليخرج الفيل والوزير.</li>
<li>أخرج الحصانين والفيلين قبل أن تحرك القطعة نفسها مرتين.</li>
<li>بيّت مبكرًا، فالتبييت يضع الملك في مكان أكثر أمانًا ويدخل الرخ إلى اللعب.</li>
<li>أبقِ الوزير في مكانه قليلًا، فخروجه المبكر يعرّضه للمطاردة ويضيّع وقتك.</li>
<li>اربط الرخين بإخلاء القطع التي بينهما.</li>
</ol>
<h2>اسأل نفسك قبل كل نقلة</h2>
<p>«ماذا تهدد نقلة خصمي الأخيرة؟» يخسر المبتدئون مباريات كثيرة لأن قطعة تُركت في مكان يمكن أخذها منه مجانًا. راجع كل أخذ وكل كش ممكن للطرفين قبل أن تلمس أي قطعة.</p>
<h2>كيف تنتهي المباراة بالتعادل؟</h2>
<ul>
<li><strong>الجمود:</strong> اللاعب صاحب الدور ليس في وضع كش لكنه لا يملك نقلة قانونية. انتبه لهذا عندما تكون متقدمًا بفارق كبير.</li>
<li><strong>قطع غير كافية:</strong> مثل ملك وفيل ضد ملك وحيد.</li>
<li><strong>التكرار:</strong> ظهور الوضع نفسه ثلاث مرات.</li>
<li><strong>قاعدة الخمسين نقلة:</strong> خمسون نقلة لكل طرف دون أخذ قطعة أو تحريك بيدق.</li>
</ul>
<p>لمعرفة المزيد عن الافتتاحيات والتكتيك والنهايات اقرأ <a href="~/games/chess/guide/">دليل الشطرنج الكامل</a>. وإذا كنت تحب التخطيط دون خصم فجرّب <a href="~/games/freecell/">فري سيل</a> أو <a href="~/games/star-grid/">شبكة النجوم</a>.</p>`
};
module.exports = (cat, isAr) => ((isAr ? ar : en)[cat] || '').replace(/"~\//g, isAr ? '"/ar/' : '"/');
