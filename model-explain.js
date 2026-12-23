(() => {
  'use strict';
  const transformer = document.getElementById('transformer-model');
  const cubist = document.getElementById('cubist-model');
  const observations = [
    ['5/05', '早季', '0.1041', '0.1619', 1],
    ['6/22', '生長期', '0.0711', '0.2197', 2],
    ['8/09', '旺盛期', '0.0289', '0.4157', 3],
  ];
  const step = (title, kind, content) =>
    `<article class="model-step"><div><small>${kind}</small><h3>${title}</h3></div>${content}</article>`;
  const node = text => `<div class="model-node model-enter">${text}</div>`;
  const arrow = '<div class="model-arrow model-enter" aria-hidden="true">↓</div>';

  const fieldLabels = ['5 月', '6 月', '8 月'];
  const y = value => 150 - value * 250;
  const xs = [65, 220, 375];
  const series = [
    ['農田 A', '#a9dc79', [.16, .22, .42], -9],
    ['農田 B', '#6fcbd9', [.35, .22, .27], 17],
  ];
  const fieldChart = `<figure class="model-figure"><svg class="model-svg" viewBox="0 0 440 190" role="img" aria-label="農田 A 的近紅外反射率為 0.16、0.22、0.42，農田 B 為 0.35、0.22、0.27">
    ${[.1,.2,.3,.4].map(v => `<line x1="45" x2="410" y1="${y(v)}" y2="${y(v)}"/><text x="38" y="${y(v)+4}" text-anchor="end">${v.toFixed(1)}</text>`).join('')}
    ${fieldLabels.map((m,i) => `<text x="${xs[i]}" y="174" text-anchor="middle">${m}</text>`).join('')}
    ${series.map(([name,color,values,offset]) => `<g style="color:${color}"><polyline class="model-draw" pathLength="1" points="${values.map((v,i)=>xs[i]+','+y(v)).join(' ')}"/>${values.map((v,i)=>`<g class="model-enter"><circle cx="${xs[i]}" cy="${y(v)}" r="4"/><text x="${xs[i]}" y="${y(v)+offset}" text-anchor="middle">${v.toFixed(2)}</text></g>`).join('')}</g>`).join('')}
    </svg><figcaption>近紅外反射率（無因次） · <b class="model-field-a">農田 A</b> · <b class="model-field-b">農田 B</b></figcaption></figure>`;

  transformer.innerHTML = [
    step('衛星在三個日期看見什麼？','真實 Landsat 觀測 · 生長階段為示意',
      `<div class="model-grid three">${observations.map(([date,stage,red,nir,size])=>`
      <div class="model-card model-enter"><div class="model-sprout stage-${size}" aria-hidden="true"><i></i><i></i><i></i></div>
      <h4>2023/${date} · ${stage}</h4><dl class="model-observation"><dt>紅光</dt><dd>${red}</dd><dt>近紅外</dt><dd>${nir}</dd></dl></div>`).join('')}</div>
      <p>三筆資料來自同一個 30 m 像元，反射率無因次。在這個像元中，近紅外反射率上升而紅光下降。</p>`),
    step('把一次觀測變成特徵向量','概念圖',
      `<div class="model-grid two"><div class="model-flow">${node('紅光 0.0711 ＋ 近紅外 0.2197')}${node('2023/6/22 ＋ Landsat')}</div>
      <div class="model-flow">${node('波段轉為模型特徵')}${arrow}${node('加入時間與感測器資訊 → 觀測特徵向量')}</div></div>
      <p>向量是一組有固定順序的數字。模型藉此比較不同日期的觀測，也知道觀測何時取得、來自哪種感測器。</p>`),
    step('決策樹與 Transformer 如何看待生長過程？','假設農田 · 示意流程',
      fieldChart+`<p>兩塊田 6 月都是 <b>0.22</b>，從 5 月看到 8 月才會看出不同的生長曲線。</p>
      <div class="model-choices" role="group" aria-label="選擇示意農田">
        <button type="button" class="outline" data-field="A" aria-pressed="true">農田 A</button>
        <button type="button" class="outline" data-field="B" aria-pressed="false">農田 B</button>
      </div>
      <div class="model-grid two"><div class="model-card model-flow"><h4>傳統決策樹</h4>${node('8 月近紅外是否大於 0.35？')}${arrow}
        <div class="model-branches">${node('是 → A<br>再看 5–8 月是否持續上升')}${node('否 → B<br>再看 5–8 月是否下降')}</div>${arrow}${node('沿條件分支抵達作物類別')}</div>
      <div class="model-card model-flow"><h4>Transformer</h4>${node('5 月 ↔ 6 月 ↔ 8 月')}${arrow}${node('自注意力學習各日期該參考哪些觀測')}${arrow}${node('更新各日期特徵 → 整合後分類')}</div></div>
      <p class="model-field-result" aria-live="polite"></p>
      <p>決策樹也能使用多日期資料，例如比較 5 月與 8 月的變化。決策樹學習條件分支，Transformer 學習日期之間如何互相參考。</p>`),
    step('整合觀測後辨識作物','真實分類案例',
      `<div class="model-flow">${node('各日期觀測特徵')}${arrow}${node('整合整段生長時序')}${arrow}${node('<strong>玉米田</strong>')}</div>
      <p>研究的正式模型使用完整有效觀測。上方三筆真實反射率用來說明輸入的樣子。</p>`),
  ].join('');

  const loyoScores = [[2017,[-1.4218461548735961,-0.5719462229643804,-1.220983401239117,-0.988475692640765,0.026086384847122557,0.4559430960189247,0.6177414213719322,0.7158931343329814,0.6114416391975697]],[2018,[-0.1419409319850189,-0.2967276416405975,-0.31635162184057264,-0.4964236428856956,-0.043123332006199444,0.5041935028544597,0.670010055772519,0.7282464119904394,0.5579861327547012]],[2019,[-0.3303337827054049,-0.3978254509354773,-0.3850847226137144,-0.031635937498185385,-0.02102229232295305,0.20780441063731536,0.40251010447252444,0.556670001166646,0.5899734377264382]],[2020,[-0.07749227775047651,-0.3315258537999779,-0.47563016507012335,0.09167802090126709,0.1753328428091282,0.42119132911260704,0.6630824477409084,0.7087313108334783,0.6887925065033182]],[2021,[-0.03945355640031689,-0.3356932483770303,-0.25196476086379693,0.04907717590513805,0.35896835893088774,0.573761975435302,0.7304439698715173,0.7759068918520615,0.7779003059711483]],[2022,[0.01643781261920252,-0.042326819471193655,-0.12056730154263695,-0.03210390791403639,-0.0004190791868345922,0.5157450183123264,0.7095177965454261,0.7788013451964333,0.7915590161034345]]];
  const historic = [[58,112],[76,90],[88,132],[108,101],[133,79],[150,112],[168,80],[179,116],[196,72],[210,100]];
  function loyoChart() {
    const colors = ['#256399','#a0531d','#287751','#a63c48','#7350a0','#785749'];
    const x = i => 48 + 40*i;
    const y = r => 25 + (0.8-r)*85;
    const months = Array.from({length:9},(_,i)=>i+2);
    return `<div class="loyo-animated">
      <figure class="model-figure"><figcaption>各留出年度的預測 R²</figcaption>
        <svg class="model-svg" viewBox="0 0 390 255" role="img" aria-label="2017 至 2022 年的逐年留出 R² 折線圖">
          ${[-1.5,-1,-.5,0,.5].map(r=>`<line x1="48" x2="368" y1="${y(r)}" y2="${y(r)}"/><text x="40" y="${y(r)+4}" text-anchor="end">${r}</text>`).join('')}
          ${months.map((m,i)=>`<text x="${x(i)}" y="242" text-anchor="middle">${m} 月</text>`).join('')}
          ${loyoScores.map(([year,values],i)=>`<polyline class="model-draw" pathLength="1" style="color:${colors[i]}" points="${values.map((r,j)=>`${x(j)},${y(r)}`).join(' ')}"><title>${year}：${values.map((r,i)=>months[i]+' 月 ' +r.toFixed(2)).join('、')}</title></polyline>`).join('')}
        </svg>
        <ul class="loyo-key">${loyoScores.map(([year],i)=>`<li style="--year-color:${colors[i]}">${year}</li>`).join('')}</ul>
      </figure>

    </div>`;
  }
  function scatter(neighbors) {
    const [x,y] = [158,94];
    const highlighted = [5,6,7];
    return `<svg class="model-svg model-scatter" viewBox="0 0 280 176" role="img" aria-label="${neighbors?'以 NDVI 和地表溫度尋找鄰近歷史樣本':'歷史郡年沿 NDVI 與日間地表溫度兩個維度分布'}">
      <path class="model-axis" d="M35 20V144H251"/><text x="240" y="166" text-anchor="end">某期 NDVI →</text>
      <text x="44" y="20">某期日間 LST</text>
      ${neighbors ? highlighted.map(i=>`<line class="model-draw model-neighbor" pathLength="1" x1="${x}" y1="${y}" x2="${historic[i][0]}" y2="${historic[i][1]}"/>`).join('') : ''}
      ${historic.map(([px,py],i)=>`<circle class="model-enter ${neighbors&&highlighted.includes(i)?'model-near':''}" style="--delay:${i*65}ms" cx="${px}" cy="${py}" r="4.5"/>`).join('')}
      ${neighbors ? `<circle class="model-enter model-query" cx="${x}" cy="${y}" r="6"/><text x="${x-5}" y="${y-13}" text-anchor="end">待預測樣本</text>` : ''}
    </svg>`;
  }
  cubist.innerHTML = [
    step('用迴歸樹簡單理解 Cubist 哪裡不一樣？','',
      `<div class="model-tree-comparison model-grid two">${[
        ['傳統迴歸樹', '輸出固定值', ['130', '180'], '在同一葉節點，得到同一個預測值。', ''],
        ['Cubist', '輸出線性迴歸式', ['= 90 + 80 × NDVI', '= 350 − 0.55 × LST'], '同一規則內，特徵值不同，預測就會不同。', 'model-tree-cubist'],
      ].map(([name, kind, outputs, caption, theme]) => `
        <figure class="model-tree ${theme}">
          <div class="model-tree-heading"><h4>${name}</h4><span>${kind}</span></div>
          <div class="model-tree-root model-enter"><small>判斷條件</small><strong>NDVI ≥ 0.6？</strong></div>
          <svg class="model-tree-lines model-enter" viewBox="0 0 300 83" preserveAspectRatio="none" aria-hidden="true">
            <path d="M150 1V15 Q150 28 135 30L90 35Q75 37 75 51V81 M150 15Q150 28 165 30L210 35Q225 37 225 51V81"/>
            <circle cx="150" cy="15" r="3"/><circle cx="75" cy="79" r="3"/><circle cx="225" cy="79" r="3"/>
          </svg>
          <div class="model-tree-leaves">${outputs.map((output,i)=>`
            <div class="model-enter"><small>${i?'是 · NDVI ≥ 0.6':'否 · NDVI < 0.6'}</small><strong>${output}</strong></div>`).join('')}</div>
          <figcaption>${caption}</figcaption>
        </figure>`).join('')}</div>`),
    step('特徵空間與迴歸式變數的關係','',
      `<p class="model-rules-intro">假設我們用三個特徵（雨量、溫度、日照）來預測作物產量，假設訓練出來的兩條規則是：</p>
      <div class="model-grid two">
        <div class="model-card"><h4>規則 1｜乾旱區</h4>
          ${node('IF · 雨量 ≤ 300')}${node('THEN · 產量 = 1.2 + 0.05 × 雨量 − 0.1 × 溫度')}
          <p>「日照」被剔除了，因為在缺水時，日照再多也沒用，真正決定產量的是雨量和溫度。</p></div>
        <div class="model-card"><h4>規則 2｜濕潤區</h4>
          ${node('IF · 雨量 > 300')}${node('THEN · 產量 = 4.5 + 0.3 × 日照')}
          <p>在水分充足的區域，雨量多少不是太重要的因素了，所以「雨量」和「溫度」消失了，只剩下「日照」。</p></div>
      </div><p>實際用的是 NDVI 與日間 LST，每個委員模型最多一條規則。</p>`),
    step('委員會模型(committees)如何運作？','',
      `<div class="model-grid three">${node('實際單產 <strong>100</strong><br>模型 1 預測 <strong>90</strong>')}
      ${node('模型 2 學習前一輪的誤差<br>假設這次預測 <strong>110</strong>')}
      ${node('平均 (90 ＋ 110) ÷ 2<br><strong>100</strong>')}</div>
      <p>實際使用 5 個委員模型。</p>
      <div class="model-card model-overfit">
        <h4>這樣不會過擬合嗎？</h4>
        <p>會，如果把委員會數量設得太大(例如超過20甚至到100)，確實會發生過擬合。因此需要使用交叉驗證。</p>
        <p>我參考的研究 Johnson（2014）使用 10 折交叉驗證(全部資料隨機平分成 10 份)，不過我查到如果在資料同時具備時間（年份）與空間（多個郡縣）的時候，會出現嚴重的資料洩漏。ex：2020發生大乾旱影響相鄰的多個地區。若用隨機切分，模型在訓練時可能看過「A 郡 2020 年」的資料，進而輕易猜出「B 郡 2020 年」的數值，兩郡受到相似的天氣影響，驗證分數可能因此偏高。(模型能偷看答案的意思 )</p>
        <p>因此我們改用LOYO 交叉驗證（Leave-One-Year-Out Cross-Validation )的方法，就能夠強迫模型面對未知年份，真實反映模型預測未來年度的能力。</strong>。2017–2022 年每次留一整年，用其餘五年訓練，檢查模型在未見年份的表現。</p>
      </div>
      <details class="raw model-loyo">
        <summary>（LOYO）交叉驗證結果</summary>
        ${loyoChart()}
        <p></p>
      </details>`),
  ].join('');

  const steps = document.querySelectorAll('.model-step');
  const loyo = cubist.querySelector('.loyo-animated');
  const loyoObserver = new IntersectionObserver(entries => {
    entries.forEach(({isIntersecting}) => loyo.classList.toggle('loyo-playing',isIntersecting));
  });
  loyoObserver.observe(loyo);
  loyo.closest('details').addEventListener('toggle', event => {
    if (!event.currentTarget.open) loyo.classList.remove('loyo-playing');
  });
  const fieldResult = transformer.querySelector('.model-field-result');
  const fieldButtons = transformer.querySelectorAll('[data-field]');
  function selectField(name) {
    fieldButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.field === name)));
    fieldResult.textContent = name === 'A'
      ? '農田 A 的 8 月值是 0.42，決策樹走「是」的分支。Transformer 可整合 0.16 → 0.22 → 0.42 的上升時序。'
      : '農田 B 的 8 月值是 0.27，決策樹走「否」的分支。Transformer 可整合 0.35 → 0.22 → 0.27 的先降後升時序。';
  }
  fieldButtons.forEach(button => button.addEventListener('click', () => selectField(button.dataset.field)));
  selectField('A');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(({target,isIntersecting}) => target.classList.toggle('model-playing',isIntersecting));
  });
  steps.forEach(panel => {
    panel.querySelectorAll('.model-enter').forEach((item,i) => {
      if (!item.style.getPropertyValue('--delay')) item.style.setProperty('--delay',`${Math.min(i,10)*85}ms`);
    });
    observer.observe(panel);
  });
})();
