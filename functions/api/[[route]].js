// Cloudflare Pages Functions. This code is never needed by the static guest build.
const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/
const b64=bytes=>btoa(String.fromCharCode(...new Uint8Array(bytes))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
const secret=()=>b64(crypto.getRandomValues(new Uint8Array(32)))
const cookie=(key,value,suffix='')=>'__Host-exam-'+key+'='+value+'; Secure; HttpOnly; Path=/; SameSite=Lax'+suffix
const json=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{'content-type':'application/json','cache-control':'private, no-store','x-content-type-options':'nosniff'}})
const fail=(status=400)=>json({ok:false},status)
export async function onRequest({request:req,env}){
 const url=new URL(req.url)
 const {SUPABASE_URL:host,SUPABASE_PUBLISHABLE_KEY:apikey,EXAM_SESSIONS:sessions,EXAM_ORIGIN:origin}=env
 const path=url.pathname
 if(!origin||url.origin!==origin||!host||!apikey||!sessions)return fail(503)
 if(!['GET','POST','DELETE'].includes(req.method))return fail(405)
 if(req.method!=='GET'&&req.headers.get('Origin')!==origin)return fail(403)
 const value=k=>req.headers.get('cookie')?.split(/; */).find(x=>x.startsWith('__Host-exam-'+k+'='))?.split('=')[1]
 const sid=value('sid')
 async function exchange(data){
  const resp=await fetch(host+'/auth/v1/token?grant_type='+(data.auth_code?'pkce':'refresh_token'),{method:'POST',headers:{apikey,'content-type':'application/json'},body:JSON.stringify(data)})
  if(!resp.ok)return null
  const row=await resp.json()
  if(!row.user?.id||!row.access_token||!row.refresh_token)return null
  return {user:{id:row.user.id,email:row.user.email},access:row.access_token,refresh:row.refresh_token,expires:Date.now()+row.expires_in*1000}
 }
 function finishLogin(result,id){
  const headers=new Headers({location:origin+'/?login='+result,'cache-control':'private, no-store','referrer-policy':'no-referrer'})
  if(id)headers.append('set-cookie',cookie('sid',id))
  headers.append('set-cookie',cookie('pkce','','; Max-Age=0'))
  return new Response(null,{status:303,headers})
 }
 try{
  if(path==='/api/login'&&req.method==='GET'){
   const verifier=secret()
   const target=new URL(host+'/auth/v1/authorize')
   target.search=new URLSearchParams({provider:'google',redirect_to:origin+'/api/callback',code_challenge_method:'s256',code_challenge:b64(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier)))})
   return new Response(null,{status:302,headers:{location:target.href,'cache-control':'no-store','set-cookie':cookie('pkce',verifier,'; Max-Age=600')}})
  }
  if(path==='/api/callback'&&req.method==='GET'){
   const verifier=value('pkce'),code=url.searchParams.get('code')
   if(!code||!verifier)return finishLogin(url.searchParams.get('error')==='access_denied'?'cancel':'failed')
   const session=await exchange({auth_code:code,code_verifier:verifier})
   if(!session)return finishLogin('failed')
   session.loginAt=Date.now()
   const id=secret()
   await sessions.put(id,JSON.stringify(session),{expirationTtl:86400})
   return finishLogin('done',id)
  }
  const session=sid&&/^[A-Za-z0-9_-]{43}$/.test(sid)?await sessions.get(sid,'json'):null
  if(path==='/api/logout'&&req.method==='POST'){
   if(session){
    await sessions.delete(sid)
    await fetch(host+'/auth/v1/logout?scope=local',{method:'POST',headers:{apikey,Authorization:'Bearer '+session.access}}).catch(()=>{})
   }
   const r=json({ok:true});r.headers.set('set-cookie',cookie('sid','','; Max-Age=0'));return r
  }
  if(session&&session.expires<Date.now()+60000){
   const next=await exchange({refresh_token:session.refresh})
   if(!next||next.user.id!==session.user.id)return fail(401)
   Object.assign(session,next)
   await sessions.put(sid,JSON.stringify(session),{expirationTtl:86400})
  }
  if(path==='/api/session'&&req.method==='GET')return json({ready:true,user:session?.user||null})
  if(!session)return fail(401)
  if(path==='/api/account'&&req.method==='DELETE'){
   if(!session.loginAt||Date.now()-session.loginAt>600000)return fail(401)
   if(req.headers.get('X-Confirm-Account')!==session.user.id)return fail(403)
   const deleted=await fetch(host+'/rest/v1/rpc/examlab_delete_self',{
    method:'POST',headers:{apikey,Authorization:'Bearer '+session.access,'content-type':'application/json'},
    body:JSON.stringify({confirm_owner:session.user.id})
   })
   if(!deleted.ok)return fail(503)
   if(await deleted.json()!==true)return fail(401)
   try{await sessions.delete(sid)}catch{ /* expired KV entries are removed by TTL */ }
   const response=json({ok:true})
   response.headers.set('set-cookie',cookie('sid','','; Max-Age=0'))
   return response
  }
  if(path!=='/api/records')return fail(404)
  const owner=session.user.id
  const api=new URL(host+'/rest/v1/examlab_records')
  api.searchParams.set('owner','eq.'+owner)
  const headers={apikey,Authorization:'Bearer '+session.access,'content-type':'application/json'}
  const id=url.searchParams.get('id')
  if(id&&!uuid.test(id))return fail()
  if(id)api.searchParams.set('id','eq.'+id)
  if(req.method==='GET'){
   api.searchParams.set('select',id?'kind,name,data':'id,name,kind,updated_at')
   api.searchParams.set('order','updated_at.desc')
   const result=await fetch(api,{headers})
   if(!result.ok)return fail(403)
   const rows=await result.json()
   return id?(rows.length?json(rows[0]):fail(404)):json(rows)
  }
  if(req.method==='DELETE'){
   if(!id)return fail()
   const result=await fetch(api,{method:'DELETE',headers})
   return result.ok?json({ok:true}):fail(403)
  }
  if(id||!req.headers.get('content-type')?.startsWith('application/json'))return fail()
  if(Number(req.headers.get('content-length'))>2000000)return fail(413)
  const body=await req.text()
  if(new TextEncoder().encode(body).length>2000000)return fail(413)
  const x=JSON.parse(body)
  if(!uuid.test(x.id)||x.owner!==owner||typeof x.name!=='string'||x.name.length>140||!['bank','draft','result'].includes(x.kind)||!Array.isArray(x.data?.items)||!x.data.items.length||x.data.items.length>2000||(x.data.paper&&!(x.kind==='result'&&x.data.receipt)))return fail()
  api.search='?on_conflict=owner,id'
  headers.Prefer='resolution=merge-duplicates,return=minimal'
  const result=await fetch(api,{headers,method:'POST',body:JSON.stringify({id:x.id,owner,kind:x.kind,name:x.name,data:x.data,updated_at:new Date().toISOString()})})
  return result.ok?json({ok:true}):fail(403)
 }catch{return path==='/api/callback'?finishLogin('failed'):fail(502)}
}
