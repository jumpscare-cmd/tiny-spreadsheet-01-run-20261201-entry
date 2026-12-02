import fs from'node:fs';
const e=process.env,I=e.MAKEFUN_INPUT_DIR??'/input',O=e.MAKEFUN_OUTPUT_DIR??'/output',ER=x=>({t:'e',v:x}),NR=/^[+-]?(\d+(\.\d+)?|\.\d+)([eE][+-]?\d+)?%?$/;
const N=v=>{if(v.t!='s')return v.t=='e'||v.t=='n'?v:v.t=='b'?{t:'n',v:v.v?1:0}:{t:'n',v:0};let s=v.v.trim();if(!NR.test(s))return ER('#VALUE!');return{t:'n',v:Number(s.replace(/%$/,''))/(s.endsWith('%')?100:1)}},
X=v=>v.t=='e'?v:v.t=='s'?v:v.t=='z'?{t:'s',v:''}:v.t=='b'?{t:'s',v:v.v?'TRUE':'FALSE'}:{t:'s',v:''+(+v.v.toPrecision(15))},
B=v=>{if(v.t!='s')return v.t=='e'?v:v.t=='b'?v:v.t=='n'?{t:'b',v:v.v!=0}:{t:'b',v:false};return/^true$/i.test(v.v)?{t:'b',v:true}:/^false$/i.test(v.v)?{t:'b',v:false}:ER('#VALUE!')},
U=v=>!isFinite(v)?ER('#NUM!'):{t:'n',v:v==0?0:v};
let G,H,K;
function Z(f){let t=[];for(let m of f.matchAll(/"([^"]|"")*"|\d+(\.\d+)?|\$?[A-Za-z]+\$?\d*|<>|<=|>=|\S/g)){let s=m[0],w=s.replace(/\$/g,'');
if(s[0]=='"')t.push({t:'s',v:s.slice(1,-1).replace(/""/g,'"')});
else if(/\d/.test(s[0]))t.push({t:'n',v:+s});
else if(/^[A-Za-z]\d+$/.test(w))t.push({t:'r',c:(w.charCodeAt(0)&31)-1,r:+w.slice(1)});
else if(/^[A-Za-z]+\d*$/.test(w))t.push({t:'w',v:w.toUpperCase()});
else t.push({t:'o',v:s})}return t}
function P(f){let T=Z(f),p=0,R=[];const op=v=>{let t=T[p];return t&&t.t=='o'&&t.v==v?(p++,1):0};
const BP={'=':1,'<>':1,'<':1,'>':1,'<=':1,'>=':1,'&':2,'+':3,'-':3,'*':4,'/':4,'^':5};
const pr=()=>{let t=T[p++];if(!t)return{t:'n',v:0};
if(t.t=='n'||t.t=='s')return t;
if(t.t=='r'){if(op(':')){let b=T[p++],x=t.c<b.c?t.c:b.c,y=t.r<b.r?t.r:b.r,z=t.c>b.c?t.c:b.c,w=t.r>b.r?t.r:b.r,o={t:'g',a:{c:x,r:y},b:{c:z,r:w}};for(let r=y;r<=w;r++)for(let c=x;c<=z;c++)R.push(c+','+r);return o}R.push(t.c+','+t.r);return{t:'f',c:t.c,r:t.r}}
if(t.t=='o'&&t.v=='('){let e=ex(0);p++;return e}
if(t.t=='w'){if(t.v=='TRUE')return{t:'b',v:true};if(t.v=='FALSE')return{t:'b',v:false};
if(op('(')){let a=[];if(!op(')')){for(;;){a.push(ex(0));if(op(','))continue;break}p++}return{t:'c',n:t.v,a}}
return{t:'u'}}
return{t:'n',v:0}};
const un=()=>{let t=T[p];if(t&&t.t=='o'&&(t.v=='-'||t.v=='+')){p++;if(t.v=='+')return un();return{t:'o',op:'*',a:{t:'n',v:-1},b:un()}}let n=pr();while(op('%'))n={t:'o',op:'*',a:n,b:{t:'n',v:0.01}};return n};
const ex=m=>{let l=un();for(;;){let t=T[p];if(!t||t.t!='o'||!(BP[t.v]>=m))break;p++;l={t:'o',op:t.v,a:l,b:ex(BP[t.v]+1)}}return l};
let a=ex(0);a.R=R;return a}
function D(a,b){let q=v=>v.t=='s'?{t:'s',v:''}:v.t=='b'?{t:'b',v:false}:{t:'n',v:0};if(a.t=='z')a=q(b);if(b.t=='z')b=q(a);let x='nsb'.indexOf(a.t),y='nsb'.indexOf(b.t);if(x-y)return x<y?-1:1;if(a.t=='n')return Math.sign(a.v-b.v);if(a.t=='s'){let u=a.v.toLowerCase(),w=b.v.toLowerCase();return(u>w)-(u<w)}return(a.v?1:0)-(b.v?1:0)}
function V(c,r){let k=c+','+r,q=G.get(k);if(!q)return{t:'z'};if(q.v)return q.v;let m=H.get(k);if(m)return m;if(K.has(k))return ER('#CIRC!');let v;try{v=E(q.f)}catch(e){if(e.t=='e')v=e;else throw e}if(v.t=='z')v={t:'n',v:0};H.set(k,v);return v}
function E(n){if(n.t=='o'){let a=E(n.a);if(a.t=='e')return a;let o=n.op;if(!/[&=<>]/.test(o)){a=N(a);if(a.t=='e')return a}let b=E(n.b);if(b.t=='e')return b;
if(o=='&'){a=X(a);b=X(b);return{t:'s',v:a.v+b.v}}
if(/[=<>]/.test(o)){let c=D(a,b);return{t:'b',v:o=='='?c==0:o=='<>'?c!=0:o[0]=='<'?o[1]=='='?c<=0:c<0:o[1]=='='?c>=0:c>0}}
b=N(b);if(b.t=='e')return b;let x=a.v,y=b.v;
if(o=='/')return y==0?ER('#DIV/0!'):U(x/y);
return o=='+'?U(x+y):o=='-'?U(x-y):o=='*'?U(x*y):x==0?(y==0?ER('#NUM!'):y<0?ER('#DIV/0!'):{t:'n',v:0}):U(Math.pow(x,y))}
if(n.t=='c')return F(n);
if(n.t=='f')return V(n.c,n.r);
if(n.t=='g')return ER('#VALUE!');
if(n.t=='u')return ER('#NAME?');
return n}
function R(a){if(a.t=='f')return[a.c,a.r,a.c,a.r];if(a.t=='g')return[a.a.c,a.a.r,a.b.c,a.b.r];return null}
function RC(a){let q=R(a);if(!q)throw ER('#VALUE!');return q}
function J(A){let o=[];for(let a of A){let q=R(a);if(q)for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push([V(c,r),1]);else{let v;try{v=E(a)}catch(e){if(e.t=='e')v=e;else throw e}o.push([v,0])}}return o}
function GI(a){let v=N(E(a));if(v.t=='e')throw v;return Math.trunc(v.v)}
function L(v,l,ty){let s=-1;for(let i=0;i<l.length;i++){let c=l[i];if(c.t!=v.t)continue;let k=D(c,v);if(ty==0){if(k==0)return i}else{if(ty==1?k>0:k<0)break;s=i}}return s}
const Q=Date.UTC(1899,11,30);
function F(n){let f=n.n,A=n.a;
if(/^(SUM|AVERAGE|MIN|MAX|COUNT|CONCAT)$/.test(f)){if(!A.length)return ER('#VALUE!');let s=0,c=0,u=0,x=0,h=false,t='';
for(let[v,r]of J(A)){
if(f=='CONCAT'){let y=X(v);if(y.t=='e')return y;t+=y.v;continue}
if(v.t=='e'){if(f=='COUNT')continue;return v}
if(v.t=='z'){if(r||f=='COUNT')continue;v={t:'n',v:0}}
else if(!r){v=N(v);if(v.t=='e'){if(f=='COUNT')continue;return v}}
if(f=='COUNT'){if(v.t=='n')c++;continue}
if(v.t!='n')continue;
s+=v.v;c++;if(!h){u=x=v.v;h=true}else{if(v.v<u)u=v.v;if(v.v>x)x=v.v}}
if(f=='CONCAT')return{t:'s',v:t};if(f=='COUNT')return{t:'n',v:c};if(f=='SUM')return U(s);if(f=='AVERAGE')return c?U(s/c):ER('#DIV/0!');return{t:'n',v:h?(f=='MIN'?u:x):0}}
if(f=='IF'){if(A.length<2||A.length>3)return ER('#VALUE!');let c=B(E(A[0]));if(c.t=='e')return c;return c.v?E(A[1]):A.length>2?E(A[2]):{t:'b',v:false}}
if(f=='VLOOKUP'){if(A.length<3||A.length>4)return ER('#VALUE!');let v=E(A[0]);if(v.t=='e')return v;if(v.t=='z')return ER('#N/A');let q=RC(A[1]);
let col=GI(A[2]);
let ap={t:'b',v:true};if(A.length>3){ap=B(E(A[3]));if(ap.t=='e')return ap}
if(col<1)return ER('#VALUE!');if(col>q[2]-q[0]+1)return ER('#REF!');
let l=[];for(let r=q[1];r<=q[3];r++)l.push(V(q[0],r));
let i=L(v,l,ap.v?1:0);return i<0?ER('#N/A'):V(q[0]+col-1,q[1]+i)}
if(f=='INDEX'){if(A.length<2||A.length>3)return ER('#VALUE!');let q=RC(A[0]);
let row=GI(A[1]),col=1;
if(A.length>2)col=GI(A[2]);else if(q[3]==q[1]&&q[2]>q[0]){col=row;row=1}
if(row<1||col<1)return ER('#VALUE!');if(row>q[3]-q[1]+1||col>q[2]-q[0]+1)return ER('#REF!');
return V(q[0]+col-1,q[1]+row-1)}
if(f=='MATCH'){if(A.length<2||A.length>3)return ER('#VALUE!');let v=E(A[0]);if(v.t=='e')return v;if(v.t=='z')return ER('#N/A');let q=RC(A[1]);
let ty=1;if(A.length>2){ty=GI(A[2]);ty=ty>0?1:ty<0?-1:0}
if(q[3]>q[1]&&q[2]>q[0])return ER('#N/A');
let i=L(v,J([A[1]]).map(z=>z[0]),ty);return i<0?ER('#N/A'):{t:'n',v:i+1}}
if(f=='LEFT'||f=='RIGHT'){if(A.length<1||A.length>2)return ER('#VALUE!');let t=X(E(A[0]));if(t.t=='e')return t;let k=A.length>1?GI(A[1]):1;
if(k<0)return ER('#VALUE!');return{t:'s',v:f=='LEFT'?t.v.slice(0,k):k==0?'':t.v.slice(-k)}}
if(f=='LEN'){if(A.length!=1)return ER('#VALUE!');let t=X(E(A[0]));return t.t=='e'?t:{t:'n',v:t.v.length}}
if(f=='DATE'){if(A.length!=3)return ER('#VALUE!');let y=GI(A[0]),m=GI(A[1]),d=GI(A[2]);
if(y<1900||y>9999)return ER('#NUM!');let s=(Date.UTC(y,m-1,d)-Q)/864e5;return!isFinite(s)||s<61||s>2958465?ER('#NUM!'):{t:'n',v:s}}
if(/^(YEAR|MONTH|DAY)$/.test(f)){if(A.length!=1)return ER('#VALUE!');let s=GI(A[0]);
if(s<61||s>2958465)return ER('#NUM!');let w=new Date(Q+s*864e5);return{t:'n',v:f=='YEAR'?w.getUTCFullYear():f=='MONTH'?w.getUTCMonth()+1:w.getUTCDate()}}
return ER('#NAME?')}
for(const id of fs.readdirSync(I).sort()){
let d=I+'/'+id,e=O+'/'+id,L=fs.readFileSync(d+'/workbook.txt','utf8').split('\n');
G=new Map;H=new Map;K=new Set;
for(let ln of L){let[rf,ct]=ln.split('\t');if(ct===undefined)continue;let c=rf.charCodeAt(0)-65,r=+rf.slice(1);
let cl=ct[0]=='='?{f:P(ct.slice(1))}:ct[0]=="'"?{v:{t:'s',v:ct.slice(1)}}:ct=='TRUE'||ct=='FALSE'?{v:{t:'b',v:ct=='TRUE'}}:/^-?\d+(\.\d+)?$/.test(ct)?{v:{t:'n',v:+ct}}:{v:{t:'s',v:ct}};
G.set(c+','+r,cl)}
for(let[k,cl]of G){if(!cl.f)continue;let s=new Set([k]),q=[k];while(q.length){let c=q.pop();for(let n of G.get(c).f.R){if(n==k){K.add(k);q.length=0;break}let w=G.get(n);if(w&&w.f&&!s.has(n)){s.add(n);q.push(n)}}}}
let out='';
for(let[kk,cl]of G){if(!cl.f)continue;let[c,r]=kk.split(','),v=V(+c,+r);out+=String.fromCharCode(65+ +c)+r+'\t'+(v.t=='z'?'0':v.t=='n'?''+v.v:v.t=='s'?JSON.stringify(v.v):v.t=='b'?v.v?'TRUE':'FALSE':v.v)+'\n'}
fs.mkdirSync(e,{recursive:true});fs.writeFileSync(e+'/values.txt',out)}
