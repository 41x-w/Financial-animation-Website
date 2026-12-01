/* Alpha Trade · nine ML models on candlestick charts — shared scene engine.
   One file drives both pages: the Alpha Trade interactive (Cantonese, lang 'yue')
   and the portfolio study on the Financial Animation site (written Chinese, lang 'zh').
   Edit visuals, labels or layout here only. */
(function(){
const WORDS={yue:{zone:'模型眼中嘅買方區 / 賣方區',confirm:'等確認',go:'共振 → 入市',wait:'未一致 → 等'},zh:{zone:'模型判斷的買方區 / 賣方區',confirm:'待確認',go:'共振 → 入市',wait:'未一致 → 觀望'}};let W=WORDS.yue;
const ZH=D=>{const L=D.linear,G=D.logistic,K=D.knn,T=D.tree,lv=T.splits[0].t,vx=T.splits[1].t,F=D.forest,B=D.boost,ns=B.stages.length,V=D.svm,hs=D.kmeans.hist,sn=D.mlp.snaps;
 return[
  {desc:'價格由 A 點移動至 B 點。回歸線量化市場的運行方向與斜率，R² 則反映趨勢的穩定程度。',met:`R² ${L.r2} · 平均每支 K 線 +${L.slope} 點 · ${L.p0} → ${L.p1}`},
  {desc:'模型以 180 個價位學習升勢與跌勢之間的分界線。高點與低點持續墊高（HH、HL）並位於界線之上，視為上升結構；一旦跌穿並出現 LH、LL，結構即告轉變。',met:`分類準確率 ${pct(G.acc)} · 分界線由模型學習得出`},
  {desc:'買賣雙方的成交相互交錯。探測點每移至一個價位，模型便找出最接近的 7 筆成交，統計買方與賣方的比例，用以判斷雙方正在試探的合理價區。',met:`k = 7 · 90 筆模擬成交 · 連線為模型實際找到的 7 個鄰居`},
  {desc:'決策樹的第一次切割由模型自行選出一個價位：突破偏多，跌破偏空。第二次切割落在時間軸：確認位出現之前走勢缺乏規律，宜觀望等待。',met:`第一次切割：價格 ${lv} · 第二次切割：時間 ${vx} · 深度 3 準確率 ${pct(T.depths[2].acc)}`},
  {desc:'15 棵決策樹分別參考日線、1 小時與 5 分鐘的走勢，再以投票決定結果。僅當多數樹木指向同一方向時，訊號才成立。',met:`15 棵樹 · 特徵重要性：日線 ${pct(F.imp[0])}、1 小時 ${pct(F.imp[1])}、5 分鐘 ${pct(F.imp[2])}`},
  {desc:'每新增一棵樹，專門修正前面各樹的殘差。類比價格過度上升會回落、過度下跌會反彈，模型逐步修正，愈來愈貼近真實價格。',met:`150 棵樹 · 誤差由 ${pct(B.stages[0].err)} 降至 ${pct(B.stages[ns-1].err)}`},
  {desc:'SVM 在收市價與下影線之間尋找最闊的緩衝區，即為支持區。決定此區位置的，只有貼近邊界的少數點，稱為「支持向量」。',met:`支持向量：${V.sv.length} 個 · 其餘 ${V.X.length-V.sv.length} 點移除後不影響該區`},
  {desc:'按持倉時間與心目中的價格，K-Means 自行將參與者分為三群：短線、波段、長線。每一群各有其合理價；當三個價位不再一致，價格往往出現較大波動。',met:`${hs.length-1} 輪迭代後收斂 · 中心點位置全部由模型計算`},
  {desc:'以 50 個數據點訓練一個 128×128 的神經網絡。訓練愈久，界線愈貼合每一點，回測升至 100%；但以 400 筆新數據檢驗，準確率反而下降。可調參數與指標愈多，愈容易出現這種過度擬合。',met:`回測最高 ${pct(Math.max(...sn.map(s=>s.tr)))} · 實戰最高 ${pct(Math.max(...sn.map(s=>s.te)))}，最終降至 ${pct(sn[sn.length-1].te)}`}]};

const P=6.5,BG='#090c10',BULL='#2bd98a',BEAR='#ff5d6c',INK='#e8edf2',DIM='rgba(232,237,242,.38)',PROBE='#6cc4ff';
const FONT='"Noto Sans TC","PingFang HK",system-ui,sans-serif';
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),seg=(p,a,b)=>clamp((p-a)/(b-a)),ease=x=>x<.5?2*x*x:1-(-2*x+2)**2/2;
const pct=v=>(v*100).toFixed(v<.1?1:0)+'%';
/* layout rule: header band | chart | footer band; three sizes only: L verdict, M label, S meta */
const M=(w,h)=>{const fs=clamp(Math.min(w,h)*.058,10,21),side=Math.max(fs*.9,Math.min(w,h)*.06),top=fs*2.3,bot=fs*2.3;
  const sm=w<230;return{sm,pad:side,X:u=>side+u*(w-2*side),Y:v=>h-bot-v*(h-top-bot),fs,L:fs*(sm?1:1.12),Md:fs*(sm?.85:.95),S:fs*.8,s:Math.min(w,h)/300,hy:top/2,fy:h-bot/2,lx:side,rx:w-side,cx:w/2}};
const dot=(c,x,y,r,col,a=1)=>{if(a<=0)return;c.globalAlpha=a;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill();c.globalAlpha=1};
const ring=(c,x,y,r,col,lw,a=1)=>{c.globalAlpha=a;c.strokeStyle=col;c.lineWidth=lw;c.beginPath();c.arc(x,y,r,0,7);c.stroke();c.globalAlpha=1};
const line=(c,pts,col,lw,dash=[],a=1)=>{if(a<=0)return;c.globalAlpha=a;c.strokeStyle=col;c.lineWidth=lw;c.setLineDash(dash);c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();c.setLineDash([]);c.globalAlpha=1};
const tag=(c,s,x,y,col,size,al='left',a=1)=>{if(a<=0)return;c.font=`900 ${size}px ${FONT}`;const w=c.measureText(s).width,px=size*.35,x0=al==='right'?x-w:al==='center'?x-w/2:x;c.globalAlpha=a*.88;c.fillStyle=BG;c.beginPath();c.roundRect(x0-px,y-size*.72,w+px*2,size*1.44,size*.3);c.fill();c.globalAlpha=1;txt(c,s,x,y,col,size,al,900,a)};
const txt=(c,s,x,y,col,size,al='left',wt=700,a=1)=>{if(a<=0)return;c.globalAlpha=a;c.fillStyle=col;c.font=`${wt} ${size}px ${FONT}`;c.textAlign=al;c.textBaseline='middle';c.fillText(s,x,y);c.globalAlpha=1};
const tri=(c,x,y,r,up,col)=>{c.fillStyle=col;c.beginPath();if(up){c.moveTo(x,y-r);c.lineTo(x+r,y+r*.8);c.lineTo(x-r,y+r*.8)}else{c.moveTo(x,y+r);c.lineTo(x+r,y-r*.8);c.lineTo(x-r,y-r*.8)}c.fill()};
const partial=(pts,k)=>{const S=pts.length-1,q=clamp(k)*S,n=Math.floor(q),out=pts.slice(0,n+1);if(n<S){const a=pts[n],b=pts[n+1],f=q-n;out.push([a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f])}return out};
const bgGrid=(c,w,h,m)=>{c.fillStyle=BG;c.fillRect(0,0,w,h);c.strokeStyle='rgba(255,255,255,.05)';c.lineWidth=1;for(let i=0;i<=4;i++){const y=m.Y(i/4);c.beginPath();c.moveTo(m.lx*.5,y);c.lineTo(w-m.lx*.5,y);c.stroke()}};
let GX,GY;
/* probability field from a real model: colour cells + white edge where p crosses 0.5 */
const HC=new Map(),hexA=(h,a)=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16),a];
const heatImg=H=>{if(HC.has(H))return HC.get(H);const cv=document.createElement('canvas');cv.width=GX;cv.height=GY;const x=cv.getContext('2d'),im=x.createImageData(GX,GY);
  for(let j=0;j<GY;j++)for(let i=0;i<GX;i++){const v=H[j*GX+i]/99,c=hexA(v>.5?BULL:BEAR,Math.round(255*Math.abs(v-.5)*.55)),o=((GY-1-j)*GX+i)*4;im.data.set(c,o)}
  x.putImageData(im,0,0);HC.set(H,cv);return cv};
