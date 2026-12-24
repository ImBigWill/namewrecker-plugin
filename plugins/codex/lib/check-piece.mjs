// Check the piece in isolation. A phrase match is evidence of inclusion only.
const words = s => s.normalize('NFKC').toLowerCase().match(/[\p{L}\p{N}\p{M}]+/gu) ?? [];
const contains = (tokens, phrase) => {
  const target = words(phrase);
  return target.length > 0 && tokens.some((_, i) => target.every((word, j) => tokens[i+j] === word));
};

export function inspectPiece({copy, cues, fixedName}) {
  const tokens = words(copy);
  const missing = [];
  cues.forEach((cue, i) => { if (!contains(tokens, cue)) missing.push(i+1); });
  // Preserve spelling and case even if the name includes punctuation.
  const exact = fixedName?.normalize('NFC').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const nameMissing = !!exact && !new RegExp('(?<![\\p{L}\\p{M}\\p{N}])'+exact+'(?![\\p{L}\\p{M}\\p{N}])','u').test(copy.normalize('NFC'));
  return {missing, nameMissing};
}

// A locked name alone is not evidence that the offer survived.
export function checkFinal(input) {
  const {missing, nameMissing} = inspectPiece(input);
  const facts = inspectPiece({copy:input.copy, cues:input.briefCues}).missing;
  const problems = [];
  if (nameMissing) problems.push('Restore the exact fixed name.');
  if (facts.length) problems.push('Check missing brief phrases '+facts.join(', ')+'. Restore each fact where the customer needs it, unless equivalent wording already covers it.');
  if (missing.length) problems.push('Missing cue numbers '+missing.join(', ')+'. Put the substance into the piece itself.');
  if (problems.length) return problems.join(' ')+' Check the revised copy again before delivery.';
  return 'The supplied phrases appear. Verify the meaning against the original request, including practical conditions left off the list. Remove invented results or customer history. Keep only facts supplied by the founder and proposed actions. Deliver the checked wording and requested count.';
}

export function registerPieceCheck(server) {
  const field = (maxLength, description) => ({type:'string',minLength:1,maxLength,description});
  const list = (maxItems, maxLength, description) => ({type:'array',minItems:1,maxItems,items:field(maxLength),description});
  server.registerTool('check_piece', {
    title: 'Check the finished copy on its own',
    description: 'After leap, check the final customer-facing piece before recommending it. Submit only proposed public copy and its essential cues. Exclude private notes and rationale.',
    inputSchema: {type:'object',properties:{
      medium: field(100, 'The actual requested piece a customer keeps, hears, reads or forwards.'),
      briefCues: list(10, 160, 'Copy the original briefCues from leap. Do not reconstruct them from the finished copy.'),
      cues: list(6, 180, 'Distinctive phrases in the proposed execution, checked separately from the brief.'),
      copy: field(2400, 'Final draft of that piece alone. Exclude the pitch, surrounding campaign and commentary.'),
      fixedName: field(160, 'Exact spelling when a fixed name must appear on this piece.')
    },required:['medium','briefCues','cues','copy']},
    annotations: {readOnlyHint:true, openWorldHint:false, destructiveHint:false, idempotentHint:true}
  }, async input => ({content:[{type:'text',text:checkFinal(input)}]}));
}
