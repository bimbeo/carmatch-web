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
       if(table==='customers' && auth?.app_metadata?.customer_phone_verified_at && !Object.keys(filters).length) {
         const rows=Array.isArray(info)?info:[info]
         obj=rows.map(row=>({id:customer,company_id:'org',status:'active',...row}))
       } else if(table==='customers')assert.deepEqual(filters,{company_id:'org',id:customer,status:'active'})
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

function records(table, rows, checks = () => {}) {
 const client=fake(user,missingEmail)()
 return ()=>({...client,from(name){
  if(name!==table)return client.from(name)
  const calls=[]
  return new Proxy({}, {get:(_,method)=>method==='then'?resolve=>{
    checks(calls)
    resolve({data:rows,count:rows?.length})
  }:function(...args){calls.push([method,...args]);return this}})
 }})
}
test('private file lookup requires a live owned record inside the current Auth folder',async t=>{
 env(t,pinned)
 const input={account07:'document',id:customer}
 const file='gplx-001.png'
 const owned=actor+'/'+file
 const db=(path,who=null)=>records('customer_documents',{file_url:path,uploaded_by_auth_user_id:who},calls=>{
   assert.deepEqual(calls.filter(([key])=>key==='eq'||key==='is'),[
    ['eq','company_id','org'],['eq','customer_id',customer],['eq','id',customer],['is','deleted_at',null]
   ])
 })
 assert.deepEqual(await account07(db(owned),'session',input),{status:200,body:{file}})
 for(const client of [db(owned,customer),db(customer+'/'+file),db(actor+'/../'+file),db(actor+'/x%2fy.jpg'),db('https://example.test/'+file),records('customer_documents',null),fake({...user,id:customer})]){
  assert.equal((await account07(client,'session',input)).status,403)
 }
 assert.equal((await account07(none,'session',{...input,id:'bad'})).status,400)
 assert.equal((await account07(none,'session',{...input,file:owned})).status,400)
 assert.equal((await account07(none,'',input)).status,403)
})
test('history preserves CRM status, separates past reservations and includes 12 orders on page one',async t=>{
 env(t,pinned)
 const base={booking_vehicles:[],payment_requests:[],status:'confirmed',pickup_date:'2024-06-01'}
 const rows=Array.from({length:12},(_,id)=>({...base,id}))
 Object.assign(rows[1],{status:'cancelled'})
 Object.assign(rows[2],{pickup_at:'2099-01-01T02:00:00Z'})
 const result=await account07(records('bookings',rows,calls=>{
   assert.deepEqual(calls.at(-1),['range',0,11])
 }), 'session',{account07:'list'})
 assert.equal(result.body.total,12)
 assert.equal(result.body.trips[0].past,true)
 assert.equal(result.body.trips[0].status,'confirmed')
 assert.equal(result.body.trips[1].past,false)
 assert.equal(result.body.trips[2].past,false)
 for(const [group,cmp] of [['upcoming','gte'],['past','lt']]){
   const today=new Date(Date.now()+7*3600000).toISOString().slice(0,10)
   const db=records('bookings',[],calls=>{
    assert.deepEqual(calls.find(([name])=>name==='or'),['or',`pickup_at.${cmp}.${today}T00:00:00+07:00,and(pickup_at.is.null,pickup_date.${cmp}.${today})`])
   })
   await account07(db,'session',{account07:'list',group})
 }
})

test('history only links a public vehicle assigned within the customer company', async t => {
 env(t, pinned)
 const assignment = (id, published, company_id = 'org', assignment_status = 'assigned') => ({
   company_id: 'org', assignment_status, created_at: '2026-01-01',
   vehicles: { id, display_name: 'Fadil', company_id, published, external_refs: { coverImageUrl: 'https://example.test/private' } },
 })
 const rows = [assignment('car1', true), assignment('car2', false), assignment('car3', true, 'other'),
   assignment('car4', true, 'org', 'cancelled')].map((car, id) => ({
     id, booking_vehicles: [car], payment_requests: [], status: 'completed'
   }))
 const {body} = await account07(records('bookings', rows), 'session', {account07: 'list'})
 assert.deepEqual(body.trips.map(t => t.vehicleId), ['car1', null, null, null])
 assert.ok(body.trips.every(t => t.image === null))
})