const heat=(c,m,H,A,edge=1)=>{if(A<=0)return;const cw=(m.X(1)-m.X(0))/(GX-1),ch=(m.Y(0)-m.Y(1))/(GY-1);
  c.globalAlpha=A;c.imageSmoothingEnabled=true;c.drawImage(heatImg(H),m.X(0)-cw/2,m.Y(1)-ch/2,m.X(1)-m.X(0)+cw,m.Y(0)-m.Y(1)+ch);c.globalAlpha=1;
  if(edge){c.globalAlpha=A*edge*.9;c.strokeStyle=INK;c.lineWidth=1.4*m.s;c.beginPath();
   for(let j=0;j<GY;j++)for(let i=0;i<GX;i++){const a=H[j*GX+i]>=50,x=m.X(i/(GX-1)),y=m.Y(j/(GY-1));
    if(i<GX-1&&a!==(H[j*GX+i+1]>=50)){c.moveTo(x+cw/2,y-ch/2);c.lineTo(x+cw/2,y+ch/2)}
    if(j<GY-1&&a!==(H[(j+1)*GX+i]>=50)){c.moveTo(x-cw/2,y-ch/2);c.lineTo(x+cw/2,y-ch/2)}}c.stroke()}
  c.globalAlpha=1};

const build=(D,lang='yue')=>{W=WORDS[lang]||WORDS.yue;[GX,GY]=D.grid;const S=[];

/* 01 */{const L=D.linear,n=L.y.length;S.push({ml:'線性回歸',name:'方向',desc:'價格由 A 走去 B。條回歸線話你知市場行緊邊個方向、斜得有幾勁。',
 met:`R² ${L.r2} · 平均每支 K 線 +${L.slope} 點 · ${L.p0} → ${L.p1}`,
 code:`lin = LinearRegression().fit(t, price)\nlin.coef_      # 斜率 = 方向同力度\nlin.score(t, price)  # R²`,
 draw(c,w,h,p,m){const px=L.y.map((y,i)=>[m.X(i/(n-1)),m.Y(y)]),out=partial(px,seg(p,0,.42));
  line(c,out,BULL,1.6*m.s,[],.85);out.forEach(([x,y])=>dot(c,x,y,2*m.s,BULL));
  const k=ease(seg(p,.42,.66));if(k>0)line(c,[[m.X(0),m.Y(L.b)],[m.X(k),m.Y(L.b+L.a*k)]],INK,2.6*m.s);
  const T=seg(p,.66,.76);if(T>0){line(c,[[m.X(0),m.Y(L.b)],[m.X(1),m.Y(L.b)]],DIM,1,[4,4],T);line(c,[[m.X(0),m.Y(L.a+L.b)],[m.X(1),m.Y(L.a+L.b)]],DIM,1,[4,4],T);
   tag(c,'A',m.X(0),m.Y(L.b)+m.Md*1.2,INK,m.L,'left',T);tag(c,'B',m.X(1)-m.Md,m.Y(L.a+L.b),INK,m.L,'right',T);c.globalAlpha=T;tri(c,m.X(1),m.Y(L.a+L.b),m.fs*.45,true,INK);c.globalAlpha=1;
   txt(c,`R² ${L.r2}`,m.rx,m.hy,DIM,m.S,'right',700,T)}}})}

/* 02 */{const G=D.logistic,bnd=x=>-(G.w[0]*x+G.b)/G.w[1];
 const pv=[[.03,-.02],[.15,.16,'H'],[.27,.03,'L'],[.42,.2,'HH'],[.53,.04,'HL'],[.69,.22,'HH'],[.79,.05,'HL'],[.87,.12,'LH',1],[.97,-.16,'LL',1]];
 S.push({ml:'邏輯回歸',name:'趨勢結構',desc:'模型用 180 個價位學出升勢嘅分界線。HH、HL 企喺線上面就係升勢；一跌穿、出現 LH 同 LL，結構就轉咗。',
 met:`分類準確率 ${pct(G.acc)} · 分界線係模型學出嚟嘅`,
 code:`logi = LogisticRegression(C=50).fit(X, y)\n# X = [時間, 價格]，y = 1 買方區 / 0 賣方區\nlogi.predict_proba(grid)  # 每個位置嘅機率`,
 draw(c,w,h,p,m){const fp=seg(p,0,.15)*(1-.75*seg(p,.42,.5));G.pts.forEach((q,i)=>dot(c,m.X(q[0]),m.Y(q[1]),2*m.s,q[2]?BULL:BEAR,fp*.8*clamp(seg(p,0,.15)*2-i/360)));
  const H=seg(p,.18,.36);heat(c,m,G.heat,H*.9,0);if(H>0){const k=ease(H);line(c,[[m.X(0),m.Y(bnd(0))],[m.X(k),m.Y(bnd(k))]],INK,1.6*m.s,[6,5])}
  const px=pv.map(v=>[m.X(v[0]),m.Y(bnd(v[0])+v[1])]),k=seg(p,.42,.84),q=k*(pv.length-1);if(k<=0)return;const out=partial(px,k);
  for(let i=1;i<out.length;i++)line(c,[out[i-1],out[i]],pv[i][3]?BEAR:BULL,2.4*m.s);
  pv.forEach((v,i)=>{if(v[2]&&q>=i-.02){const up=['H','HH','LH'].includes(v[2]),col=v[3]?BEAR:BULL;dot(c,px[i][0],px[i][1],3*m.s,col);txt(c,v[2],px[i][0],px[i][1]+(up?-1:1)*m.Md,col,m.Md,'center',900)}});
  if(p>.84)txt(c,'結構轉變',m.lx,m.fy,BEAR,m.L,'left',900,(.6+.4*Math.sin(p*90))*seg(p,.84,.87))}})}

/* 03 */{const K=D.knn,N=K.probe.length;S.push({ml:'K 近鄰（KNN）',sh:'KNN',name:'吸籌',desc:'買賣雙方嘅成交混埋一齊。個波每去到一個價，模型就搵最近嗰 7 筆成交，睇買多定賣多：雙方都喺度試緊，邊度先係合理價。',
 met:`k = 7 · 90 筆模擬成交 · 連線係模型真係搵到嘅 7 個鄰居`,
 code:`knn = KNeighborsClassifier(n_neighbors=7).fit(X, buy)\ndist, idx = knn.kneighbors(probe)  # 搵最近 7 筆\nknn.predict_proba(probe)           # 買方比例`,
 draw(c,w,h,p,m){line(c,[[m.X(0),m.Y(.2)],[m.X(1),m.Y(.2)],[m.X(1),m.Y(.8)],[m.X(0),m.Y(.8)],[m.X(0),m.Y(.2)]],DIM,1,[3,5]);
  txt(c,'吸籌區',m.lx,m.hy,DIM,m.S);heat(c,m,K.heat,seg(p,.78,.88)*.8,0);
  const A=seg(p,0,.12);K.pts.forEach((q,i)=>dot(c,m.X(q[0]),m.Y(q[1]),2.3*m.s,q[2]?BULL:BEAR,clamp(A*1.6-i/150)*.85));
  const on=seg(p,.1,.16)*(1-seg(p,.86,.92));if(on<=0){if(p>.86)txt(c,W.zone,m.lx,m.fy,INK,m.Md,'left',900,seg(p,.88,.92));return}
  const ix=Math.round(p*(N-1));for(let j=14;j>0;j--){const t=K.probe[Math.max(0,ix-j)];dot(c,m.X(t[0]),m.Y(t[1]),(3.2-j*.15)*m.s,PROBE,.2*(15-j)/15*on)}
  const b=K.probe[ix],bx=m.X(b[0]),by=m.Y(b[1]),nn=K.nn[ix],g=nn.filter(i=>K.pts[i][2]).length,col=g>3?BULL:BEAR;
  line(c,[[m.X(0),by],[m.X(1),by]],col,1,[2,4],.5*on);
  nn.forEach(i=>{const q=K.pts[i],cc=q[2]?BULL:BEAR;line(c,[[bx,by],[m.X(q[0]),m.Y(q[1])]],cc,1.1*m.s,[],.75*on);dot(c,m.X(q[0]),m.Y(q[1]),3.4*m.s,cc,on)});
  c.save();c.shadowColor=col;c.shadowBlur=14*m.s;dot(c,bx,by,6*m.s,col,on);c.restore();dot(c,bx,by,2.4*m.s,'#fff',on);
  txt(c,`買 ${g} : 賣 ${7-g}`,m.lx,m.fy,col,m.L,'left',900,on)}})}

/* 04 */{const T=D.tree,lv=T.splits[0].t,vx=T.splits[1].t;S.push({ml:'決策樹',name:'關鍵水平',desc:'決策樹第一刀自己揀咗一個價位切開市場：升穿做多，跌穿做空。第二刀切時間：未到確認位之前，上落冇規律，你要做嘅就係等。',
 met:`第一刀：價格 ${lv} · 第二刀：時間 ${vx} · 深度 3 準確率 ${pct(T.depths[2].acc)}`,
 code:`tree = DecisionTreeClassifier(max_depth=3).fit(X, y)\ntree.tree_.threshold  # 每一刀切喺邊\n# 第一刀 = 關鍵水平，第二刀 = 等確認`,
 draw(c,w,h,p,m){const A=seg(p,0,.12);
  const d=p<.42?0:p<.66?1:2,H=T.depths[d].heat,ha=seg(p,.14,.24);heat(c,m,H,ha*.95,1);
  T.pts.forEach((q,i)=>dot(c,m.X(q[0]),m.Y(q[1]),1.9*m.s,q[2]?BULL:BEAR,clamp(A*1.6-i/300)*(.85-.45*ha)));
  const L1=seg(p,.18,.26);if(L1>0){line(c,[[m.X(0),m.Y(lv)],[m.X(1),m.Y(lv)]],INK,2*m.s,[],L1);tag(c,'關鍵水平',m.X(.02),m.Y(lv)+m.Md*1.2,INK,m.Md,'left',L1)}
  const L2=seg(p,.44,.52);if(L2>0){line(c,[[m.X(vx),m.Y(0)],[m.X(vx),m.Y(1)]],PROBE,1.8*m.s,[5,4],L2);txt(c,W.confirm,m.X(vx),m.hy,PROBE,m.Md,'center',900,L2)}
  const L3=seg(p,.7,.78);if(L3>0){tag(c,'做多',m.X(.97),m.Y(.73),BULL,m.Md,'right',L3);tag(c,'做空',m.X(.97),m.Y(.42),BEAR,m.Md,'right',L3)}
  if(ha>0)txt(c,`深度 ${d+1}`,m.lx,m.fy,DIM,m.S,'left',700,ha)}})}

/* 05 */{const F=D.forest,n=F.seq.length,rows=[{n:'日線',sl:.15},{n:'1 小時',sl:.05}];S.push({ml:'隨機森林',name:'多時間框架',desc:'15 棵決策樹各自睇日線、1 小時、5 分鐘嘅走勢再投票。只有大部分樹都指向同一方向，先至入市。',
 met:`15 棵樹 · 三個時間框架嘅重要性：日線 ${pct(F.imp[0])}、1 小時 ${pct(F.imp[1])}、5 分鐘 ${pct(F.imp[2])}`,
 code:`rf = RandomForestClassifier(n_estimators=15, max_depth=4).fit(F, y)\n# F = [日線斜率, 1 小時斜率, 5 分鐘斜率]\nvotes = [t.predict(now) for t in rf.estimators_]`,
 draw(c,w,h,p,m){const k=Math.round(seg(p,.12,.78)*(n-1)),st=F.seq[k],up=st.votes.reduce((a,b)=>a+b,0);const ys=[.88,.64,.4];
  const sl=[...rows.map(r=>r.sl),st.m5];
  ['日線','1 小時','5 分鐘'].forEach((nm,r)=>{const A=seg(p,r*.04,.08+r*.04);txt(c,nm,m.X(0),m.Y(ys[r]),INK,m.S,'left',700,A);
   const pts=[...Array(16)].map((_,i)=>{const x=i/15,base=(r<2?sl[r]*3:-.5)*x*.9,tail=r===2?Math.max(0,x-.55)/.45*(sl[2]+.5)*.9:0;return[m.X(.27+.33*x),m.Y(ys[r]-.02+.17*(base+tail)+.006*Math.sin(i*2.3+r))]});
   line(c,partial(pts,A),sl[r]>0?BULL:BEAR,1.8*m.s)});
  const gx=.68,cols=5;st.votes.forEach((v,i)=>{const a=seg(p,.1+i*.006,.14+i*.006);if(!a)return;const x=m.X(gx+(i%cols)*.07),y=m.Y(.86-Math.floor(i/cols)*.22);c.globalAlpha=a;tri(c,x,y,m.fs*.42,!!v,v?BULL:BEAR);c.globalAlpha=1});
  const ok=up>=12,A=seg(p,.14,.2);txt(c,`上 ${up} · 下 ${15-up}`,m.rx,m.hy,ok?BULL:DIM,m.Md,'right',900,A);
  txt(c,ok?W.go:W.wait,m.lx,m.fy,ok?BULL:DIM,m.L,'left',900,A)}})}

/* 06 */{const B=D.boost,n=B.y.length,ns=B.stages.length;S.push({ml:'梯度提升',name:'修正',desc:'每加一棵樹，都係專門去修正之前啲樹做錯嘅位。好似價格升過龍會回、跌過頭會彈，一路修正，越嚟越貼近真實價格。',
 met:`150 棵樹 · 誤差由 ${pct(B.stages[0].err)} 跌到 ${pct(B.stages[ns-1].err)}`,
 code:`gb = GradientBoostingRegressor(n_estimators=150,\n        learning_rate=0.1, max_depth=2).fit(t, price)\nfor pred in gb.staged_predict(t):  # 每加一棵樹嘅預測\n    ...`,
 draw(c,w,h,p,m){const s=ease(seg(p,.08,.82))*(ns-1),i0=Math.floor(s),i1=Math.min(ns-1,i0+1),f=s-i0,A=B.stages[i0],Bn=B.stages[i1];
  const mod=i=>A.y[i]+(Bn.y[i]-A.y[i])*f,err=A.err+(Bn.err-A.err)*f;
  B.y.forEach((y,i)=>{const x=m.X(i/(n-1));line(c,[[x,m.Y(y)],[x,m.Y(mod(i))]],BEAR,1.2*m.s,[],.55);dot(c,x,m.Y(y),2*m.s,INK,.8)});
  c.save();c.shadowColor=BULL;c.shadowBlur=8*m.s;line(c,B.y.map((_,i)=>[m.X(i/(n-1)),m.Y(mod(i))]),BULL,2.4*m.s);c.restore();
  txt(c,m.sm?`${f>.5?Bn.n:A.n} 棵`:`第 ${f>.5?Bn.n:A.n} 棵樹`,m.lx,m.hy,INK,m.Md,'left',900);txt(c,(m.sm?'誤差':'誤差 ')+pct(err),m.rx,m.hy,BEAR,m.Md,'right',900)}})}

/* 07 */{const V=D.svm,cs=V.candles,ln=d=>x=>-(V.w[0]*x+V.b-d)/V.w[1];S.push({ml:'支援向量機（SVM）',sh:'SVM',name:'支持區',desc:'SVM 喺收市價同下影線之間，搵出最闊嘅緩衝區，呢個就係支持區。決定呢個區喺邊嘅，只係貼住邊界嗰幾點，即係「支持向量」。',
 met:`支持向量：${V.sv.length} 個 · 其餘 ${V.X.length-V.sv.length} 點移走都唔影響個區`,
 code:`svm = SVC(kernel="linear", C=1000).fit(X, y)\n# X = 實體底部 + 下影線低點\nsvm.support_vectors_  # 決定支持區嘅幾點`,
 draw(c,w,h,p,m){const Z=seg(p,.5,.62),c0=ln(0),up=ln(1),dn=ln(-1);
  if(Z>0){c.globalAlpha=.14*Z;c.fillStyle=BULL;c.beginPath();c.moveTo(m.X(0),m.Y(up(0)));c.lineTo(m.X(1),m.Y(up(1)));c.lineTo(m.X(1),m.Y(dn(1)));c.lineTo(m.X(0),m.Y(dn(0)));c.fill();c.globalAlpha=1;
   line(c,[[m.X(0),m.Y(c0(0))],[m.X(1),m.Y(c0(1))]],BULL,1.6*m.s,[],Z);[up,dn].forEach(f=>line(c,[[m.X(0),m.Y(f(0))],[m.X(1),m.Y(f(1))]],BULL,1,[4,4],Z));
   tag(c,'支持區',m.X(1),m.Y(dn(1))+m.Md*1.3,BULL,m.Md,'right',Z)}
  const k=Math.ceil(seg(p,0,.46)*cs.length),bw=(m.X(1)-m.X(0))/cs.length*.55;
  cs.slice(0,k).forEach((d,i)=>{const x=m.X((i+.5)/cs.length),col=d[1]>=d[0]?BULL:BEAR;line(c,[[x,m.Y(d[2])],[x,m.Y(d[3])]],col,1.2*m.s);c.fillStyle=col;const t=m.Y(Math.max(d[0],d[1])),b=m.Y(Math.min(d[0],d[1]));c.fillRect(x-bw/2,t,bw,Math.max(1.5,b-t))});
  const S2=seg(p,.64,.7);if(S2>0){const pl=1+.25*Math.sin(p*40);V.sv.forEach(i=>{const q=V.X[i];ring(c,m.X(q[0]),m.Y(q[1]),6*m.s*pl,PROBE,1.6*m.s,S2)});txt(c,'○ 支持向量',m.lx,m.fy,PROBE,m.Md,'left',900,S2)}}})}

/* 08 */{const K=D.kmeans,hs=K.hist,COL=['#59c3ff','#ffc857','#c6a4ff'];S.push({ml:'K-Means 分群',sh:'K-Means',name:'三類參與者',desc:'按持倉時間同心目中嘅價，K-Means 自己將參與者分成三堆：短線、波段、長線。每類人都有自己嘅合理價，三個價唔再一致嗰陣，價格就會大幅郁動。',
 met:`${hs.length-1} 輪迭代收斂 · 中心點位置全部由模型計`,
 code:`km = KMeans(n_clusters=3).fit(P)\n# P = [持倉時間, 心目中價格]\nkm.cluster_centers_  # 三類人嘅合理價`,
 draw(c,w,h,p,m){const st=seg(p,.12,.62)*(hs.length-1),i0=Math.floor(st),f=ease(st-i0),i1=Math.min(hs.length-1,i0+1);
  const cur=hs[i0].map((a,j)=>[a[0]+(hs[i1][j][0]-a[0])*f,a[1]+(hs[i1][j][1]-a[1])*f]),lab=p<.12?null:K.labels[Math.min(K.labels.length-1,i0)];
  txt(c,'持倉時間：長 ← → 短',m.cx,m.fy,DIM,m.S,'center',700,seg(p,0,.1));
  K.pts.forEach((q,i)=>dot(c,m.X(1-q[0]),m.Y(q[1]),2.5*m.s,lab?COL[lab[i]]:INK,(lab?.85:.5)*clamp(seg(p,0,.1)*1.5-i/170)));
  if(p<.1)return;const L=seg(p,.66,.74);
  cur.forEach((cc,j)=>{const x=m.X(1-cc[0]),y=m.Y(cc[1]);
   if(lab&&p<.62)K.pts.forEach((q,i)=>{if(lab[i]===j)line(c,[[x,y],[m.X(1-q[0]),m.Y(q[1])]],COL[j],.6,[],.18)});
   if(L>0){line(c,[[m.X(0),y],[m.X(1),y]],COL[j],1.2*m.s,[5,4],L);tag(c,K.names[j]+'合理價',x<m.X(.5)?m.X(1):m.X(0),y-m.Md*1.1,COL[j],m.Md,x<m.X(.5)?'right':'left',L)}
   c.save();c.shadowColor=COL[j];c.shadowBlur=12*m.s;ring(c,x,y,7*m.s,COL[j],2.2*m.s);c.restore();line(c,[[x-4*m.s,y],[x+4*m.s,y]],COL[j],1.6*m.s);line(c,[[x,y-4*m.s],[x,y+4*m.s]],COL[j],1.6*m.s)})}})}

/* 09 */{const N=D.mlp,sn=N.snaps;S.push({ml:'神經網絡',name:'過度擬合',desc:'一個 128×128 嘅神經網絡，只用 50 個點訓練。訓練越耐，界線彎到貼晒每一點，回測升到 100%；但用 400 個新數據去試，準確率反而跌返落嚟。指標加得越多，越容易中呢個伏。',
 met:`回測最高 ${pct(Math.max(...sn.map(s=>s.tr)))} · 實戰最高 ${pct(Math.max(...sn.map(s=>s.te)))}，最後跌到 ${pct(sn[sn.length-1].te)}`,
 code:`mlp = MLPClassifier(hidden_layer_sizes=(128, 128), alpha=0)\nfor epoch in range(1500):\n    mlp.partial_fit(X_train, y_train)\nmlp.score(X_train, y_train), mlp.score(X_test, y_test)`,
 draw(c,w,h,p,m){const k=Math.min(sn.length-1,Math.floor(seg(p,.05,.8)*sn.length)),s=sn[k];
  heat(c,m,s.heat,seg(p,0,.08),1);N.pts.forEach(q=>dot(c,m.X(q[0]),m.Y(q[1]),2.8*m.s,q[2]?BULL:BEAR,.95));
  txt(c,`訓練第 ${s.ep} 輪`,m.lx,m.fy,DIM,m.S,'left',700);
  txt(c,(m.sm?'回測':'回測 ')+pct(s.tr),m.lx,m.hy,INK,m.Md,'left',900);
  const T=seg(p,.55,.6);txt(c,(m.sm?'實戰':'實戰 ')+pct(s.te),m.rx,m.hy,s.te<.75?BEAR:BULL,m.Md,'right',900,Math.max(.55,T));
  if(T>0){const H=s.heat;N.test.forEach((q,i)=>{const a=seg(p,.55+i*.01,.6+i*.01);if(!a)return;const x=m.X(q[0]),y=m.Y(q[1]),gi=Math.round(q[0]*(GX-1)),gj=Math.round(q[1]*(GY-1)),wrong=(H[gj*GX+gi]>=50?1:0)!==q[2];
   ring(c,x,y,3.6*m.s,'#fff',1.6*m.s,a);if(wrong&&p>.7){const r=4.5*m.s;line(c,[[x-r,y-r],[x+r,y+r]],BEAR,2.2*m.s);line(c,[[x+r,y-r],[x-r,y+r]],BEAR,2.2*m.s)}})}}})}
if(lang==='zh'){const z=ZH(D);S.forEach((x,i)=>{x.desc=z[i].desc;x.met=z[i].met;delete x.code})}
return S};


const fit=cv=>{const d=Math.min(2.5,devicePixelRatio||1),r=cv.getBoundingClientRect();cv._w=r.width;cv._h=r.height;cv._d=d;cv.width=Math.max(1,Math.round(r.width*d));cv.height=Math.max(1,Math.round(r.height*d));cv._ctx=cv.getContext('2d')};
const paint=(S,cv,i,p)=>{if(!cv._ctx||!cv._w)return;const c=cv._ctx,w=cv._w,h=cv._h,m=M(w,h);c.setTransform(cv._d,0,0,cv._d,0,0);bgGrid(c,w,h,m);
  try{S[i].draw(c,w,h,p,m)}catch(e){console.error(e)}const f=seg(p,.95,1);if(f>0){c.globalAlpha=f;c.fillStyle=BG;c.fillRect(0,0,w,h);c.globalAlpha=1}};
window.ALGO={P,reduce,build,fit,paint};
})();
