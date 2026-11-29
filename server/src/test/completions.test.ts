import { expect } from 'chai';
import { computeCompletions, CFML_TAGS, COLDBOX_EVENT_METHODS, COLDBOX_GLOBAL_ITEMS } from '../completions';

describe('CFML & ColdBox Autocomplete', () => {

	const sampleEnvVars = ['DB_HOST', 'DB_USER', 'DB_PASSWORD', 'API_KEY', 'APP_ENV'];

	describe('CFML Tag Autocomplete', () => {
		it('should suggest tags when typing <cf', () => {
			const items = computeCompletions('<cf', sampleEnvVars);
			const labels = items.map(i => i.label);

			expect(labels).to.include('cfquery');
			expect(labels).to.include('cfoutput');
			expect(labels).to.include('cfloop');
			expect(labels).to.include('cfif');
			expect(labels).to.include('cfelse');
			expect(labels).to.include('cfelseif');
			expect(labels).to.include('cfset');
			expect(labels).to.include('cfinclude');
			expect(labels).to.include('cfinvoke');
			expect(labels).to.include('cfcomponent');
			expect(labels).to.include('cffunction');
			expect(labels).to.include('cfargument');
			expect(labels).to.include('cfreturn');
			expect(labels).to.include('cftry');
			expect(labels).to.include('cfcatch');
			expect(labels).to.include('cftransaction');
			expect(labels).to.include('cfqueryparam');
		});

		it('should suggest tags when typing <', () => {
			const items = computeCompletions('<', sampleEnvVars);
			expect(items.length).to.be.at.least(20);
			expect(items.map(i => i.label)).to.include('cfquery');
		});

		it('should suggest closing tags when typing </ or </cf', () => {
			const items = computeCompletions('</', sampleEnvVars);
			const labels = items.map(i => i.label);

			expect(labels).to.include('cfquery>');
			expect(labels).to.include('cfoutput>');
			expect(labels).to.include('cffunction>');
			expect(labels).to.include('cfcomponent>');
			expect(labels).to.include('cftry>');
			expect(labels).to.include('cftransaction>');
		});

		it('should suggest tag attributes inside an open tag', () => {
			const items = computeCompletions('<cfquery ', sampleEnvVars);
			const labels = items.map(i => i.label);

			expect(labels).to.include('name');
			expect(labels).to.include('datasource');
			expect(labels).to.include('timeout');
			expect(labels).to.include('cachedwithin');
		});

		it('should suggest cffunction attributes inside <cffunction ', () => {
			const items = computeCompletions('<cffunction ', sampleEnvVars);
			const labels = items.map(i => i.label);

			expect(labels).to.include('name');
			expect(labels).to.include('access');
			expect(labels).to.include('returntype');
			expect(labels).to.include('output');
		});

		it('should not suggest already present attributes', () => {
			const items = computeCompletions('<cfquery name="test" ', sampleEnvVars);
			const labels = items.map(i => i.label);

			expect(labels).to.not.include('name');
			expect(labels).to.include('datasource');
		});
	});

	describe('ColdBox Framework Intelligence', () => {
		it('should suggest event methods when typing event.', () => {
			const items = computeCompletions('event.', sampleEnvVars);
			const labels = items.map(i => i.label);

			expect(labels).to.include('getValue');
			expect(labels).to.include('getPrivateValue');
			expect(labels).to.include('setValue');
			expect(labels).to.include('setPrivateValue');
			expect(labels).to.include('paramValue');
			expect(labels).to.include('getCollection');
			expect(labels).to.include('buildLink');
			expect(labels).to.include('setView');
			expect(labels).to.include('setLayout');
		});

		it('should provide ColdBox global items in general template scope', () => {
			const items = computeCompletions(' ', sampleEnvVars);
			const labels = items.map(i => i.label);

			expect(labels).to.include('rc');
			expect(labels).to.include('prc');
			expect(labels).to.include('event');
			expect(labels).to.include('controller');
			expect(labels).to.include('handler');
			expect(labels).to.include('view');
			expect(labels).to.include('layout');
			expect(labels).to.include('event.getValue');
			expect(labels).to.include('event.getPrivateValue');
			expect(labels).to.include('event.setValue');
		});
	});

	describe('.env Autocomplete', () => {
		it('should suggest environment variables after getSystemSetting("', () => {
			const items = computeCompletions('getSystemSetting("', sampleEnvVars);
			const labels = items.map(i => i.label);

			expect(labels).to.deep.equal(sampleEnvVars);
		});

		it('should suggest environment variables after getSystemSetting(\'', () => {
			const items = computeCompletions("getSystemSetting('", sampleEnvVars);
			const labels = items.map(i => i.label);

			expect(labels).to.deep.equal(sampleEnvVars);
		});

		it('should support case-insensitive GetSystemSetting("', () => {
			const items = computeCompletions('GetSystemSetting("', sampleEnvVars);
			const labels = items.map(i => i.label);

			expect(labels).to.deep.equal(sampleEnvVars);
		});

		it('should provide environment variables with partial typing', () => {
			const items = computeCompletions('getSystemSetting("DB_', sampleEnvVars);
			const labels = items.map(i => i.label);

			expect(labels).to.deep.equal(sampleEnvVars);
		});

		it('should never expose secret values in documentation or detail', () => {
			const items = computeCompletions('getSystemSetting("', ['API_SECRET_KEY']);
			expect(items[0].label).to.equal('API_SECRET_KEY');
			expect(items[0].detail).to.not.include('secret123');
			expect(items[0].documentation).to.not.include('secret123');
		});
	});
});
