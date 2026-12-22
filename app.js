(()=>{
"use strict";
const $=id=>document.getElementById(id);
const fmt=(x,n=2)=>Number(x).toLocaleString("en-US",{minimumFractionDigits:n,maximumFractionDigits:n});
const f4=x=>(Math.abs(x)<.00005?0:x).toFixed(4);
function table(headers,rows){return '<div class="table-scroll"><table><thead><tr>'+headers.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'}
function mat(a,d=4){return '<div class="matrix" style="--cols:'+a[0].length+'">'+a.flat().map(x=>'<span>'+ (typeof x==='number'? Number(x.toFixed(d)).toFixed(d).replace(/\.0+$/,'').replace(/(\.\d*?)0+$/,'$1'):x)+'</span>').join('')+'</div>'}
function unit(label,a,d=4){return '<div class="matrix-unit"><b>'+label+'</b>'+mat(a,d)+'</div>'}
function matrixset(...things){return '<div class="matrix-set">'+things.join('')+'</div>'}
function stageHeading(title,description){return '<h3>'+title+'</h3><p class="explain">'+description+'</p>'}
function block(title,html){return '<div class="block"><h4>'+title+'</h4>'+html+'</div>'}
function bar(name,pct,label){return '<div class="bar-row"><span>'+name+'</span><div class="mini-bar"><i style="width:'+pct+'%"></i></div><strong>'+label+'</strong></div>'}
const dates=['5/05','6/22','8/09'], raw=[[.1041,.1619],[.0711,.2197],[.0289,.4157]], X=[[.682,-.881],[.022,-.303],[-.822,1.657]], Z=[[.4754,-.1722],[.1175,.1020],[.2666,1.6662]], q=[[.4754,-.0861],[.1175,.0510],[.2666,.8331]], k=[[.3893,-.1722],[.1685,.1020],[1.0997,1.6662]], v=[[.4754,.0655],[.1175,.1608],[.2666,1.7995]];
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
const softmax=a=>{let m=Math.max(...a),y=a.map(x=>Math.exp(x-m)),s=y.reduce((a,b)=>a+b,0);return y.map(x=>x/s)};
function att(q,k,v){let score=q.map(r=>k.map(s=>dot(r,s)/Math.sqrt(2)));let weights=score.map(softmax);let out=weights.map(r=>v[0].map((_,j)=>r.reduce((s,x,i)=>s+x*v[i][j],0)));return {score,weights,out}}
const h1=att(q,k,v),h2=att(Z,Z,Z),mha=h1.out.map((r,i)=>r.map((x,j)=>(x+h2.out[i][j])/2));let queryIndex=2,headIndex=0;
function attentionMarkup(){const A=headIndex?h2:h1;return '<div class="choice-row" aria-label="選擇注意力頭"><button class="'+(!headIndex?'active':'')+'" data-head="0">注意力頭 1</button><button class="'+(headIndex?'active':'')+'" data-head="1">注意力頭 2</button></div><b>選擇 Query 日期</b><div class="choice-row">'+dates.map((d,i)=>'<button data-query="'+i+'" class="'+(queryIndex===i?'active':'')+'">'+d+'</button>').join('')+'</div><div class="attention-grid"><div></div>'+dates.map(d=>'<div>'+d+'</div>').join('')+A.weights.map((r,i)=>'<div>'+dates[i]+'</div>'+r.map(p=>'<div class="cell '+(i===queryIndex?'selected':'')+'" style="background:rgba(200,233,140,'+(0.25+p*.75)+')">'+(p*100).toFixed(1)+'%</div>').join('')).join('')+'</div><p class="small-note">選中的列為 '+dates[queryIndex]+' 對各觀測日期的注意力。每列總和為 100%。</p>'+A.weights[queryIndex].map((p,i)=>bar(dates[i],p*100,(p*100).toFixed(1)+'%')).join('')}
const trSteps=['反射率','標準化','嵌入','Q、K、V','注意力','前饋與池化','分類'];
const trRender=[
()=>stageHeading('從三筆真實衛星觀測開始','同一個 30 m 像元，選取 2023 年的 Landsat 晴空觀測。實際模型使用完整 98 筆有效觀測。')+'<div class="lab-grid">'+block('觀測值（無因次）',table(['日期','B04 紅光','B05 近紅外'],raw.map((r,i)=>[dates[i],r[0].toFixed(4),r[1].toFixed(4)])))+block('看見生長的訊號',raw.map((r,i)=>'<h4>'+dates[i]+'</h4>'+bar('紅光',r[0]/.45*100,r[0].toFixed(4))+bar('近紅外',r[1]/.45*100,r[1].toFixed(4))).join('')+'<p class="small-note">近紅外反射率上升、紅光減少，是可用於辨識生長變化的訊號。</p>')+'</div>',
()=>stageHeading('反射率標準化 → 特徵向量','讓波段轉換成一致尺度。這裡的平均值與標準差是教學假設；原模型使用作者訓練統計值。')+'<div class="lab-grid">'+block('Z-score','<div class="formula">z = (反射率 − 平均值) ÷ 標準差</div>'+table(['參數','紅光','近紅外'],[['平均值','0.07','0.25'],['標準差','0.05','0.10']])+'<p>5/5 紅光：(0.1041−0.07)÷0.05 = 0.682</p>')+block('3 日期 × 2 波段',matrixset(unit('標準化 X',X,3))+'<p>每一列代表一個日期；每一欄代表一項特徵。</p>')+'</div>',
()=>stageHeading('特徵嵌入、時間與感測器編碼','同時告訴模型：光譜特徵是什麼、何時拍攝、由哪個感測器觀測。')+'<div class="lab-grid">'+block('三種嵌入','<p>光譜：X × W_E</p>'+matrixset(unit('W_E',[[1,.5],[.5,1]],1))+'<div class="formula">t = (年份 − 2022) + (DOY − 1) / 366</div>'+table(['日期','時間嵌入'],[['5/5','[0.134, 0.268]'],['6/22','[0.147, 0.294]'],['8/9','[0.160, 0.320]']])+'<p>Landsat 感測器向量：[0.1, 0.1]</p>')+block('相加後的 Z','<div class="formula">Z = E光譜 + E時間 + E感測器</div>'+matrixset(unit('Z',Z))+'<p class="small-note">此處為兩維、假設權重的示範。</p>')+'</div>',
()=>stageHeading('Query、Key、Value','同一特徵矩陣經三組不同權重投影，形成搜尋、比對、提供資訊的三種角色。')+matrixset(unit('W_Q',[[1,0],[0,.5]],1),unit('W_K',[[1,0],[.5,1]],1),unit('W_V',[[1,.5],[0,1]],1))+'<div class="formula">Q = ZW_Q　｜　K = ZW_K　｜　V = ZW_V</div>'+matrixset(unit('Q',q),unit('K',k),unit('V',v))+'<p class="small-note">三組權重皆為假設值。下一步由 Q 和 K 計算日期間的關係，再用 V 聚合資訊。</p>',
()=>stageHeading('自注意力與多頭注意力','選日期、切換注意力頭，觀察每個日期對其他日期的相對注意力。熱力圖為簡化示例的運算結果。')+'<div class="lab-grid">'+block('互動注意力熱力圖', '<div id="attentionContent">'+attentionMarkup()+'</div>')+block('將關聯轉成特徵','<div class="formula">A = Softmax(QKᵀ / √2)　<br>H = A × V</div>'+matrixset(unit('H₁',h1.out),unit('H₂',h2.out))+'<p>第二頭使用單位矩陣示範。兩頭拼接後由假設權重取平均。</p>'+matrixset(unit('多頭輸出 MHA',mha)))+'</div>',
()=>stageHeading('前饋網路與平均池化','保留原輸入並加入注意力資訊；將整段日期濃縮成一個像元的向量。')+'<div class="lab-grid">'+block('Add & Norm → Feed-Forward','<p>先相加：Z + MHA</p>'+matrixset(unit('殘差和',[[.7695,.4200],[.4037,.7533],[.5377,2.8930]]))+'<p>LayerNorm 後近似：</p>'+matrixset(unit('U',[[1,-1],[-1,1],[-1,1]],0))+'<p>ReLU、兩次矩陣投影、再次 Add & Norm。</p>')+block('平均池化','<div class="formula">三列特徵逐欄取平均</div>'+matrixset(unit('Y',[[1,-1],[-1,1],[-1,1]],0))+'<div class="formula">(1−1−1)/3　｜　(−1+1+1)/3</div><div class="hero-value" style="font-size:32px">[-0.3333, 0.3333]</div><p class="small-note">實際模型在跨感測器融合後使用遮罩平均池化，排除缺測時槽。</p>')+'</div>',
()=>stageHeading('從分類分數到作物類別','將單一像元的時序向量轉成分類分數，再用 Softmax 比較相對機率。')+'<div class="lab-grid">'+block('假設分類輸出層',matrixset(unit('P',[[-.3333,.3333]]),unit('分類權重',[[-3,1,0],[3,1,-3]],0))+'<div class="formula">Logits ≈ [2, 0, −1]</div><p>Softmax 後選最大機率的類別。</p>')+block('分類機率・教學示範',bar('玉米',84.38,'84.38%')+bar('大豆',11.42,'11.42%')+bar('其他',4.20,'4.20%')+'<div class="hero-value" style="font-size:39px">玉米田</div><p>本像元實際 Transformer 分類亦為玉米；上述機率並非原模型的實際輸出。</p>')+'</div><p><a class="primary" href="#cubist">進入單產預測</a></p>'
];

const features=window.FEATURES, ndvis=features.filter(x=>x.feature.startsWith('ndvi')), lsts=features.filter(x=>x.feature.startsWith('day_lst'));let featureDoy=217;
function featureMarkup(){let nd=ndvis.find(x=>+x.doy===featureDoy),ls=lsts.find(x=>+x.doy===featureDoy);
 return '<label>8 日期別 <select id="doySelect">'+ndvis.map(x=>'<option value="'+x.doy+'" '+(+x.doy===featureDoy?'selected':'')+'>DOY '+x.doy+' · '+x.start.slice(5)+' 至 '+x.end.slice(5)+'</option>').join('')+'</select></label>'+table(['特徵','原始值','模型輸入'],[['NDVI',fmt(nd.raw_value,6),fmt(nd.cubist_value,6)],['日間 LST（K）',ls?fmt(ls.raw_value,2):'排除',ls?fmt(ls.cubist_value,2):'排除']])+'<p class="small-note">'+((+nd.low_dip_corrected||ls&&+ls.low_dip_corrected)?'本期至少一項特徵符合低谷修正條件，與兩側觀測進行修正。':'本期納入特徵不需低谷修正。')+'</p>'}
const cuSteps=['網格對應','NDVI 計算','時序特徵','迴歸規則','委員模型與近鄰','預測結果'];
const cuRender=[
()=>stageHeading('玉米田遮罩與 MODIS 網格對應','MODIS NDVI 原生間距約 231.66 m。將 30 m 玉米分類對應到較粗網格，使用玉米純度 ≥ 90% 的位置。')+'<div class="lab-grid">'+block('空間解析度對應','<div class="pixel-demo"><div class="grid-demo">'+Array.from({length:64},(_,i)=>'<i '+(i===27?'class="mark"':'')+'></i>').join('')+'</div><div><div class="pixel-result">100%<br><small style="font-size:13px">玉米純度</small></div><p class="small-note">概念示意，非實際像元數量。</p></div></div>')+block('共同教學 MODIS 網格','<div class="formula">玉米純度 = 玉米面積 ÷ 網格面積 × 100%</div><p>h11v04，第 2162 列、第 1323 欄（從 0 起算）。</p><p><strong class="hero-value" style="font-size:34px">通過門檻</strong></p><p>CDL 與 Transformer 的玉米純度均為 100%。</p>')+'</div>',
()=>stageHeading('真實 MODIS 反射率 → NDVI','2023/08/05–08/12，DOY 217。紅光與近紅外原始整數依比例因子轉換。')+'<div class="lab-grid">'+block('MOD09Q1',table(['波段','原始整數','反射率'],[['Band 1 紅光','354','0.0354'],['Band 2 近紅外','3697','0.3697']])+'<p>縮放：原始整數 × 0.0001</p>')+block('代入植生指數','<div class="formula">NDVI = (NIR − Red)/(NIR + Red)<br>(0.3697−0.0354)/(0.3697+0.0354)</div><div class="hero-value">0.825228</div><p>與既有 Cubist 輸入值一致，該期未修正。</p>')+'</div>',
()=>stageHeading('NDVI、LST 時間序列 → 特徵向量','選擇任一期真實觀測，檢視原始與模型輸入值。8 月底模型共 46 項特徵。')+'<div class="lab-grid">'+block('互動觀測期別','<div id="featureContent">'+featureMarkup()+'</div><p>DOY 225 的 NDVI 低值修正為 (0.825228 + 0.869079)/2 = 0.847154。</p>')+block('模型輸入','<div class="phase-list"><div class="phase-card"><b>24</b>NDVI</div><div class="phase-card"><b>22</b>日間 LST（K）</div></div><div class="formula">X = [NDVI₄₉, LST₄₉, …,<br> NDVI₂₃₃, LST₂₃₃]</div><p>DOY 89、97 的日間 LST 在訓練與驗證中一致排除。</p>')+'</div>',
()=>stageHeading('Cubist 的迴歸方程','示範其中一個委員的線性迴歸規則。下方係數為教學假設，NDVI 與 LST 為真實資料。')+'<div class="lab-grid">'+block('真實特徵',table(['DOY 217','輸入'],[['NDVI','0.825228'],['日間 LST','301.96 K']]))+block('假設迴歸規則','<div class="formula">Ŷ₁ = 100 + 180 × NDVI − 0.25 × LST<br>= 100 + 148.54 − 75.49</div><div class="hero-value">173.05 <small style="font-size:16px">bu/ac</small></div><p>第一個委員模型的示範預測，不是完整模型輸出。</p>')+'</div>',
()=>stageHeading('Committees 與 Instances 修正','五個委員模型分別給出預測，再根據七個特徵相似的歷史郡年樣本進行修正。')+'<div class="lab-grid">'+block('五個委員（假設值）',[173.05,175,169,178,171].map((v,i)=>bar('委員 '+(i+1),v/200*100,fmt(v))).join('')+'<div class="formula">平均預測 = 173.21 bu/ac</div>')+block('近鄰修正（假設等權重）','<p>誤差 = 歷史實測 − 歷史預測</p>'+matrixset(unit('7 個鄰居誤差',[[-4,5,8,-1,3,2,1]],0))+'<div class="formula">平均修正量 = 14 ÷ 7 = +2<br>173.21 + 2 = 175.21</div><p>實際模型會考量特徵距離；並非尋找地理位置最近的七塊田。</p>')+'</div>',
()=>stageHeading('從衛星觀測走到單產','以同一共同教學位置，完成玉米田分類、網格對應與單產計算。')+'<div class="lab-grid">'+block('輸入與分類','<p>真實 HLS 觀測 → Transformer 教學計算</p><div class="hero-value" style="font-size:37px">玉米田</div><p>真實 MODIS 玉米純度 100% · 46 項真實特徵</p>')+block('簡化教學預測','<div class="hero-value">175.21 <small style="font-size:17px">bu/ac</small></div><p>約 11.00 t/ha</p><p class="insight">此為假設係數與近鄰誤差的教學輸出，並非該像元真實 Cubist 推論值。下一章呈現已完成的研究驗證。</p>')+'</div><p><a class="primary" href="#results">查看真實研究成果</a></p>'
];
function makeLab(prefix,labels,renderers){
 let index=0;
 const render=()=>{ $(prefix+'Tabs').innerHTML=labels.map((t,i)=>'<button data-step="'+i+'" class="'+(i===index?'active':'')+'" aria-pressed="'+(i===index)+'">'+t+'</button>').join('');$(prefix+'Tabs').querySelectorAll('button').forEach(b=>b.onclick=()=>{index=+b.dataset.step;render()});$(prefix+'Progress').style.width=((index+1)/labels.length*100)+'%';$(prefix+'Body').innerHTML=renderers[index]();$(prefix+'Count').textContent=(index+1)+' / '+labels.length;$(prefix+'Prev').disabled=index===0;$(prefix+'Next').disabled=index===labels.length-1;
 if(prefix==='tr'&&index===4) bindAttention(); if(prefix==='cu'&&index===2) bindFeatures();
 };
 $(prefix+'Prev').onclick=()=>{if(index>0){index--; render()}};$(prefix+'Next').onclick=()=>{if(index<labels.length-1){index++;render()}};render();
}
function bindAttention(){let e=$('attentionContent');e.querySelectorAll('button[data-query]').forEach(b=>b.onclick=()=>{queryIndex=+b.dataset.query;e.innerHTML=attentionMarkup();bindAttention()});e.querySelectorAll('button[data-head]').forEach(b=>b.onclick=()=>{headIndex=+b.dataset.head;e.innerHTML=attentionMarkup();bindAttention()})}
function bindFeatures(){$('doySelect').onchange=e=>{featureDoy=+e.target.value;$('featureContent').innerHTML=featureMarkup();bindFeatures()}}
makeLab('tr',trSteps,trRender);makeLab('cu',cuSteps,cuRender);

const classData=[['6 月底 Transformer',72.61,81.30,96.97,.884,12174.75,1966.77,19.27],['7 月底 Transformer',80.74,91.81,96.70,.942,10751.94,543.96,5.33],['8 月底 Transformer',82.35,91.32,96.93,.940,10835.01,627.03,6.14],['7 月 ICDL',65.93,79.61,91.63,.852,11748.96,1540.98,15.10]];
function classRender(i){let r=classData[i];document.querySelectorAll('#classTabs button').forEach((b,j)=>b.classList.toggle('active',i===j));$('classMap').src='assets/error-'+i+'.webp';$('classMap').alt=r[0]+' 玉米誤差空間分布';$('classMetrics').innerHTML=[['整體準確率',r[1].toFixed(2)+'%'],['玉米 F1-score',r[4].toFixed(3)],['Precision',r[2].toFixed(2)+'%'],['Recall',r[3].toFixed(2)+'%'],['預測玉米面積',fmt(r[5])+' ha'],['參考 CDL 玉米面積','10,207.98 ha']].map(x=>'<div class="metric-card"><span>'+x[0]+'</span><strong>'+x[1]+'</strong></div>').join('')+'<div class="metric-card wide"><span>相對 CDL 面積誤差（高估）</span><strong style="color:#b96843">+'+fmt(r[6])+' ha（+'+fmt(r[7])+'%）</strong></div>'}
document.querySelectorAll('#classTabs button').forEach(b=>b.onclick=()=>classRender(+b.dataset.index));classRender(0);
const monthly=[{m:2,n:700,r2:-.145,rmse:39.11,mae:32.42},{m:3,n:662,r2:-.156,rmse:39.83,mae:30.70},{m:4,n:632,r2:-.042,rmse:38.21,mae:30.39},{m:5,n:631,r2:-.166,rmse:40.41,mae:31.55},{m:6,n:629,r2:.360,rmse:29.99,mae:23.60},{m:7,n:628,r2:.439,rmse:28.09,mae:22.15},{m:8,n:628,r2:.738,rmse:19.19,mae:15.02},{m:9,n:621,r2:.762,rmse:18.37,mae:14.19},{m:10,n:620,r2:.784,rmse:17.51,mae:13.78}];
let metric='r2',selectedM=8;function monthRender(){document.querySelectorAll('#metricTabs button').forEach(b=>b.classList.toggle('active',b.dataset.metric===metric));const min=metric==='r2'?-.25:0,max=metric==='r2'?1:45,span=max-min,zero=(0-min)/span*100;
 $('monthChart').innerHTML=monthly.map((x,i)=>{let val=x[metric],p=(val-min)/span*100,bottom=Math.min(zero,p),height=Math.abs(p-zero);return '<button class="month-col '+(i===selectedM?'active':'')+'" data-month="'+i+'" aria-pressed="'+(i===selectedM)+'"><div class="month-plot"><i class="zero" style="bottom:'+zero+'%"></i><i class="stackbar '+(val<0?'neg':'')+'" style="bottom:'+bottom+'%;height:'+height+'%"></i></div><strong>'+val.toFixed(metric==='r2'?3:2)+'</strong><span>'+x.m+' 月</span></button>'}).join('');document.querySelectorAll('#monthChart button').forEach(b=>b.onclick=()=>{selectedM=+b.dataset.month;monthRender()});}
document.querySelectorAll('#metricTabs button').forEach(b=>b.onclick=()=>{metric=b.dataset.metric;monthRender()});monthRender();
const countyPeriods=[{"date":"2023-06-30","nass":195.3,"reduction":13.31,"reductionPct":24.15,"rows":[{"mask":"2022 CDL","yieldValue":140.2,"error":-55.1},{"mask":"2023 Transformer","yieldValue":153.51,"error":-41.79}]},{"date":"2023-07-31","nass":195.3,"reduction":43.91,"reductionPct":43.05,"rows":[{"mask":"2022 CDL","yieldValue":93.31,"error":-101.99},{"mask":"2023 Transformer","yieldValue":137.21,"error":-58.09}]},{"date":"2023-08-31","nass":195.3,"reduction":37.64,"reductionPct":72.2,"rows":[{"mask":"2022 CDL","yieldValue":143.17,"error":-52.13},{"mask":"2023 Transformer","yieldValue":180.81,"error":-14.49}]}];
const countyBounds=[121,777,1432];
let countyPeriod=2;
const signed=(v,n=2)=>(v<0?'−':v>0?'+':'')+fmt(Math.abs(v),n);
function countyRender(i){
 countyPeriod=i;
 const data=countyPeriods[i], [cdl,tr]=data.rows, delta=tr.yieldValue-cdl.yieldValue, month=Number(data.date.slice(5,7)), day=Number(data.date.slice(8));
 document.querySelectorAll('#countyTabs button').forEach((b,j)=>{b.classList.toggle('active',i===j);b.setAttribute('aria-pressed',i===j?'true':'false')});
 $('countyMapCaption').textContent='2023 年 '+month+' 月 '+day+' 日｜拖曳分隔線比較兩種遮罩';
 // Crop the supplied six-panel map by CSS; preserve original pixels and plot extent.
 const panelWidth=576,panelHeight=561;
 [$('wipeBase'),$('wipeTop')].forEach((layer,j)=>{const img=layer.querySelector('img');img.style.width=(2048/panelWidth*100)+'%';img.style.left=-(countyBounds[i]/panelWidth*100)+'%';img.style.top=-((j?719:90)/panelHeight*100)+'%';});
 $('wipeTop').setAttribute('aria-label','2023 年 '+month+' 月底 Transformer 玉米遮罩');
 $('countyBars').innerHTML=data.rows.map((r,j)=>'<div class="county-bar-label"><b>'+r.mask+' 遮罩</b><span>'+fmt(r.yieldValue)+' bu/ac</span></div><div class="countybar '+(j?'teal':'')+'"><i style="width:'+(r.yieldValue/200*100)+'%"></i><b title="USDA '+fmt(data.nass)+'"></b></div><div class="county-bar-error">誤差 '+signed(r.error)+' bu/ac（'+signed(r.error/data.nass*100)+'%）</div>').join('');
 $('countyImprovement').innerHTML='<span>Transformer 絕對誤差減少</span><strong>'+fmt(data.reductionPct)+'%</strong><b>'+fmt(data.reduction)+' bu/ac</b>';
 $('countyInsight').innerHTML='在同一預測截止日，<b>Transformer 較 2022 CDL 更接近 NASS</b>，但兩者皆低估實際單產。';
}
$('wipeSlider').oninput=e=>{const x=+e.target.value;$('wipeTop').style.clipPath='inset(0 0 0 '+x+'%)';$('wipeLine').style.left=x+'%'};
document.querySelectorAll('#countyTabs button').forEach(b=>b.onclick=()=>countyRender(+b.dataset.index));countyRender(2);

// Highlight the visible chapter in the navigation.
const chapterLinks = document.querySelectorAll('header nav a');
const chapterObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    chapterLinks.forEach(link => {
      link.classList.toggle('active', link.hash === '#' + entry.target.id);
    });
  });
}, {rootMargin: '-20% 0px -55% 0px'});
document.querySelectorAll('.chapter').forEach(chapter => chapterObserver.observe(chapter));

})();
