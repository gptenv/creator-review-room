import {createHash} from 'node:crypto';

const safe = (value,max=500) => String(value??'').trim().slice(0,max);
export function createReview({project,client,asset,version,reviewer='client',dueDate=null}={}) {
  if(!safe(project)||!safe(asset)||!safe(version)) throw new Error('project, asset, and version are required.');
  return {reviewId:createHash('sha256').update(`${project}\0${asset}\0${version}\0${reviewer}`).digest('hex').slice(0,16),project:safe(project),client:safe(client),asset:safe(asset),version:safe(version),reviewer:safe(reviewer),dueDate:dueDate?safe(dueDate,30):null,status:'awaiting_review',createdAt:new Date().toISOString(),mediaStored:false};
}

export function compareVersions({versions=[]}={}) {
  if(!Array.isArray(versions)||versions.length<2||versions.length>100) throw new Error('Provide between 2 and 100 versions.');
  const normalized=versions.map((v,i)=>({version:safe(v.version||`v${i+1}`,100),filename:safe(v.filename,300),sha256:safe(v.sha256,128).toLowerCase(),durationSeconds:Number(v.durationSeconds)||null,notes:safe(v.notes,1000)}));
  for(const v of normalized) if(v.sha256&&!/^[0-9a-f]{64}$/.test(v.sha256)) throw new Error(`Invalid SHA-256 for ${v.version}.`);
  return {versions:normalized.map((v,i)=>({...v,changedFromPrevious:i===0?null:v.sha256&&normalized[i-1].sha256?v.sha256!==normalized[i-1].sha256:null,durationDeltaSeconds:i===0||v.durationSeconds===null||normalized[i-1].durationSeconds===null?null:Number((v.durationSeconds-normalized[i-1].durationSeconds).toFixed(3))})),method:'Metadata/hash comparison only; no media bytes are received or visually compared.'};
}

export function parseTimestamp(value){const s=String(value);const m=s.match(/^(?:(\d+):)?(\d{1,2}):(\d{2})(?:[,.](\d{1,3}))?$/);if(!m)throw new Error(`Invalid timestamp: ${value}`);return Number(m[1]||0)*3600+Number(m[2])*60+Number(m[3])+Number((`0.${m[4]||0}`));}
export function formatTimestamp(sec){const ms=Math.round(sec*1000);const h=Math.floor(ms/3600000),m=Math.floor(ms%3600000/60000),s=Math.floor(ms%60000/1000),f=ms%1000;return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}.${String(f).padStart(3,'0')}`;}

export function normalizeComments({comments=[],durationSeconds=null}={}) {
  if(!Array.isArray(comments)||comments.length>500) throw new Error('comments must be an array of up to 500 items.');
  const rows=comments.map((c,i)=>{const start=parseTimestamp(c.timestamp);const end=c.endTimestamp?parseTimestamp(c.endTimestamp):null;if(end!==null&&end<start)throw new Error(`Comment ${i+1}: endTimestamp precedes timestamp.`);if(durationSeconds!==null&&start>Number(durationSeconds))throw new Error(`Comment ${i+1}: timestamp exceeds asset duration.`);return {id:safe(c.id||`C${i+1}`,80),timestamp:formatTimestamp(start),startSeconds:start,endTimestamp:end===null?null:formatTimestamp(end),author:safe(c.author||'Reviewer',100),text:safe(c.text,2000),category:safe(c.category||'edit',80),priority:['urgent','high','normal','low'].includes(c.priority)?c.priority:'normal',status:'open',assignee:safe(c.assignee,100)||null};});
  const sorted=[...rows].sort((a,b)=>a.startSeconds-b.startSeconds);
  return {comments:sorted,openCount:sorted.length,byPriority:Object.fromEntries(['urgent','high','normal','low'].map(p=>[p,sorted.filter(x=>x.priority===p).length])),byCategory:Object.fromEntries([...new Set(sorted.map(x=>x.category))].map(k=>[k,sorted.filter(x=>x.category===k).length]))};
}

export function mapCommentsToCaptions({comments=[],vtt=''}={}) {
  const cues=[];const lines=String(vtt).replace(/^\uFEFF/,'').split(/\r?\n/);
  for(let i=0;i<lines.length;i++){const m=lines[i].match(/((?:\d+:)?\d{2}:\d{2}[,.]\d{3})\s+-->\s+((?:\d+:)?\d{2}:\d{2}[,.]\d{3})/);if(!m)continue;let body=[];while(i+1<lines.length&&lines[i+1].trim())body.push(lines[++i].replace(/<[^>]*>/g,''));cues.push({start:parseTimestamp(m[1]),end:parseTimestamp(m[2]),text:body.join(' ')});}
  return comments.map(c=>{const t=parseTimestamp(c.timestamp);return {...c,captionContext:cues.filter(q=>q.start<=t&&q.end>=t).map(q=>q.text),nearbyCues:cues.filter(q=>Math.abs(q.start-t)<=2).slice(0,5).map(q=>({timestamp:formatTimestamp(q.start),text:q.text}))};});
}

export function buildRevisionQueue({comments=[],maxItems=100}={}) {
  const priority={urgent:0,high:1,normal:2,low:3};
  return [...comments].slice(0,500).sort((a,b)=>(priority[a.priority]??2)-(priority[b.priority]??2)||parseTimestamp(a.timestamp)-parseTimestamp(b.timestamp)).slice(0,maxItems).map((c,i)=>({...c,queuePosition:i+1,editorInstruction:`${c.timestamp}: ${c.text}`}));
}

export function transitionApproval({status,to,actor='reviewer',reason=''}={}) {
  const allowed={draft:['in_review'],in_review:['changes_requested','approved'],changes_requested:['in_review'],approved:['delivered'],delivered:['archived'],archived:[]};
  if(!allowed[status]?.includes(to))throw new Error(`Invalid approval transition: ${status} → ${to}.`);
  return {from:status,to,actor:safe(actor,100),reason:safe(reason,1000),at:new Date().toISOString()};
}

export function checkUsageRights({rights=[],publishDate=null}={}) {
  const date=publishDate?new Date(publishDate):new Date();if(Number.isNaN(date.getTime()))throw new Error('publishDate must be a date.');
  return rights.map((r,i)=>{const start=r.start?new Date(r.start):null;const end=r.end?new Date(r.end):null;const active=(!start||start<=date)&&(!end||end>=date);return {asset:safe(r.asset||`asset-${i+1}`,200),platform:safe(r.platform||'unspecified',100),start:r.start||null,end:r.end||null,active,issue:active?null:'Usage window does not cover the selected publish date.',evidence:safe(r.evidence,500)};});
}

export function makeClientHandoff({project,client,asset,version,comments=[],approval='in_review',dueDate=null}={}) {
  const queue=buildRevisionQueue({comments});return {project:safe(project),client:safe(client),asset:safe(asset),version:safe(version),approval,dueDate,revisionCount:queue.length,revisionQueue:queue,clientMessage:`Review ${safe(asset)} (${safe(version)}). Add feedback with timestamps, then reply with either approval or requested changes.`,mediaStored:false,warning:'This handoff is a structured text report; it does not host or share video files.'};
}
