import login from './login.html'
const cookie='__Host-dq'
export async function auth(req,env){
 const url=new URL(req.url),db=env.DB,now=Date.now()
 const token=req.headers.get('Cookie')?.match(/(?:^|; *)__Host-dq=([0-9a-f]{64})(?:;|$)/)?.[1]
 const back=(path,value)=>new Response(null,{status:303,headers:{Location:path,'Cache-Control':'no-store',...(value===undefined?{}:{'Set-Cookie':cookie+'='+value+'; Secure; HttpOnly; SameSite=Lax; Path=/; Max-Age='+(value?2592000:0)})}})
 const origin=req.headers.get('Origin')
 const localForm=req.method==='POST'&&['/login','/logout'].includes(url.pathname)&&req.headers.get('Sec-Fetch-Site')==='same-origin'&&(!origin||origin==='null')
 if(!['GET','HEAD'].includes(req.method)&&origin!==url.origin&&!localForm)return new Response(null,{status:403})
 if(req.method==='POST'&&url.pathname==='/logout'){
 if(token)await db.prepare('DELETE FROM sessions WHERE token=?').bind(token).run()
 return back('/','')
 }
 if(req.method==='POST'&&url.pathname==='/login'){
 const f=await req.formData(),bucket=Math.floor(now/300000)+':'+(req.headers.get('cf-connecting-ip')||'global')
 const attempts=await db.prepare('INSERT INTO attempts(bucket,hits) VALUES(?,1) ON CONFLICT(bucket) DO UPDATE SET hits=hits+1 RETURNING hits').bind(bucket).first()
 if(attempts.hits>5)return back('/?wait')
 if(!env.DQ_PASS||f.get('username')!=='developer'||f.get('password')!==env.DQ_PASS)return back('/?error')
 const sid=Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('')
 await db.prepare('INSERT INTO sessions(token,expires) VALUES (?,?)').bind(sid,now+2592000000).run()
 await db.prepare('DELETE FROM sessions WHERE expires<=?').bind(now).run()
 await db.prepare('DELETE FROM attempts WHERE bucket=? OR bucket<?').bind(bucket,String(Math.floor(now/300000))).run()
 return back('/',sid)
 }
 if(token&&await db.prepare('SELECT 1 FROM sessions WHERE token=? AND expires>?').bind(token,now).first())return null
 return url.pathname==='/'?new Response(login,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'private, no-store','Referrer-Policy':'strict-origin-when-cross-origin'}}):new Response(null,{status:401})
}
