const ALL_TAGS = [
      'a','abbr','address','area','article','aside','audio',
      'b','base','bdi','bdo','blockquote','body','br','button',
      'canvas','caption','cite','code','col','colgroup',
      'data','datalist','dd','del','details','dfn','dialog','div','dl','dt',
      'em','embed',
      'fieldset','figcaption','figure','footer','form',
      'h1','h2','h3','h4','h5','h6','head','header','hgroup','hr','html',
      'i','iframe','img','input','ins',
      'kbd',
      'label','legend','li','link',
      'main','map','mark','menu','meta','meter',
      'nav','noscript',
      'object','ol','optgroup','option','output',
      'p','picture','pre','progress',
      'q',
      'rp','rt','ruby',
      's','samp','script','search','section','select','small','source','span',
      'strong','style','sub','summary','sup',
      'table','tbody','td','template','textarea','tfoot','th','thead',
      'time','title','tr','track',
      'u','ul',
      'var','video',
      'wbr'
    ];

    const total = ALL_TAGS.length;
    const guessed = new Set();
    let done = false;
    let fbTimer;

    const numGuessedEl = document.getElementById('num-guessed');
    const numLeftEl    = document.getElementById('num-left');
    const numTotalEl   = document.getElementById('num-total');
    const progressEl   = document.getElementById('progress');
    const feedbackEl   = document.getElementById('feedback');
    const tagsGridEl   = document.getElementById('tags-grid');
    const tagsLabelEl  = document.getElementById('tags-label');
    const inputEl      = document.getElementById('tag-input');
    const btnGuess     = document.getElementById('btn-guess');
    const btnGiveUp    = document.getElementById('btn-giveup');

    numTotalEl.textContent = total;
    numLeftEl.textContent  = total;

    inputEl.addEventListener('keydown', e => {
      if (e.key === 'Enter') handleGuess();
    });

    function handleGuess() {
      if (done) return;
      const val = inputEl.value.trim().toLowerCase().replace(/^<|\/?>$/g, '');
      inputEl.value = '';
      if (!val) return;

      if (guessed.has(val)) {
        showFeedback('Already guessed <' + val + '>', 'dupe');
        return;
      }
      if (ALL_TAGS.includes(val)) {
        guessed.add(val);
        showFeedback('✓ <' + val + '> is correct!', 'correct');
        addChip(val, true, false);
        updateStats();
        if (guessed.size === total) finish();
      } else {
        showFeedback('<' + val + '> is not a standard HTML element', 'wrong');
      }
    }

    function addChip(tag, isGuessed, isRevealed) {
      const chip = document.createElement('span');
      chip.className = 'tag-chip' +
        (isGuessed  ? ' guessed'  : '') +
        (isRevealed ? ' revealed' : '');
      chip.textContent = '<' + tag + '>';
      chip.title = tag;
      tagsGridEl.appendChild(chip);
    }

    function showFeedback(msg, cls) {
      feedbackEl.textContent = msg;
      feedbackEl.className = 'feedback ' + cls;
      clearTimeout(fbTimer);
      fbTimer = setTimeout(() => {
        feedbackEl.textContent = '';
        feedbackEl.className = 'feedback';
      }, 2500);
    }

    function updateStats() {
      numGuessedEl.textContent = guessed.size;
      numLeftEl.textContent    = total - guessed.size;
      progressEl.style.width   = Math.round(guessed.size / total * 100) + '%';
    }

    function lockInput() {
      inputEl.disabled  = true;
      btnGuess.disabled = true;
      btnGiveUp.disabled = true;
    }

    function giveUp() {
      if (done) return;
      done = true;
      lockInput();
      showFeedback('', '');

      const remaining = ALL_TAGS.filter(t => !guessed.has(t)).sort();
      remaining.forEach(tag => addChip(tag, false, true));
      tagsLabelEl.textContent =
        guessed.size + ' guessed · ' + remaining.length + ' revealed';

      showResult();
    }

    function finish() {
      done = true;
      lockInput();
      showResult();
    }

    function showResult() {
      const pct = Math.round(guessed.size / total * 100);
      const msg =
        pct === 100 ? 'Flawless — you got every single one!' :
        pct >= 80   ? 'Excellent. You clearly know your HTML.' :
        pct >= 60   ? 'Solid effort. Some obscure ones in there.' :
        pct >= 40   ? 'Not bad — try again to beat your score.' :
                      'The spec is vast. Now you know what to study!';

      const banner = document.createElement('div');
      banner.className = 'result-banner';
      banner.innerHTML = `
        <div class="result-score">${guessed.size}/${total}</div>
        <div class="result-pct">${pct}%</div>
        <div class="result-msg">${msg}</div>
        <div class="play-again">
          <button class="btn btn-primary" onclick="location.reload()">Play again</button>
        </div>
      `;

      const tagsSection = document.querySelector('.tags-section');
      tagsSection.parentNode.insertBefore(banner, tagsSection);
    }

    inputEl.focus();