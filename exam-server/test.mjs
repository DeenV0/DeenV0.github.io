import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {grade,keys,assemble,parse,pasted} from '../exam/core.mjs'
import {fromCSV} from '../exam/files.mjs'
import {onRequest} from '../functions/api/[[route]].js'
const bank=parse(fromCSV(readFileSync('exam/sample.csv','utf8'))).items
assert.equal(bank.length,12)
assert.equal(grade({items:bank,answers:bank.map(q=>q.key),manual:{}}).min,10)
assert.throws(()=>pasted('Câu 1. Test\nA. x\nB. y\nĐáp án: C'))
assert.throws(()=>keys('1A 1D',2))
assert.deepEqual(keys('2C 1.A',2),['A','C'])
assert.throws(()=>assemble(bank.map(x=>({...x,ctx:'together'})),1))
const origin='https://test.example'
const kv=new Map()
const env={EXAM_ORIGIN:origin,SUPABASE_URL:'https://example.test',SUPABASE_PUBLISHABLE_KEY:'fake',EXAM_SESSIONS:{get:k=>JSON.parse(kv.get(k)||'null'),put:(k,v)=>kv.set(k,v),delete:k=>kv.delete(k)}}
const call=(path,headers={},method='GET',body)=>onRequest({env,request:new Request(origin+'/api/'+path,{headers,method,body})})
assert.equal((await call('records')).status,401)
assert.equal((await call('records',{},'POST')).status,403)
const rejected=await call('callback?code=test')
assert.equal(rejected.status,303)
assert.equal(rejected.headers.get('location'),origin+'/?login=failed')
assert.equal((await call('callback?error=access_denied')).headers.get('location'),origin+'/?login=cancel')
const start=await call('login')
assert.equal(start.status,302)
const verifier=start.headers.get('set-cookie').split(';')[0]
const id=crypto.randomUUID()
globalThis.fetch=async(url,init)=>{
 if(String(url).includes('token?')){
  assert.equal(JSON.parse(init.body).code_verifier,verifier.split('=')[1])
  return Response.json({user:{id,email:'local@example.test'},access_token:'fake-access',refresh_token:'fake-refresh',expires_in:3600})
 }
 assert.equal(init.headers.Authorization,'Bearer fake-access')
 return Response.json([])
}
const cb=await call('callback?code=test',{cookie:verifier})
assert.equal(cb.status,303)
assert.equal(cb.headers.get('location'),origin+'/?login=done')
assert.equal(await cb.text(),'')
const cookie=cb.headers.getSetCookie()[0].split(';')[0]
assert.match(cookie,/^__Host-exam-sid=/)
assert.equal((await (await call('session',{cookie})).json()).user.id,id)
const headers={cookie,origin,'content-type':'application/json'}
const record={id:crypto.randomUUID(),kind:'bank',owner:id,name:'Name',data:{items:bank}}
assert.equal((await call('records',headers,'POST',JSON.stringify(record))).status,200)
assert.equal((await call('records',headers,'POST',JSON.stringify({...record,owner:'other'}))).status,400)
await call('logout',headers,'POST')
assert.equal((await call('records',headers)).status,401)
console.log('ExamLab scoring, parser and simulated authentication passed')
const {matrix}=await import('../exam/core.mjs')
const rows=[...bank,...bank.map(q=>({...q,paper:'2',id:'B'+q.id}))]
const drawn=matrix(rows,bank)
assert.equal(new Set(drawn.map(x=>x.id)).size,12)
assert.deepEqual(drawn.map(x=>x.topic),bank.map(x=>x.topic))
const auth=await call('callback?code=test',{cookie:verifier})
const jar=auth.headers.getSetCookie()[0].split(';')[0]
const confirm={origin,cookie:jar,'X-Confirm-Account':id}
assert.equal((await call('account',{},'DELETE')).status,403)
assert.equal((await call('account',{origin},'DELETE')).status,401)
assert.equal((await call('account',{...confirm,'X-Confirm-Account':crypto.randomUUID()},'DELETE')).status,403)
globalThis.fetch=async()=>new Response('',{status:404})
assert.equal((await call('account',confirm,'DELETE')).status,503)
globalThis.fetch=async(url,init)=>{
 assert.equal(String(url),'https://example.test/rest/v1/rpc/examlab_delete_self')
 assert.equal(init.headers.Authorization,'Bearer fake-access')
 assert.deepEqual(JSON.parse(init.body),{confirm_owner:id})
 return Response.json(true)
}
assert.equal((await call('account',confirm,'DELETE')).status,200)
assert.equal((await (await call('session',{cookie:jar})).json()).user,null)
await import('./audit.test.mjs')
await import('./focus.test.mjs')
await import('./repair.test.mjs')