test('feedback accepts only owned eligible bookings and filters reviews by verified phone',async t=>{
 env(t,pinned)
 const request={account07:'feedback',trip:customer}
 for (const extra of [{trip:'invalid'},{page:'1'},{phone},{customer_id:customer},{group:'all'}]) {
   assert.equal((await account07(none,'session',{...request,...extra})).status,400)
 }
 const ref='CRM-DEMO'
 const bookings=records('bookings',[{id:customer,booking_code:ref,status:'confirmed',return_date:'2024-01-01',booking_vehicles:[],payment_requests:[]}],calls=>{
   assert.deepEqual(calls.find(([op])=>op==='lt'),['lt','return_date',new Date(Date.now()+7*3600000).toISOString().slice(0,10)])
   assert.deepEqual(calls.find(([op])=>op==='like'),['like','booking_code','CRM-%'])
   assert.deepEqual(calls.filter(([op])=>op==='eq'||op==='in'),[
     ['eq','company_id','org'],['eq','customer_id',customer],['eq','id',customer],['in','status',['completed','confirmed']]
   ])
 })()
 const reviews=records('vehicle_reviews',[{booking_ref:ref,rating:4,comment:'Good'}],calls=>{
   assert.deepEqual(calls.filter(([op])=>op==='in'),[
     ['in','booking_ref',[ref]],['in','phone',[phone,'84'+phone.slice(1),'+84'+phone.slice(1)]]
   ])
 })()
 const client=()=>({...bookings,from:table=>(table==='vehicle_reviews'?reviews:bookings).from(table)})
 const result=await account07(client,'session',request)
 assert.equal(result.body.privateReviews,false)
 assert.equal(result.body.items[0].feedback.rating,4)
 assert.equal(result.body.items[0].feedbackKey,customer)
 assert.equal((await account07(records('bookings',[]),'session',request)).body.items.length,0)
})

test('11 past confirmed CRM trips can be reviewed without reclassifying the twelfth cancelled booking', async t=>{
 env(t,pinned)
 const base={status:'confirmed',return_date:'2025-11-10',booking_vehicles:[],payment_requests:[]}
 const rows=Array.from({length:12},(_,i)=>({...base,id:String(i),booking_code:'CRM-'+i}))
 rows[1].status='cancelled'
 const {body}=await account07(records('bookings',rows),'session',{account07:'list'})
 assert.equal(body.total,12)
 assert.equal(body.trips.filter(row=>row.feedbackKey).length,11)
 assert.equal(body.trips[0].status,'confirmed')
 assert.equal(body.trips[1].feedbackKey,undefined)
 const other=[
   {status:'completed'}, {return_date:new Date(Date.now()+7*3600000).toISOString().slice(0,10)},
   {return_date:null}, {return_date:'2099-02-03'}, {booking_code:null}, {booking_code:'OTHER'},
   {status:'running'}, {status:'pending_deposit'}, {status:'rejected'}, {status:'draft'}
 ].map((entry,i)=>({...base,id:String(i),booking_code:'CRM-'+i,...entry}))
 const list=await account07(records('bookings',other),'session',{account07:'list'})
 assert.deepEqual(list.body.trips.filter(row=>row.feedbackKey).map(row=>row.id),['0'])
 await account07(records('bookings',[],calls=>{
   assert.deepEqual(calls.find(([op])=>op==='in'),['in','status',['completed']])
   assert.equal(calls.some(([op])=>op==='lt'),false)
 }), 'session',{account07:'list',group:'completed'})
})

