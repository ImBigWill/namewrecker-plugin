import test from 'node:test';
import assert from 'node:assert/strict';
import {inspectPiece} from '../tools/check-piece.mjs';

const draft={fixedName:'A+B',copy:'A+B • After dusk, borrow a lamp.',cues:['after dusk','borrow a lamp']};
test('Only the piece can carry a cue, even when the pitch mentions it',()=>{
  assert.deepEqual(inspectPiece({...draft,copy:'A+B • Borrow a lamp',pitch:'After dusk'}).missing,[1]);
});
test('Allows line breaks, punctuation and case in cues',()=>{
  assert.deepEqual(inspectPiece({...draft,copy:'A+B • AFTER—DUSK. Borrow\na lamp!'}),{missing:[],nameMissing:false});
});
test('A partial word or a reversed phrase does not count',()=>{
  assert.deepEqual(inspectPiece({...draft,cues:['row','lamp borrow','…']}).missing,[1,2,3]);
});
test('Fixed spelling and boundaries are literal',()=>{
  for(const copy of ['XA+B','A+BX','a+b','AAAB']) assert.ok(inspectPiece({...draft,copy}).nameMissing);
  assert.equal(inspectPiece({copy:'Café',fixedName:'Cafe\u0301',cues:['café']}).nameMissing,false);
});
test('Unbranded pieces need no fixed name',()=>{
  assert.deepEqual(inspectPiece({copy:'Pick up at noon',cues:['noon']}),{missing:[],nameMissing:false});
});
import {checkFinal} from '../tools/check-piece.mjs';
test('A complete creative idea still fails if a practical fact is absent',()=>{
  const input={...draft,briefCues:['after dusk','West Gate','members only']};
  const failed=checkFinal(input);
  assert.ok(failed.includes('2, 3'));
  assert.ok(!failed.includes('West Gate'));
  assert.equal(checkFinal({...input,copy:draft.copy+' West Gate, members only.'}),checkFinal({...input,briefCues:['after dusk']}));
});
test('A missing creative cue and a missing fact are reported separately',()=>{
  const response=checkFinal({...draft,cues:['borrow a lamp','return it'],briefCues:['bring ID']});
  assert.ok(response.includes('phrases 1')&&response.includes('numbers 2'));
});
test('Rechecks never retain a previous customer’s facts',()=>{
  const input={...draft,briefCues:['after dusk']};
  const original=checkFinal(input);
  checkFinal({...input,briefCues:['cash only']});
  assert.equal(checkFinal(input),original);
});
