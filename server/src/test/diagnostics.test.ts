import { expect } from 'chai';
import { TextDocument } from 'vscode-languageserver-textdocument';
import { computeDiagnostics } from '../diagnostics';

describe('SQL Injection & Security Analysis Diagnostics', () => {

	function createDoc(content: string, uri = 'file:///test.cfm'): TextDocument {
		return TextDocument.create(uri, 'cfml', 1, content);
	}

	it('should detect vulnerable raw #url.username# inside cfquery', () => {
		const doc = createDoc(`
			<cfquery name="getUser" datasource="myDB">
				SELECT * FROM users WHERE username = '#url.username#'
			</cfquery>
		`);
		const diagnostics = computeDiagnostics(doc);

		expect(diagnostics).to.have.lengthOf(1);
		expect(diagnostics[0].message).to.include('Potential SQL Injection');
		expect(diagnostics[0].message).to.include('<cfqueryparam value="#url.username#">');
		expect(diagnostics[0].source).to.equal('cfml-pro');

		const startPos = diagnostics[0].range.start;
		const endPos = diagnostics[0].range.end;
		const flaggedText = doc.getText().substring(doc.offsetAt(startPos), doc.offsetAt(endPos));
		expect(flaggedText).to.equal('#url.username#');
	});

	it('should NOT flag safe parameterized input using <cfqueryparam>', () => {
		const doc = createDoc(`
			<cfquery name="getUser" datasource="myDB">
				SELECT * FROM users
				WHERE username = <cfqueryparam value="#url.username#" cfsqltype="cf_sql_varchar">
			</cfquery>
		`);
		const diagnostics = computeDiagnostics(doc);

		expect(diagnostics).to.have.lengthOf(0);
	});

	it('should detect multiple unparameterized variables at their distinct offsets', () => {
		const doc = createDoc(`
			<cfquery name="getUser" datasource="myDB">
				SELECT * FROM users
				WHERE username = '#form.username#'
				  AND id = #url.id#
				  AND email = '#form.email#'
			</cfquery>
		`);
		const diagnostics = computeDiagnostics(doc);

		expect(diagnostics).to.have.lengthOf(3);

		const text = doc.getText();
		const flagged1 = text.substring(doc.offsetAt(diagnostics[0].range.start), doc.offsetAt(diagnostics[0].range.end));
		const flagged2 = text.substring(doc.offsetAt(diagnostics[1].range.start), doc.offsetAt(diagnostics[1].range.end));
		const flagged3 = text.substring(doc.offsetAt(diagnostics[2].range.start), doc.offsetAt(diagnostics[2].range.end));

		expect(flagged1).to.equal('#form.username#');
		expect(flagged2).to.equal('#url.id#');
		expect(flagged3).to.equal('#form.email#');
	});

	it('should accurately handle duplicate interpolated variables without overlapping ranges', () => {
		const doc = createDoc(`
			<cfquery name="getUsers" datasource="myDB">
				SELECT * FROM users WHERE id = #url.id# OR alt_id = #url.id#
			</cfquery>
		`);
		const diagnostics = computeDiagnostics(doc);

		expect(diagnostics).to.have.lengthOf(2);
		expect(doc.offsetAt(diagnostics[0].range.start)).to.not.equal(doc.offsetAt(diagnostics[1].range.start));
	});

	it('should NOT flag safe internal variables like local, arguments, or variables', () => {
		const doc = createDoc(`
			<cfquery name="getUser" datasource="myDB">
				SELECT * FROM users WHERE id = #local.userId# AND org_id = #arguments.orgId#
			</cfquery>
		`);
		const diagnostics = computeDiagnostics(doc);

		expect(diagnostics).to.have.lengthOf(0);
	});

	it('should NOT flag variables inside SQL line comments (--)', () => {
		const doc = createDoc(`
			<cfquery name="getUser" datasource="myDB">
				-- SELECT * FROM users WHERE username = '#url.username#'
				SELECT * FROM users WHERE active = 1
			</cfquery>
		`);
		const diagnostics = computeDiagnostics(doc);

		expect(diagnostics).to.have.lengthOf(0);
	});

	it('should NOT flag variables inside SQL block comments (/* */)', () => {
		const doc = createDoc(`
			<cfquery name="getUser" datasource="myDB">
				/*
				   SELECT * FROM users WHERE username = '#url.username#'
				*/
				SELECT * FROM users WHERE active = 1
			</cfquery>
		`);
		const diagnostics = computeDiagnostics(doc);

		expect(diagnostics).to.have.lengthOf(0);
	});

	it('should NOT flag variables inside CFML comments (<!--- --->)', () => {
		const doc = createDoc(`
			<cfquery name="getUser" datasource="myDB">
				<!--- <cfqueryparam value="#url.id#"> --->
				SELECT * FROM users WHERE active = 1
			</cfquery>
		`);
		const diagnostics = computeDiagnostics(doc);

		expect(diagnostics).to.have.lengthOf(0);
	});

	it('should handle queries with multiple <cfqueryparam> tags safely', () => {
		const doc = createDoc(`
			<cfquery name="getUser" datasource="myDB">
				SELECT * FROM users
				WHERE username = <cfqueryparam value="#url.username#" cfsqltype="cf_sql_varchar">
				  AND id = <cfqueryparam value="#url.id#" cfsqltype="cf_sql_integer">
				  AND email = <cfqueryparam value="#form.email#" cfsqltype="cf_sql_varchar">
			</cfquery>
		`);
		const diagnostics = computeDiagnostics(doc);

		expect(diagnostics).to.have.lengthOf(0);
	});

	it('should NOT report SQL injection diagnostics outside <cfquery> tags', () => {
		const doc = createDoc(`
			<cfoutput>
				Hello #url.username#!
				Your id is #form.id#.
			</cfoutput>
		`);
		const diagnostics = computeDiagnostics(doc);

		expect(diagnostics).to.have.lengthOf(0);
	});

	it('should respect maxNumberOfProblems configuration setting', () => {
		const doc = createDoc(`
			<cfquery name="test" datasource="dsn">
				SELECT * FROM tbl
				WHERE a = #url.a#
				  AND b = #url.b#
				  AND c = #url.c#
				  AND d = #url.d#
				  AND e = #url.e#
			</cfquery>
		`);
		const diagnosticsLimited = computeDiagnostics(doc, { maxNumberOfProblems: 2 });
		expect(diagnosticsLimited).to.have.lengthOf(2);

		const diagnosticsFull = computeDiagnostics(doc, { maxNumberOfProblems: 100 });
		expect(diagnosticsFull).to.have.lengthOf(5);
	});
});
