import test from 'node:test';
import assert from 'node:assert/strict';
import {checkLeap} from '../tools/leap.mjs';
const pair = {assessments:{benchmark:'voice',challenger:'image',simple:'generic'},benchmark:'Garden Club',challenger:'Closing Credits',firstUse:'Garden Club. Bring the spare seeds.',secondUse:'Closing Credits. Add your name to the harvest roll.'};
test('Equivalent names cannot pass by changing case or punctuation',()=>{
  assert.notEqual(checkLeap({...pair,challenger:'garden-club!'}), checkLeap(pair));
  assert.equal(checkLeap({...pair,challenger:'Ｇarden club'}),checkLeap({...pair,challenger:pair.benchmark}));
});
test('A copied example and a label swap trigger separate feedback',()=>{
  const replies = [pair,{...pair,secondUse:pair.firstUse},{...pair,secondUse:pair.firstUse.replace(pair.benchmark,pair.challenger)}].map(checkLeap);
  assert.equal(new Set(replies).size,3);
});
test('Two lines can share a locked name and no draft is echoed',()=>{
  const choice={...pair,firstUse:'Birch. Garden Club and a member card.',secondUse:'Birch. Closing Credits on the harvest roll.',source:'private',notes:'private'};
  assert.equal(checkLeap(choice),checkLeap(pair));
  for (const value of Object.values(choice).filter(v=>typeof v==="string")) assert.ok(!checkLeap(choice).includes(value));
});
test('Simple route must differ from both drafts and appear in speech',()=>{
  const third = {simple:'Gather',spokenUse:'See you at Gather.'};
  const good = checkLeap({...pair,...third});
  for(const simple of ['GardenClub','closing credits','...']) {
    assert.notEqual(checkLeap({...pair,simple,spokenUse:'Ask for '+simple}),good);
  }
  assert.notEqual(checkLeap({...pair,simple:'Gather',spokenUse:'Try it.'}),good);
  assert.equal(checkLeap({...pair,simple:'Café',spokenUse:'Try CAFE\u0301.'}),good);
});

const round = {...pair, simple:'Gather', spokenUse:'Try Gather.'};
test('One fresh attempt after a miss, then no forced endorsement',()=>{
  const empty = {...round, assessments:{benchmark:'generic',challenger:'forced',simple:'misleading'}};
  const retired = ['Last Page','Shell','Half Time'];
  assert.match(checkLeap(empty),/once more/);
  assert.match(checkLeap({...empty,retired}),/Stop here/);
  assert.match(checkLeap({...round,retired}),/check_piece/);
  assert.equal(checkLeap(round),checkLeap({...round,retired}));
});
test('Detect recycled drafts across roles without printing their contents',()=>{
  for (const value of ['GARDEN-club','closingcredits','Ｇather!']) {
    const message=checkLeap({...round,retired:['One','Two',value]});
    assert.match(message,/Replace retired/);
    assert.ok(!message.includes(value));
  }
});
test('Speech needs the whole name and a shortlist can keep just the simple draft',()=>{
  const good={...round,assessments:{benchmark:'generic',challenger:'forced',simple:'rhythm'},retired:['Elsewhere']};
  assert.match(checkLeap(good),/options for a recommendation: simple\./);
  assert.match(checkLeap({...good,spokenUse:'Gathering here.'}),/verbatim/);
  assert.match(checkLeap({...good,simple:'A+B',spokenUse:'Try A+B.'}),/check_piece/);
});

test('One survivor gets a real rival and may stand alone only after the retry',()=>{
  const one={...round,assessments:{benchmark:'image',challenger:'needs explanation',simple:'generic'}};
  assert.match(checkLeap(one),/Replace challenger, simple/);
  assert.match(checkLeap({...one,retired:['Two','Three']}),/recommendation: benchmark\./);
});
test('Two credible choices suffice unless a third is requested',()=>{
  assert.match(checkLeap({...round,requested:2}),/check_piece/);
  assert.match(checkLeap({...round,requested:3}),/Replace simple/);
});
test('A second attempt with no credible choices cannot win by recycling an idea',()=>{
  const failed={...round,assessments:{benchmark:'forced',challenger:'generic',simple:'needs explanation'},retired:['Gather']};
  assert.match(checkLeap(failed),/Stop here/);
});
