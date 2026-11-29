import { expect } from 'chai';
import * as fs from 'fs';
import * as path from 'path';

describe('Extension Manifest & Configuration Tests', () => {
	const packageJsonPath = path.resolve(__dirname, '../../../package.json');

	it('should have a valid package.json', () => {
		expect(fs.existsSync(packageJsonPath)).to.be.true;
		const pkg = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));

		expect(pkg.name).to.equal('cfml-intellisense-pro');
		expect(pkg.displayName).to.equal('CFML IntelliSense Pro');
		expect(pkg.version).to.be.a('string');
		expect(pkg.engines.vscode).to.be.a('string');
	});

	it('should register cfml language for .cfm and .cfc extensions', () => {
		const pkg = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
		const languages = pkg.contributes?.languages;

		expect(languages).to.be.an('array');
		const cfmlLang = languages.find((l: any) => l.id === 'cfml');
		expect(cfmlLang).to.be.an('object');
		expect(cfmlLang.extensions).to.include('.cfm');
		expect(cfmlLang.extensions).to.include('.cfc');
		expect(cfmlLang.configuration).to.equal('./language-configuration.json');
	});

	it('should contribute cfml.maxNumberOfProblems configuration', () => {
		const pkg = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
		const config = pkg.contributes?.configuration;

		expect(config).to.be.an('object');
		expect(config.properties).to.have.property('cfml.maxNumberOfProblems');
		const maxProblems = config.properties['cfml.maxNumberOfProblems'];
		expect(maxProblems.type).to.equal('number');
		expect(maxProblems.default).to.equal(100);
	});

	it('should contribute snippets for cfml language', () => {
		const pkg = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
		const snippets = pkg.contributes?.snippets;

		expect(snippets).to.be.an('array');
		const cfmlSnippet = snippets.find((s: any) => s.language === 'cfml');
		expect(cfmlSnippet).to.be.an('object');
		expect(cfmlSnippet.path).to.equal('./snippets/cfml.json');
	});
});
