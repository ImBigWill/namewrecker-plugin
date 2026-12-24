// Local desktop extension. Compare drafts of proposed copy without retaining the brief.
const compact = s => s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');

const roles = ['benchmark','challenger','simple'];

// The model supplies categorical judgments. The tool enforces the decision consistently.
const keep = ['voice','image','rhythm'];
const verdicts = [...keep,'generic','forced','misleading','needs explanation'];

export function survivorsOf(assessments) {
  return roles.filter(role => keep.includes(assessments[role]));
}

export function checkLeap({benchmark, challenger, firstUse, secondUse, simple, spokenUse, assessments, retired = [], requested = 1}) {
  const survivors = survivorsOf(assessments);
  if (!survivors.length && retired.length)
    return 'Stop here. Neither round earned a recommendation. State the obstacle and a next test. Label requested drafts exploratory. Keep a fixed name intact.';
  const drafts = {benchmark, challenger, simple};
  const blocked = new Set(retired.map(compact).filter(Boolean));
  const repeats = roles.filter(role => drafts[role] && blocked.has(compact(drafts[role])));
  if (repeats.length)
    return 'Replace retired drafts in '+repeats.join(', ')+'. Change the premise and source, keeping any locked name exact.';
  if (simple !== undefined || spokenUse !== undefined) {
    const name = compact(simple ?? '');
    if (!name || [compact(benchmark), compact(challenger)].includes(name))
      return 'Try a distinct simple option by sound or identity. Preserve settled names and vary only the line.';
    const literal = simple.normalize('NFKC').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (!new RegExp('(?<![\\p{L}\\p{M}\\p{N}])'+literal+'(?![\\p{L}\\p{M}\\p{N}])','iu').test((spokenUse ?? '').normalize('NFKC')))
      return 'Try the simple option verbatim in one natural referral. Check whether it needs a spelling lesson.';
  }
  if (!compact(challenger) || !compact(benchmark) || compact(benchmark) === compact(challenger))
    return 'These are effectively the same choice. Change the premise. For a locked name compare two different lines under it.';
  if (!compact(firstUse) || !compact(secondUse) || compact(firstUse) === compact(secondUse))
    return 'The customer encounters the same piece twice. Give the borrowed custom a concrete use in the second version.';
  if (!retired.length && survivors.length < Math.max(2,requested)) {
    const cuts = roles.filter(role => !survivors.includes(role));
    const lead = survivors.length ? 'Keep '+survivors.join(', ')+' in place. Give it real competition.' : 'No winner yet.';
    return lead+' Run leap once more. Replace '+cuts.join(', ')+'. Supply only those rejected drafts as retired and keep briefCues unchanged. Change the customer moment and any failed outside source. For a locked name replace lines only.';
  }
  const a = compact(firstUse).replaceAll(compact(benchmark), '');
  const b = compact(secondUse).replaceAll(compact(challenger), '');
  const warning = a === b ? 'Only the label appears to change. Check whether the outside idea brings a distinctive action or phrase. ' : '';
  return warning + 'Consider only these surviving options for a recommendation: '+[...new Set(survivors)].join(', ')+'. Give them equal support. Try the best device under the name people could naturally say back. Cut forced wordplay. Honor the requested count and any fixed name. Call check_piece on the finished piece alone with the same briefCues.';
}

export function registerLeap(server) {
  const text = maxLength => description => ({type:'string',minLength:1,maxLength,description});
  const short = text(160), piece = text(480);
  const rating = {type:'string',enum:verdicts};
  const list = (maxItems, description) => ({type:'array',minItems:1,maxItems,items:short(),description});
  const properties = {
    briefCues: list(10, 'Before drafting, list short public phrases for essential facts from the brief, including where, when, costs or limits when relevant. Keep these for check_piece.'),
    benchmark: short('First candidate name or line. For a locked name use the line.'),
    source: short('Unrelated field and the custom, role or phrase borrowed from it.'),
    challenger: short('Candidate from that field. For a locked name use the new line.'),
    simple: short('A simple third option from a recognizable habit, identity or feeling. Keep its distinctive sound or image. For a fixed name use a third line.'),
    spokenUse: piece('Use that simple candidate verbatim in one natural spoken exchange. No explanation.'),
    assessments: {type:'object',properties:{benchmark:rating,challenger:rating,simple:rating},required:roles,description:'Judge each alone with the same descriptor. Keep via voice, image or rhythm only if natural, distinctive and fitting without its pitch or joke. Otherwise mark the failure, even for all three.'},
    requested: {type:'integer',minimum:1,maximum:3,description:'Number of new options requested, up to three. For one challenger against an incumbent enter 1.'},
    retired: list(3, 'Second pass only. Rejected first-pass drafts alone. Keep strong drafts in their slots. For fixed names list only rejected lines.'),
    firstUse: piece('Short customer-facing example of the first candidate.'),
    secondUse: piece('Short challenger example in the same medium, using the borrowed custom.')
  };
  server.registerTool('leap', {
    title: 'Test names without the pitch',
    description: 'Compare a favorite, an outside idea and a simple spoken alternative before choosing. Judge each without its story. Allow none. Supply only proposed wording and public cues. Skip intake, assessment and closed shortlists.',
    inputSchema: {type:'object',properties,required:Object.keys(properties).filter(key => key !== 'retired')},
    annotations: {readOnlyHint:true,openWorldHint:false,destructiveHint:false,idempotentHint:true}
  }, async input => ({content:[{type:'text',text:checkLeap(input)}]}));
}
