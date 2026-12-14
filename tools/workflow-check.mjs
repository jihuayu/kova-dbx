import { readFileSync } from 'node:fs';
import { checkTransition } from './workflow-policy.mjs';
try {
  if(process.argv.length!==3)throw Error('usage: node tools/workflow-check.mjs REQUEST.json');
  const config=JSON.parse(readFileSync(new URL('../config/workflow.json',import.meta.url),'utf8'));
  const lanes=JSON.parse(readFileSync(new URL('../config/lanes.json',import.meta.url),'utf8'));
  const {goal,request,receipts}=JSON.parse(readFileSync(process.argv[2],'utf8'));
  const result=checkTransition(config,lanes,goal,request,receipts);
  console.log(JSON.stringify(result,null,2));
  process.exitCode=result.ok?0:1;
} catch(e) { console.error(e.message);process.exitCode=2; }
