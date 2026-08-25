const fs = require('fs');
const ts = require('typescript');
const file = 'src/record-management/components/userRecords/common/recordForm.tsx';
const text = fs.readFileSync(file, 'utf8');
const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
const di = sf.parseDiagnostics;
console.log(JSON.stringify(di.map(d => ({
  start: d.start,
  length: d.length,
  message: ts.flattenDiagnosticMessageText(d.messageText, '\n')
})), null, 2));
