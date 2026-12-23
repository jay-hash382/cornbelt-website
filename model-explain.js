(() => {
  'use strict';
  const transformer = document.getElementById('transformer-model');
  const cubist = document.getElementById('cubist-model');
  const step = (title, kind, content) =>
    `<article class="model-step"><div><small>${kind}</small><h3>${title}</h3></div>${content}</article>`;
  const node = text => `<div class="model-node model-enter">${text}</div>`;
  const arrow = '<div class="model-arrow model-enter" aria-hidden="true">↓</div>';

  const comparisonDates = [
    ['3 月', '🌱', '萌芽', 25, '正常資訊'],
    ['5 月', '☁️', '雲干擾', 0, '受到干擾'],
    ['7 月', '🌽', '生長期', 50, '可能延續干擾'],
    ['10 月', '🌾', '成熟期', 25, '最後記憶'],
  ];
  transformer.innerHTML = step('注意力機制','',
    `<div class="sequence-grid">${comparisonDates.map(([month,icon,label],i)=>
      `<div class="sequence-tile model-enter ${i===1?'is-noisy':''}"><b>${month}</b><span aria-hidden="true">${icon}</span><small>${label}</small></div>`).join('')}</div>
    <div class="sequence-method"><h4>Transformer｜不同日期直接互相參考</h4>
      <div class="sequence-grid">${comparisonDates.map(([month,,,weight],i)=>
        `<div class="sequence-tile model-enter ${i===1?'is-noisy':''}"><span>${month}</span><strong>${weight}%</strong></div>`).join('')}</div>
      <svg class="sequence-attention" viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true">
        ${comparisonDates.map(([, , , weight], i) => weight
          ? `<line x1="${50+i*100}" y1="0" x2="200" y2="100" stroke-width="${weight*.28}"/>` : '').join('')}
      </svg>
      <div class="sequence-output model-enter">注意力權重</div>
      <p></p>
    </div>
    <div class="sequence-method"><h4>循環神經網路RNN｜依序傳遞記憶</h4>
      <div class="sequence-grid sequence-memory">${comparisonDates.map((entry,i)=>
        `<div class="sequence-memory-item model-enter"><div class="sequence-tile memory-${i}"><b>記憶 ${i+1}</b></div><small>${entry[4]}</small></div>`).join('')}</div>
      <p>若雲霧資料未被排除，5 月的干擾可能會隨記憶傳到後面的時間點，影響模型判斷。</p>
    </div>
    <p></p>`);
  
  const embeddingRows = [
    ['反射值', '', ['0.1','0.7','0.2']],
    ['時間', '', ['0.2','0.1','0.2']],
    ['感測器', '', ['0.1','0.0','0.1']],
    ['7 月特徵向量', '', ['0.4','0.8','0.5']],
  ];
  transformer.insertAdjacentHTML('afterbegin', step('特徵向量','',
    `<div class="model-embedding-intro">
        <p>以 7 月為例，模型將三種資訊分別轉換成向量，再逐項相加。這串數字能讓模型看懂 7 月在整段生長過程中的樣子。</p>
        <div class="model-embedding">${embeddingRows.map(([label,detail,values],i)=>`
          ${i===1||i===2?'<div class="embedding-symbol" aria-label="加">＋</div>':''}
          <div class="embedding-row model-enter"><div><strong>${label}</strong>${detail?`<small>${detail}</small>`:''}</div>
          <div class="embedding-vector" aria-label="[${values.join(', ')}]">${values.map(v=>`<span>${v}</span>`).join('')}</div></div>`).join('')}</div>
        <p></p>
      </div>`));
  const classificationExample = [
    ['玉米', '[2, 2, 1]', 3.2, '#338d68'],
    ['大豆', '[1, 0.5, 0.25]', 1.1, '#78a8c0'],
    ['休耕', '[−1, −0.5, 0.5]', -.8, '#bd935c'],
  ];
  const scoreSum = classificationExample.reduce((sum, row) => sum + Math.exp(row[2]), 0);
  const probability = score => (100 * Math.exp(score) / scoreSum).toFixed(2);
  transformer.insertAdjacentHTML('beforeend', step('如何分類？','',
    `<ol class="model-classification">
      <li><h4>取得特徵向量</h4>
        <p>自注意力層模型會為各有效日期分配權重，形成一個能代表不同月份在整段生長過程中的樣子的新特徵。</p>
        <p></p>
        <div class="table-scroll"><table><thead></thead><tbody>
          <tr><th>3 月</th><td>[0.3, 0.6, 0.3]</td></tr>
          <tr><th>5 月（雲）</th><td>排除</td></tr>
          <tr><th>7 月</th><td>[0.9, 1.0, 0.3]</td></tr>
          <tr><th>10 月</th><td>[0.6, 0.8, 0.6]</td></tr>
        </tbody></table></div>
        <div class="model-node model-enter">平均 3、7、10 月更新後的向量，得到農田特徵向量 x = [0.6, 0.8, 0.4]</div>
      </li>
      <li><h4>計算各作物的原始分數</h4>
        <p>將農田特徵與各類別的權重逐項相乘再加總</p>
        <div class="table-scroll"><table><thead><tr><th>類別</th><th>假設權重</th><th>原始分數</th></tr></thead><tbody>
          ${classificationExample.map(([name,weights,score])=>`<tr><th>${name}</th><td>${weights}</td><td>${score.toFixed(1)}</td></tr>`).join('')}
        </tbody></table></div>
        <div class="model-node model-enter">玉米分數 = 2 × 0.6 + 2 × 0.8 + 1 × 0.4 = <strong>3.2</strong></div>
      </li>
      <li><h4>用 Softmax 函數將分數轉換為機率</h4>
        <p>將分數轉換成介於 0 到 1 之間、總和為 1 的機率。</p>
        <div class="model-node model-enter">玉米機率 = e<sup>3.2</sup> ÷ (e<sup>3.2</sup> + e<sup>1.1</sup> + e<sup>−0.8</sup>) ≈ <strong>${probability(3.2)}%</strong></div>
        <div class="model-probabilities">${classificationExample.map(([name,,score,color])=>{
          const pct = probability(score);
          return `<div class="model-probability"><span>${name}</span><div class="model-probability-track" aria-hidden="true"><i style="width:${pct}%;background:${color}"></i></div><strong>${pct}%</strong></div>`;
        }).join('')}</div>
        <div class="sequence-output model-enter">分類結果 · 玉米田</div>
      </li>
    </ol>`));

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
        <p>會，如果把委員會數量設得太大（例如超過 20 甚至到 100），確實會發生過擬合。因此需要使用交叉驗證。</p>
        <p>我參考的研究 Johnson（2014）使用 10 折交叉驗證（全部資料隨機平分成 10 份），不過我查到如果在資料同時具備時間（年份）與空間（多個郡縣）的時候，會出現嚴重的資料洩漏。</p>
        <p><strong>舉例來說</strong>，假設 2020 年發生大乾旱影響相鄰的多個地區。若用隨機切分，模型在訓練時可能看過「A 郡 2020 年」的資料，進而輕易猜出「B 郡 2020 年」的數值，兩郡受到相似的天氣影響，驗證分數可能因此偏高（就像模型偷看了答案）。</p>
        <p>因此我們改用 LOYO 交叉驗證（Leave-One-Year-Out Cross-Validation）的方法，就能夠強迫模型面對未知年份，真實反映模型預測未來年度的能力。2017–2022 年每次留一整年，用其餘五年訓練，檢查模型在未見年份的表現。</p>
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
  const observer = new IntersectionObserver(entries => {
    entries.forEach(({target,isIntersecting}) => target.classList.toggle('model-playing',isIntersecting));
  });
  steps.forEach(panel => {
    panel.querySelectorAll('.model-enter').forEach((item,i) => {
      if (!item.style.getPropertyValue('--delay')) item.style.setProperty('--delay',`${Math.min(i,10)*85}ms`);
    });
    observer.observe(panel);
  });
  observer.observe(transformer.querySelector('.model-probabilities'));
})();
