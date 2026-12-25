// 二进制资源以 base64 存成 json，公开分享时也能正常读取
export async function bin(u){const r=await fetch(u);if(!r.ok)throw new Error(u+' '+r.status);const s=atob(await r.json()),n=s.length,b=new Uint8Array(n);for(let i=0;i<n;i++)b[i]=s.charCodeAt(i);return b.buffer}
