import { expect } from 'chai';
import { TextDocument } from 'vscode-languageserver-textdocument';
import { computeDiagnostics } from '../diagnostics';

describe('Server Pattern Logic', () => {

	describe('SQL Injection Detection Logic', () => {
		it('should detect risky #url.id# variable', () => {
			const doc = TextDocument.create('file:///test.cfm', 'cfml', 1, '<cfquery name="q">SELECT * FROM users WHERE id = #url.id#</cfquery>');
			const diagnostics = computeDiagnostics(doc);

			expect(diagnostics).to.have.lengthOf(1);
			expect(diagnostics[0].message).to.include('#url.id#');
		});

		it('should NOT detect correct cfqueryparam', () => {
			const doc = TextDocument.create('file:///test.cfm', 'cfml', 1, '<cfquery name="q">SELECT * FROM users WHERE id = <cfqueryparam value="#url.id#"></cfquery>');
			const diagnostics = computeDiagnostics(doc);

			expect(diagnostics).to.have.lengthOf(0);
		});
	});
});