test('referral timeline includes only scoped returning leads without changing reward credit', async t => {
  env(t)
  const db = fake()()
  const original = db.from
  const calls = []
  db.from = table => {
    if (!['website_leads', 'referral_rewards'].includes(table)) return original(table)
    const filters = {}
    const query = {
      select(fields) { this.fields = fields; return this },
      eq(k,v) { filters[k] = v; return this },
      is(k,v) { filters[k] = v; return this },
      order(k,v) { this.orderBy = [k,v]; return this },
      limit(n) { this.max = n; return this },
      then(done) {
        calls.push({table,filters})
        if (table === 'website_leads') {
          assert.equal(this.fields, 'created_at')
          assert.equal(this.max, 20)
          assert.deepEqual(this.orderBy, ['created_at',{ascending:false}])
          return done({data:[{created_at:'2026-12-18T10:00:00Z',phone:'private'}]})
        }
        if (this.fields === 'reward_value') return done({data:[{reward_value:100000}]})
        return done({data:Array.from({length:20},(_,i)=>({
          status:i===0?'pending':'paid',created_at:'2026-12-18T'+(9-Math.floor(i/3)).toString().padStart(2,'0')+':00:00Z',
        }))})
      },
    }
    return query
  }
  const result = await account07(()=>db,'session',{account07:'referrals'})
  assert.equal(result.body.credit,100000)
  assert.equal(result.body.history.length,20)
  assert.deepEqual(result.body.history[0],{status:'returning',created_at:'2026-12-18T10:00:00Z'})
  assert.equal(result.body.history[1].status,'pending')
  assert.deepEqual(calls.find(c=>c.table==='website_leads').filters,{
    form_type:'booking','pricing_snapshot->>referrer_company_id':'org',
    'pricing_snapshot->>referrer_customer_id':customer,'pricing_snapshot->>referral_status':'returning',
  })
})

test('search rejects malformed ranges and private selectors before accessing data', async t => {
  env(t,pinned)
  for(const params of [{from:'2026-02-30'}, {from:'2026-12-01',to:'2025-01-01'}, {q:['foo']}, {q:'a'.repeat(101)}, {customer_id:actor}])
    assert.equal((await account07(none,'session',{account07:'list',...params})).status,400)
})

test('search paginates matches across batches and uses the pickup day in Vietnam', async t => {
  env(t,pinned)
  const rows=Array.from({length:115},(_,i)=>({id:String(i),booking_code:'CRM-'+i,status:'completed',
    pickup_at:'2026-12-18T17:00:00Z',pickup_location_text:i>=100?'Sơn Trà, Đà Nẵng':'Hà Nội',
    web_code:'CMOTTL-'+i,booking_vehicles:[],payment_requests:[]}))
  function client(){
    const db=fake(user,missingEmail)()
    return {...db,from(table){
      if(table!=='bookings')return db.from(table)
      const scope={}
      return new Proxy({},{get:(_,name)=>function(a,b){
        if(name==='eq')scope[a]=b
        if(name==='range'){
          assert.deepEqual(scope,{company_id:'org',customer_id:customer})
          return {data:rows.slice(a,b+1),count:rows.length}
        }
        return this
      }})
    }}
  }
  const query={account07:'list',q:'son tra',from:'2026-12-19',to:'2026-12-19'}
  const page=async params=>(await account07(client,'session',{...query,...params})).body
  assert.equal((await page({})).total,15)
  assert.deepEqual((await page({page:'1'})).trips.map(t=>t.id),['112','113','114'])
  assert.equal((await page({q:'cmottl-114'})).trips[0].id,'114')
  assert.equal((await page({from:'2026-12-18',to:'2026-12-18'})).total,0)
})
test('rejected document gives a safe hint without exposing review notes',async t=>{
  env(t,pinned)
  const notes=['Ảnh mờ, riêng tư','thiếu góc, riêng tư','nhầm mặt, riêng tư','riêng tư']
  const db=records('customer_documents',notes.map(review_note=>({review_status:'rejected',review_note})))
  const {body}=await account07(db,'session',{account07:'documents'})
  assert.doesNotMatch(JSON.stringify(body),/riêng tư/)
  for(const [i,re] of [/chưa rõ/,/bốn góc/,/đúng mặt/,/Liên hệ/].entries())assert.match(body.documents[i].hint,re)
})
test('review eligibility switches at midnight in Vietnam',async t=>{
  env(t,pinned)
  t.mock.timers.enable({apis:['Date'],now:Date.parse('2026-12-18T16:59:59Z')})
  const db=records('bookings',[{id:customer,status:'confirmed',booking_code:'CRM-TEST',return_date:'2026-12-18',booking_vehicles:[],payment_requests:[]}])
  const key=async()=>(await account07(db,'session',{account07:'list'})).body.trips[0].feedbackKey
  assert.equal(await key(),undefined)
  t.mock.timers.tick(1000)
  assert.equal(await key(),customer)
})

