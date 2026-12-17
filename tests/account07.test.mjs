import { createHash } from 'node:crypto';
import test from 'node:test';
import assert from 'node:assert/strict';
import {account07} from '../api/_account07.js';
import handler from '../api/customer-discount.js';

const actor='10000000-0000-4000-8000-000000000001';
const customer='20000000-0000-4000-8000-000000000002';
const email='example@example.test';
const phone='0900000101';
const user={id:actor,email,email_confirmed_at:'2026-01-01',app_metadata:{customer_id:customer,customer_phone:phone},
  identities:[{provider:'google',identity_data:{email,email_verified:true}}]};
const profile={full_name:'Minh Anh',email,normalized_phone:phone,phone};
const disabled={enabled:false};
const none=()=>assert.fail('Unexpected connection');
function env(t,ids=actor){
 const original=process.env.CM_ACCOUNT_07_PILOT
 process.env.CM_ACCOUNT_07_PILOT=ids
 t.after(()=>{if(original===undefined)delete process.env.CM_ACCOUNT_07_PILOT;else process.env.CM_ACCOUNT_07_PILOT=original})
}
function fake(auth=user,info=profile,links=[]){
 return ()=>({auth:{getUser:async token=>({data:{user:token==='session'?auth:null}})},from(table){
    let obj={companies:{id:'org'},customers:info,customer_accounts:links,customer_documents:[
      {document_type:'gplx',review_status:'approved',file_url:'never-expose',created_at:'2026-10-01'}],bookings:[]}[table]
    assert.notEqual(obj,undefined)
    const filters={}
    return new Proxy({}, {get:(_,name)=>name==='then'?resolve=>{
       if(table==='customers')assert.deepEqual(filters,{company_id:'org',id:customer,status:'active'})
       if(['customer_documents','bookings'].includes(table))assert.deepEqual(filters,{company_id:'org',customer_id:customer})
       resolve({data:obj,count:0})
    }:function(...args){if(name==='eq')filters[args[0]]=args[1];return this}})
 }})
}
test('no pilot IDs, anonymous and invalid allowlists do not access DB',async t=>{
 env(t,'*,true,admin')
 assert.deepEqual((await account07(none,'session',{account07:'pilot'})).body,disabled)
 for(const action of ['dashboard','list','wallet','referrals','documents','rewards']){
  assert.equal((await account07(none,'session',{account07:action})).status,403)
 }
 process.env.CM_ACCOUNT_07_PILOT=actor
 assert.equal((await account07(none,'',{account07:'dashboard'})).status,403)
})
test('API pilot is private, no-store and disabled by default',async t=>{
 env(t,'')
 const res={headers:{},setHeader(k,v){this.headers[k]=v},status(code){this.code=code;return this},json(v){this.body=v}}
 await handler({method:'GET',headers:{},query:{account07:'pilot'}},res)
 assert.deepEqual(res.body,disabled)
 assert.equal(res.code,200)
 assert.match(res.headers['Cache-Control'],/private, no-store/)
})
test('client role, phone, customer override and unknown actions never grant access',async t=>{
 env(t)
 for(const input of [{role:'admin'},{customer_id:customer},{phone},{account07:'saveFeedback'},{account07:'list',group:'__proto__'},{account07:'rewards',page:'-1'}])
 assert.equal((await account07(none,'session',{account07:'pilot',...input})).status,400)
})
test('pilot checks Google identity, CRM, verified email and customer mapping on each request',async t=>{
 env(t)
 for(const db of [fake(null),fake({...user,id:customer}),fake({...user,identities:[]}),fake({...user,email_confirmed_at:null}),fake({...user,app_metadata:{},user_metadata:user.app_metadata}),fake(user,{...profile,email:'other@test.local'}),fake(user,{...profile,phone:'0900000102'}),fake(user,profile,[{auth_user_id:customer,company_id:'org',customer_id:customer}])]){
   assert.deepEqual((await account07(db,'session',{account07:'pilot'})).body,disabled)
   assert.equal((await account07(db,'session',{account07:'list'})).status,403)
 }
})
test('matched pilot can read own trips and document metadata, never file URLs',async t=>{
 env(t)
 assert.equal((await account07(fake(),'session',{account07:'pilot'})).body.enabled,true)
 assert.deepEqual((await account07(fake(),'session',{account07:'list',group:'completed',page:'0'})).body.trips,[])
 const result=await account07(fake(),'session',{account07:'documents'})
 assert.equal(result.body.documents[0].state,'approved')
 assert.doesNotMatch(JSON.stringify(result),/never-expose/)
})

const missingEmail = {...profile,email:null};
const binding = createHash('sha256').update(['cm07-v1',actor,customer,email,phone].join('|')).digest('hex');
const pinned = actor + ':' + binding;
test('an empty CRM email requires the verified Google pilot and its exact server-side binding',async t=>{
 env(t)
 const pilot = async db => (await account07(db,'session',{account07:'pilot'})).body.enabled
 assert.equal(await pilot(fake(user,missingEmail)), false)
 process.env.CM_ACCOUNT_07_PILOT=pinned
 assert.equal(await pilot(fake(user,missingEmail)), true)
 assert.equal(await pilot(fake()), true)
 assert.equal(await pilot(fake({...user,id:customer},missingEmail)), false)
 assert.equal(await pilot(fake({...user,email_confirmed_at:null},missingEmail)), false)
 assert.equal(await pilot(fake({...user,identities:[]},missingEmail)), false)
 assert.equal(await pilot(fake(user,{...profile,email:'other@example.test'})), false)
 assert.equal(await pilot(fake(user,missingEmail,[{auth_user_id:customer,company_id:'org',customer_id:customer}])), false)
 assert.deepEqual((await account07(fake(user,missingEmail),'session',{account07:'list'})).body.trips,[])
})
test('binding cannot be reused after remapping customer, phone or Google address even if CRM matches',async t=>{
 env(t,pinned)
 const changed='another@example.test'
 const nextPhone='0900000102'
 for (const db of [
   fake({...user,app_metadata:{...user.app_metadata,customer_id:actor}}),
   fake({...user,app_metadata:{...user.app_metadata,customer_phone:nextPhone}},{...profile,phone:nextPhone,normalized_phone:nextPhone}),
   fake({...user,email:changed,identities:[{provider:'google',identity_data:{email:changed,email_verified:true}}]},{...profile,email:changed}),
   fake({...user,id:customer},missingEmail),
 ]) assert.equal((await account07(db,'session',{account07:'documents'})).status,403)
})
test('malformed or duplicate pilot entries never downgrade a binding to ordinary access',async t=>{
 env(t)
 for(const entry of [actor+':',actor+':abc',pinned+':extra',pinned+','+actor,actor+','+pinned,actor+':bad,'+actor]){
   process.env.CM_ACCOUNT_07_PILOT=entry
   assert.equal((await account07(none,'session',{account07:'dashboard'})).status,403)
 }
})
