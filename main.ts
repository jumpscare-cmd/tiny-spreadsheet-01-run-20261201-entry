import fs from'fs';
const I=process.env.MAKEFUN_INPUT_DIR,O=process.env.MAKEFUN_OUTPUT_DIR,ER=x=>({t:M,v:x}),VE=()=>ER('#VALUE!'),NE=()=>ER('#NUM!'),DE=()=>ER('#DIV/0!'),AE=()=>ER('#N/A'),NR=/^[+-]?(\d+(\.\d+)?|\.\d+)([eE][+-]?\d+)?%?$/,S='s',C='n',M='e',W='b',Y='z';
const N=v=>{if(v.t!=S)return v.t==M?v:v.t==Y?{t:C,v:0}:{t:C,v:+v.v};let s=v.v.trim();if(!NR.test(s))return VE();return{t:C,v:+s.replace('%','')/(/%$/.test(s)?100:1)}},
X=v=>v.t==M?v:v.t==S?v:v.t==Y?{t:S,v:''}:v.t==W?{t:S,v:v.v?'TRUE':'FALSE'}:{t:S,v:''+ +v.v.toPrecision(15)},
B=v=>{if(v.t!=S)return v.t==C?{t:W,v:v.v!=0}:v.t==Y?{t:W,v:false}:v;return/^true$/i.test(v.v)?{t:W,v:true}:/^false$/i.test(v.v)?{t:W,v:false}:VE()},
U=v=>!isFinite(v)?NE():{t:C,v:v==0?0:v};
let G,H,K;
function Z(f){let t=[];for(let m of f.matchAll(/"([^"]|"")*"|\d+(\.\d+)?|\$?[A-Za-z]+\$?\d*|<>|<=|>=|\S/g)){let s=m[0],w=s.replace(/\$/g,'');
t.push(s[0]=='"'?{t:S,v:s.slice(1,-1).replace(/""/g,'"')}: /\d/.test(s[0])?{t:C,v:+s}:/^[A-Za-z]\d+$/.test(w)?{t:'r',c:w.charCodeAt(0)%32-1,r:+w.slice(1)}:/^[A-Za-z]+\d*$/.test(w)?{t:'w',v:w.toUpperCase()}:{t:'o',v:s})}return t}
function P(f){let T=Z(f),p=0,R=[];const op=v=>{let t=T[p];return t&&t.t=='o'&&t.v==v&&(p++,1)};
const BP={'=':1,'<>':1,'<':1,'>':1,'<=':1,'>=':1,'&':2,'+':3,'-':3,'*':4,'/':4,'^':5};
const pr=()=>{let t=T[p++];if(!t)return{t:C,v:0};
if(t.t==C||t.t==S)return t;
if(t.t=='r'){if(op(':')){let b=T[p++],x=t.c<b.c?t.c:b.c,y=t.r<b.r?t.r:b.r,z=t.c>b.c?t.c:b.c,w=t.r>b.r?t.r:b.r,o={t:'g',a:{c:x,r:y},b:{c:z,r:w}};for(let r=y;r<=w;r++)for(let c=x;c<=z;c++)R.push(c+','+r);return o}R.push(t.c+','+t.r);return{t:'f',c:t.c,r:t.r}}
if(t.t=='o'&&t.v=='('){let e=ex(0);p++;return e}
if(t.t=='w'){if(t.v=='TRUE'||t.v=='FALSE')return{t:W,v:t.v=='TRUE'};
if(op('(')){let a=[];if(!op(')')){do{a.push(ex(0))}while(op(','));p++}return{t:'c',n:t.v,a}}
return{t:'u'}}
return{t:C,v:0}};
const un=()=>{let t=T[p];if(t&&t.t=='o'&&/[-+]/.test(t.v)){p++;if(t.v=='+')return un();return{t:'o',op:'*',a:{t:C,v:-1},b:un()}}let n=pr();while(op('%'))n={t:'o',op:'*',a:n,b:{t:C,v:0.01}};return n};
const ex=m=>{let l=un();for(;;){let t=T[p];if(!t||t.t!='o'||!(BP[t.v]>=m))break;p++;l={t:'o',op:t.v,a:l,b:ex(BP[t.v]+1)}}return l};
let a=ex(0);a.R=R;return a}
function D(a,b){let q=v=>({t:v.t,v:v.t==S?'':v.t==W?false:0});if(a.t==Y)a=q(b);if(b.t==Y)b=q(a);let x='nsb'.indexOf(a.t),y='nsb'.indexOf(b.t);if(x-y)return x<y?-1:1;if(a.t==C)return Math.sign(a.v-b.v);if(a.t==S){let u=a.v.toLowerCase(),w=b.v.toLowerCase();return(u>w)-(u<w)}return(a.v?1:0)-(b.v?1:0)}
function V(c,r){let k=c+','+r,q=G.get(k);if(!q)return{t:Y};if(q.v)return q.v;let m=H.get(k);if(m)return m;if(K.has(k))return ER('#CIRC!');let v;try{v=E(q.f)}catch(e){if(e.t!=M)throw e;v=e}if(v.t==Y)v={t:C,v:0};H.set(k,v);return v}
function E(n){if(n.t=='o'){let a=E(n.a);if(a.t==M)return a;let o=n.op;if('+-*/^'.includes(o)){a=N(a);if(a.t==M)return a}let b=E(n.b);if(b.t==M)return b;
if(o=='&'){a=X(a);b=X(b);return{t:S,v:a.v+b.v}}
if(/[=<>]/.test(o)){let c=D(a,b);return{t:W,v:{'=':c==0,'<>':c!=0,'<':c<0,'>':c>0,'<=':c<=0,'>=':c>=0}[o]}}
b=N(b);if(b.t==M)return b;let x=a.v,y=b.v;
if(o=='/')return y==0?DE():U(x/y);
return o=='+'?U(x+y):o=='-'?U(x-y):o=='*'?U(x*y):x==0?(y==0?NE():y<0?DE():{t:C,v:0}):U(x**y)}
if(n.t=='c')return F(n);
if(n.t=='f')return V(n.c,n.r);
if(n.t=='g')return VE();
if(n.t=='u')return ER('#NAME?');
return n}
function R(a){if(a.t=='f')return[a.c,a.r,a.c,a.r];if(a.t=='g')return[a.a.c,a.a.r,a.b.c,a.b.r];return null}
function RC(a){let q=R(a);if(!q)throw VE();return q}
function J(A){let o=[];for(let a of A){let q=R(a);if(q)for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push([V(c,r),1]);else{let v;try{v=E(a)}catch(e){if(e.t!=M)throw e;v=e}o.push([v,0])}}return o}
function GI(a){let v=N(E(a));if(v.t==M)throw v;return Math.trunc(v.v)}
function L(v,l,ty){let s=-1;for(let i=0,c;c=l[i];i++)if(c.t==v.t){let k=D(c,v);if(!ty){if(!k)return i}else{if(ty==1?k>0:k<0)break;s=i}}return s}
const Q=-2209161600000;
function F(n){let f=n.n,A=n.a,T=(l,h)=>A.length<l||A.length>h;
if(/^(SUM|AVERAGE|MIN|MAX|COUNT|CONCAT)$/.test(f)){if(!A.length)return VE();let s=0,c=0,u=0,x=0,h=false,t='';
for(let[v,r]of J(A)){
if(f=='CONCAT'){let y=X(v);if(y.t==M)return y;t+=y.v;continue}
if(v.t==M){if(f=='COUNT')continue;return v}
if(v.t==Y){if(r||f=='COUNT')continue;v={t:C,v:0}}
else if(!r){v=N(v);if(v.t==M){if(f=='COUNT')continue;return v}}
if(f=='COUNT'){if(v.t==C)c++;continue}
if(v.t!=C)continue;
s+=v.v;c++;if(!h){u=x=v.v;h=true}else{if(v.v<u)u=v.v;if(v.v>x)x=v.v}}
return f=='CONCAT'?{t:S,v:t}:f=='COUNT'?{t:C,v:c}:f=='SUM'?U(s):f=='AVERAGE'?c?U(s/c):DE():{t:C,v:h?(f=='MIN'?u:x):0}}
if(f=='IF'){if(T(2,3))return VE();let c=B(E(A[0]));if(c.t==M)return c;return c.v?E(A[1]):A.length>2?E(A[2]):{t:W,v:false}}
if(f=='VLOOKUP'){if(T(3,4))return VE();let v=E(A[0]);if(v.t==M)return v;if(v.t==Y)return AE();let q=RC(A[1]);
let col=GI(A[2]);
let ap={t:W,v:true};if(A.length>3){ap=B(E(A[3]));if(ap.t==M)return ap}
if(col<1)return VE();if(col>q[2]-q[0]+1)return ER('#REF!');
let l=[];for(let r=q[1];r<=q[3];r++)l.push(V(q[0],r));
let i=L(v,l,ap.v?1:0);return i<0?AE():V(q[0]+col-1,q[1]+i)}
if(f=='INDEX'){if(T(2,3))return VE();let q=RC(A[0]);
let row=GI(A[1]),col=1;
if(A.length>2)col=GI(A[2]);else if(q[3]==q[1]&&q[2]>q[0]){col=row;row=1}
if(row<1||col<1)return VE();if(row>q[3]-q[1]+1||col>q[2]-q[0]+1)return ER('#REF!');
return V(q[0]+col-1,q[1]+row-1)}
if(f=='MATCH'){if(T(2,3))return VE();let v=E(A[0]);if(v.t==M)return v;if(v.t==Y)return AE();let q=RC(A[1]);
let ty=1;if(A.length>2)ty=Math.sign(GI(A[2]));
if(q[3]>q[1]&&q[2]>q[0])return AE();
let i=L(v,J([A[1]]).map(z=>z[0]),ty);return i<0?AE():{t:C,v:i+1}}
if(f=='LEFT'||f=='RIGHT'){if(T(1,2))return VE();let t=X(E(A[0]));if(t.t==M)return t;let k=A.length>1?GI(A[1]):1;
if(k<0)return VE();return{t:S,v:f=='LEFT'?t.v.slice(0,k):k==0?'':t.v.slice(-k)}}
if(f=='LEN'){if(T(1,1))return VE();let t=X(E(A[0]));return t.t==M?t:{t:C,v:t.v.length}}
if(f=='DATE'){if(T(3,3))return VE();let y=GI(A[0]),m=GI(A[1]),d=GI(A[2]);
if(y<1900||y>9999)return NE();let s=(Date.UTC(y,m-1,d)-Q)/864e5;return!isFinite(s)||s<61||s>2958465?NE():{t:C,v:s}}
if(/^(YEAR|MONTH|DAY)$/.test(f)){if(T(1,1))return VE();let s=GI(A[0]);
if(s<61||s>2958465)return NE();let w=new Date(Q+s*864e5);return{t:C,v:f=='YEAR'?w.getUTCFullYear():f=='MONTH'?w.getUTCMonth()+1:w.getUTCDate()}}
return ER('#NAME?')}
for(const id of fs.readdirSync(I).sort()){
let d=I+'/'+id,e=O+'/'+id,L=fs.readFileSync(d+'/workbook.txt','utf8').split('\n');
G=new Map;H=new Map;K=new Set;
for(let ln of L){let[rf,ct]=ln.split('\t');if(ct==null)continue;let c=rf.charCodeAt(0)-65,r=+rf.slice(1);
let cl=ct[0]=='='?{f:P(ct.slice(1))}:ct[0]=="'"?{v:{t:S,v:ct.slice(1)}}:ct=='TRUE'||ct=='FALSE'?{v:{t:W,v:ct=='TRUE'}}:/^-?\d+(\.\d+)?$/.test(ct)?{v:{t:C,v:+ct}}:{v:{t:S,v:ct}};
G.set(c+','+r,cl)}
for(let[k,cl]of G){if(!cl.f)continue;let s=new Set([k]),q=[k];while(q.length){let c=q.pop();for(let n of G.get(c).f.R){if(n==k){K.add(k);q.length=0;break}let w=G.get(n);if(w?.f&&!s.has(n)){s.add(n);q.push(n)}}}}
let out='';
for(let[kk,cl]of G){if(!cl.f)continue;let[c,r]=kk.split(','),v=V(+c,+r);out+=String.fromCharCode(+c+65)+r+'\t'+(v.t==C?''+v.v:v.t==S?JSON.stringify(v.v):v.t==W?v.v?'TRUE':'FALSE':v.v)+'\n'}
fs.mkdirSync(e,{recursive:true});fs.writeFileSync(e+'/values.txt',out)}
