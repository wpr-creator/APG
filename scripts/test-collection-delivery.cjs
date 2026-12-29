// Check published art dependencies and simulate visits without a school session.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const {gunzipSync}=require('node:zlib')
for(const family of ['madison','hamilton'])for(let i=0;i<3;i++){
  const path='assets/'+family+'/'+i
  const model=fs.readFileSync(path+'.glb')
  assert.equal(model.toString('ascii',0,4),'glTF')
  assert.equal(model.readUInt32LE(8),model.length)
  assert.equal(fs.readFileSync(path+'.png').toString('hex',0,8),'89504e470d0a1a0a')
}
const santa=gunzipSync(fs.readFileSync('assets/norad/santa.html.gz')).toString()
for(const text of ['id=model','id=exit','https://www.noradsanta.org/','apg-collectible-','norad-santa'])assert(santa.includes(text))
const src=fs.readFileSync('assets/hamilton/visit.js','utf8')
  .replace(/^import .*$/gm,'').replace(/await import\('[^']+'\)/,'holiday')
  .replace(/await import\('\.\/reveal\.js\?v=receipts-r[a-f0-9]{12}'\)/,'{celebrate:globalThis.celebrate}')
  .replace(/\nstart\(\)\s*$/,'')
async function check(mode){
  const calls=[]
  let token='a.stub',visible=false
  const ctx={
    addEventListener(){},clearTimeout(){},setTimeout(){},AbortSignal,scoreEndpoint:'mock',
    document:{querySelector:()=>mode==='busy'},
    getStudentSession:()=>token?{token,expires:Date.now()+10000}:null,
    localStorage:{removeItem:()=>{token=null}},dispatchEvent(){},Event,
    holiday:{dispatch:()=>({ready:Promise.resolve(),cancel(){}})},
    fetch:async(_,options)=>{
      const {type}=JSON.parse(options.body)
      calls.push(type)
      if(type==='madison-new'){
        if(mode==='offline')throw Error('temporary failure')
        if(mode==='switch')token='b.stub'
        if(['switch','expired'].includes(mode))return {ok:true,json:()=>({result:'error',message:'Sign in again'})}
      }
      return {ok:true,json:()=>({result:'success',key:'offer',editions:[1,2,0]})}
    },
    celebrate(earned,seen){
      visible=true
      if(mode!=='dismiss'){seen();seen()}
      return {addEventListener:(_,resolve)=>resolve(),close(){}}
    }
  }
  ctx.window=ctx.top=ctx
  vm.runInNewContext(src,ctx)
  await ctx.visit()
  if(mode==='switch')assert.equal(token,'b.stub')
  if(mode==='expired')assert.equal(token,null)
  if(['busy','expired','switch'].includes(mode))assert(!visible)
  return calls
}
;(async()=>{
  assert.deepEqual(await check('busy'),[])
  assert.deepEqual(await check('switch'),['madison-new'])
  assert.deepEqual(await check('expired'),['madison-new'])
  assert.deepEqual(await check('offline'),['madison-new','hamilton-new','hamilton-seen'])
  assert.deepEqual(await check('dismiss'),['madison-new','hamilton-new'])
  assert.deepEqual(await check('normal'),['madison-new','madison-seen','hamilton-new','hamilton-seen'])
  console.log('Collectible art, account isolation, independent offers and receipts passed.')
})().catch(e=>{console.error(e);process.exitCode=1})
