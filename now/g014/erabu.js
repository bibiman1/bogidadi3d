// 裏の手。「このまま行くと、T の水面はこうなる」を受けとって、残りの時間に落とす雨をえらんで返す
importScripts("nami.js");let k,A;onmessage=({data:d})=>{if(d.W){const t=performance.now();k=new Nami.Ike(d.W,d.H);A=new Nami.Ame(k,d.o);postMessage({yoi:1,ms:performance.now()-t});return}const t=performance.now(),r=A.erabu(d.R,d.left);postMessage({no:d.no,D:r.D,nokori:r.nokori,ms:performance.now()-t})};
