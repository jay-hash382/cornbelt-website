(()=>{
"use strict";
const $=id=>document.getElementById(id);
const fmt=(x,n=2)=>Number(x).toLocaleString("en-US",{minimumFractionDigits:n,maximumFractionDigits:n});
const classData=[['6 月底 Transformer',72.61,81.30,96.97,.884,12174.75,1966.77,19.27],['7 月底 Transformer',80.74,91.81,96.70,.942,10751.94,543.96,5.33],['8 月底 Transformer',82.35,91.32,96.93,.940,10835.01,627.03,6.14],['7 月 ICDL',65.93,79.61,91.63,.852,11748.96,1540.98,15.10]];
$('classMaps').innerHTML = classData.map(([name], index) => {
  const asset = 'error-'+index+'.webp';
  return '<figure><figcaption>'+name+'</figcaption><img src="assets/'+asset+
    '" alt="'+name+' 玉米分類誤差空間分布" loading="lazy"></figure>';
}).join('');
const areaLabels = ['6 月底', '7 月底', '8 月底', '7 月 ICDL'];
const areaColors = ['#237674', '#267fa5', '#6353a9', '#cb7549'];
const zeroPosition = 0;
const signedArea = value => (value < 0 ? '−' : '+')+fmt(Math.abs(value));
$('classMetrics').innerHTML = classData.map((record, index) => {
  const length = 100*record[6]/2100;
  return '<div class="class-area-row"><span>'+areaLabels[index]+'</span>'+
    '<div class="countybar class-area-bar" style="--area-zero:'+zeroPosition+'%"><i style="background:'+areaColors[index]+
    ';margin-left:'+(zeroPosition+Math.min(0,length))+'%;width:'+Math.abs(length)+'%'+
    (length<0?';transform-origin:right':'')+'"></i></div>'+
    '<strong>'+signedArea(record[6])+' ha（'+signedArea(record[7])+'%）</strong></div>';
}).join('');
const monthly=[{m:2,n:700,r2:-.145,rmse:39.11,mae:32.42},{m:3,n:662,r2:-.156,rmse:39.83,mae:30.70},{m:4,n:632,r2:-.042,rmse:38.21,mae:30.39},{m:5,n:631,r2:-.166,rmse:40.41,mae:31.55},{m:6,n:629,r2:.360,rmse:29.99,mae:23.60},{m:7,n:628,r2:.439,rmse:28.09,mae:22.15},{m:8,n:628,r2:.738,rmse:19.19,mae:15.02},{m:9,n:621,r2:.762,rmse:18.37,mae:14.19},{m:10,n:620,r2:.784,rmse:17.51,mae:13.78}];
let metric='r2',selectedM=8;function monthRender(){document.querySelectorAll('#metricTabs button').forEach(b=>b.classList.toggle('active',b.dataset.metric===metric));const min=metric==='r2'?-.25:0,max=metric==='r2'?1:45,span=max-min,zero=(0-min)/span*100;
 $('monthChart').innerHTML=monthly.map((x,i)=>{let val=x[metric],p=(val-min)/span*100,bottom=Math.min(zero,p),height=Math.abs(p-zero);return '<button class="month-col '+(i===selectedM?'active':'')+'" data-month="'+i+'" aria-pressed="'+(i===selectedM)+'"><div class="month-plot"><i class="zero" style="bottom:'+zero+'%"></i><i class="stackbar '+(val<0?'neg':'')+'" style="bottom:'+bottom+'%;height:'+height+'%"></i></div><strong>'+val.toFixed(metric==='r2'?3:2)+'</strong><span>'+x.m+' 月</span></button>'}).join('');document.querySelectorAll('#monthChart button').forEach(b=>b.onclick=()=>{selectedM=+b.dataset.month;monthRender()});}
document.querySelectorAll('#metricTabs button').forEach(b=>b.onclick=()=>{metric=b.dataset.metric;monthRender()});monthRender();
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
