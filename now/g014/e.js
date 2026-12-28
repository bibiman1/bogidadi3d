// 鳥の形。y が上へ飛ぶ向き。f は羽ばたき(0〜1)
(function(R){
const sp=(P,n=10)=>{const o=[];for(let i=0;i<P.length;i++){const a=P[(i+P.length-1)%P.length],b=P[i],c=P[(i+1)%P.length],d=P[(i+2)%P.length];for(let k=0;k<n;k++){const t=k/n,u=t*t,v=u*t,g=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*u+(3*b[j]-a[j]-3*c[j]+d[j])*v);o.push([g(0),g(1)])}}return o};
// 上から見た鳥(首がのびて、羽を左右にひろげる)。大きさ 1 = 片羽の長さ
R.tori=f=>{const s=Math.cos(2*Math.PI*f),X=.87+.13*s,Y=-.16+.2*(1-s)/2*-1;const h=[[0,-.84],[.03,-.74],[.088,-.66],[.062,-.55],[.068,-.42],[.11,-.27],[.36*X,-.33+Y*.1],[.68*X,-.20+Y*.6],[1.0*X,.10+Y],[.72*X,.06+Y*.5],[.42*X,.10],[.15,.17],[.09,.36],[.19,.60],[0,.54]];return sp(h.concat(h.slice(1,-1).reverse().map(([x,y])=>[-x,y])))};
R.nuru=(W,H,L)=>{const A=new Float32Array(W*H),q=3;for(const{P,x,y,r,k=0}of L){const c=Math.cos(k),s=Math.sin(k),Q=P.map(([a,b])=>[x+r*(a*c-b*s),y+r*(a*s+b*c)]);for(let j=0;j<H*q;j++){const Y=(j+.5)/q,xs=[];for(let i=0;i<Q.length;i++){const[a,b]=Q[i],[d,e]=Q[(i+1)%Q.length];if(b>Y!==e>Y)xs.push(a+(Y-b)/(e-b)*(d-a))}xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2)for(let u=Math.max(0,Math.ceil(xs[i]*q-.5));u<W*q&&(u+.5)/q<xs[i+1];u++)A[(j/q|0)*W+(u/q|0)]+=1/q/q}}return A.map(v=>Math.min(1,v))};
})(typeof self!=="undefined"?(self.E={}):(globalThis.E={}));if(typeof module!=="undefined")module.exports=globalThis.E;
