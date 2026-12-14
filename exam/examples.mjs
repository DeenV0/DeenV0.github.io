import {parse} from './core.mjs'
import {fromCSV} from './files.mjs'

export function profile(items,key){
 const confidence=Array(items.length).fill('sure')
 for(const i of key==='A'?[4,9]:[1,7])confidence[i]='unsure'
 for(const i of key==='A'?[2]:[0,5,10])confidence[i]='guess'
 return {
  name:'Mô phỏng · '+(key==='A'?'An':'Minh'),simulated:true,
  id:crypto.randomUUID(),items,confidence,answers:['B','A','C','32','B','A','B','A','C','D','D','A'],
  flags:[],manual:{},body:'',mark:'',started:0,finished:96000
 }
}
export async function example(key){
 const path=key==='shuffle'?'demo/24-ma-de.csv':key==='bank'?'demo/audit.csv':'sample.csv'
 const response=await fetch(new URL(path,import.meta.url))
 if(!response.ok)throw Error('Không tải được mẫu')
 const data=parse(fromCSV(await response.text()))
 return key==='bank'||key==='shuffle'?{...data,simulated:true}:profile(data.items,key)
}