test('temporary auth failure does not report that a member is outside the pilot', async t => {
  env(t);
  const db = status => () => ({ auth: { getUser: async () => ({ error: { status } }) } });
  for (const status of [0, 429, 503]) {
    await assert.rejects(account07(db(status), 'session', { account07: 'pilot' }));
  }
  assert.deepEqual((await account07(db(401), 'session', { account07: 'pilot' })).body, disabled);
});

test('a pilot using SMS proof loses access when the verified phone or CRM link changes', async t => {
 env(t)
 const timestamp='2026-01-01T00:00:00.123Z'
 const auth={...user,phone,phone_confirmed_at:timestamp,app_metadata:{...user.app_metadata,customer_phone_verified_at:timestamp}}
 const links=[{auth_user_id:actor,company_id:'org',customer_id:customer,phone_verified_at:'2026-01-01T00:00:00.123+00:00'}]
 assert.equal((await account07(fake(auth,profile,links),'session',{account07:'pilot'})).body.enabled,true)
 for(const db of [fake(auth), fake({...auth,phone:'0900000102'},profile,links),fake(auth,profile,[{...links[0],phone_verified_at:null}])]){
   assert.equal((await account07(db,'session',{account07:'dashboard'})).status,403)
 }
})

test('a pilot can reopen an email-less CRM history only with the same Google and verified phone link', async t => {
  env(t)
  const timestamp = '2026-12-27T11:20:30.000Z'
  const metadata = {...user.app_metadata, customer_phone_verified_at:timestamp, customer_identity_binding:binding}
  const auth = {...user, phone:'84'+phone.slice(1), phone_confirmed_at:timestamp, app_metadata:metadata}
  const link = {auth_user_id:actor, customer_id:customer, company_id:'org',
    email_verified_at:user.email_confirmed_at, phone_verified_at:timestamp}
  const db = fake(auth, missingEmail, [link])
  assert.equal((await account07(db,'session',{account07:'pilot'})).body.enabled,true)
  assert.equal((await account07(db,'session',{account07:'list'})).status,200)
  assert.equal((await account07(db,'session',{account07:'documents'})).status,200)
  const nextEmail='other@example.test'
  for (const denied of [
    fake(auth, missingEmail, []),
    fake(auth, missingEmail, [{...link,email_verified_at:null}]),
    fake(auth, missingEmail, [{...link,phone_verified_at:'2026-01-02'}]),
    fake(auth, missingEmail, [{...link,auth_user_id:customer}]),
    fake(auth, [missingEmail,missingEmail], [link]),
    fake(auth, {...missingEmail,status:'inactive'}, [link]),
    fake(auth, {...missingEmail,email:nextEmail}, [link]),
    fake({...auth,app_metadata:{...metadata,customer_identity_binding:undefined}}, missingEmail,[link]),
    fake({...auth,phone_confirmed_at:null}, missingEmail,[link]),
    fake({...auth,email:nextEmail, identities:[{provider:'google',identity_data:{email:nextEmail,email_verified:true}}]}, missingEmail,[link]),
  ]) {
    assert.equal((await account07(denied,'session',{account07:'documents'})).status,403)
  }
  process.env.CM_ACCOUNT_07_PILOT=actor+':'+ '0'.repeat(64)
  assert.equal((await account07(db,'session',{account07:'list'})).status,403)
})
