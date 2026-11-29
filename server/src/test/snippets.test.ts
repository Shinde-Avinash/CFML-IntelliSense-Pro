import { expect } from 'chai';
import * as fs from 'fs';
import * as path from 'path';

describe('Snippets Validation Tests', () => {
	const snippetsPath = path.resolve(__dirname, '../../../snippets/cfml.json');

	it('should have valid JSON syntax in snippets/cfml.json', () => {
		expect(fs.existsSync(snippetsPath), 'snippets/cfml.json must exist').to.be.true;
		const raw = fs.readFileSync(snippetsPath, 'utf8');
		expect(() => JSON.parse(raw)).to.not.throw();
	});

	it('should contain all required snippets', () => {
		const raw = fs.readFileSync(snippetsPath, 'utf8');
		const snippets = JSON.parse(raw);

		const required = [
			'cfquery',
			'cfoutput',
			'cfloop',
			'cfif',
			'cfset',
			'cffunction',
			'cfcomponent',
			'cftry',
			'cftransaction'
		];

		for (const req of required) {
			expect(snippets, `Snippet ${req} must be defined`).to.have.property(req);
			expect(snippets[req].prefix).to.equal(req);
			expect(snippets[req].body).to.be.an('array');
			expect(snippets[req].description).to.be.a('string');
		}
	});

	it('should have valid tab stops and placeholder syntax in snippet bodies', () => {
		const raw = fs.readFileSync(snippetsPath, 'utf8');
		const snippets = JSON.parse(raw);

		for (const [name, snippet] of Object.entries<any>(snippets)) {
			const bodyText = snippet.body.join('\n');
			expect(bodyText).to.include('$0', `Snippet ${name} should have a $0 terminal tab stop`);
		}
	});
});
