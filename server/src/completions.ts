import {
	CompletionItem,
	CompletionItemKind,
	InsertTextFormat
} from 'vscode-languageserver/node';

export interface TagInfo {
	name: string;
	detail: string;
	documentation: string;
	hasClosing: boolean;
	snippet?: string;
}

export const CFML_TAGS: TagInfo[] = [
	{
		name: 'cfquery',
		detail: 'Database Query',
		documentation: 'Executes SQL queries against a designated data source.',
		hasClosing: true,
		snippet: 'cfquery name="${1:qResult}" datasource="${2:dsn}">\n\t$0\n</cfquery>'
	},
	{
		name: 'cfoutput',
		detail: 'Output Display',
		documentation: 'Displays the output of complex variables, expressions, or database query results.',
		hasClosing: true,
		snippet: 'cfoutput>\n\t$0\n</cfoutput>'
	},
	{
		name: 'cfloop',
		detail: 'Loop Iteration',
		documentation: 'Repeats a block of CFML code for queries, arrays, lists, index ranges, or conditional loops.',
		hasClosing: true,
		snippet: 'cfloop query="${1:qResult}">\n\t$0\n</cfloop>'
	},
	{
		name: 'cfif',
		detail: 'Conditional Statement',
		documentation: 'Executes a block of code if a condition evaluates to true.',
		hasClosing: true,
		snippet: 'cfif ${1:condition}>\n\t$0\n</cfif>'
	},
	{
		name: 'cfelse',
		detail: 'Else Statement',
		documentation: 'Executes code when preceding cfif or cfelseif conditions evaluate to false.',
		hasClosing: false,
		snippet: 'cfelse>'
	},
	{
		name: 'cfelseif',
		detail: 'Else-If Statement',
		documentation: 'Tests a new condition if preceding cfif or cfelseif conditions evaluate to false.',
		hasClosing: false,
		snippet: 'cfelseif ${1:condition}>'
	},
	{
		name: 'cfset',
		detail: 'Variable Assignment',
		documentation: 'Assigns a value to a ColdFusion variable.',
		hasClosing: false,
		snippet: 'cfset ${1:variable} = ${2:value} />'
	},
	{
		name: 'cfinclude',
		detail: 'Include Template',
		documentation: 'Embeds the CFML code from another template file into the current page.',
		hasClosing: false,
		snippet: 'cfinclude template="${1:path/to/template.cfm}" />'
	},
	{
		name: 'cfinvoke',
		detail: 'Invoke Component Method',
		documentation: 'Invokes a method on a ColdFusion Component (CFC).',
		hasClosing: true,
		snippet: 'cfinvoke component="${1:componentName}" method="${2:methodName}" returnvariable="${3:res}" />'
	},
	{
		name: 'cfcomponent',
		detail: 'Component Declaration',
		documentation: 'Defines a ColdFusion Component (CFC).',
		hasClosing: true,
		snippet: 'cfcomponent displayname="${1:Name}" output="false">\n\t$0\n</cfcomponent>'
	},
	{
		name: 'cffunction',
		detail: 'Function Definition',
		documentation: 'Defines a custom function or method inside a ColdFusion template or component.',
		hasClosing: true,
		snippet: 'cffunction name="${1:functionName}" access="${2:public}" returntype="${3:any}">\n\t<cfargument name="${4:argName}" type="${5:any}" required="${6:false}" />\n\t$0\n\t<cfreturn />\n</cffunction>'
	},
	{
		name: 'cfargument',
		detail: 'Function Argument',
		documentation: 'Defines a formal argument/parameter for a cffunction.',
		hasClosing: false,
		snippet: 'cfargument name="${1:argName}" type="${2:any}" required="${3:false}" />'
	},
	{
		name: 'cfreturn',
		detail: 'Return Value',
		documentation: 'Returns a value from a cffunction execution.',
		hasClosing: false,
		snippet: 'cfreturn ${1:result} />'
	},
	{
		name: 'cftry',
		detail: 'Try Block',
		documentation: 'Catches exceptions thrown in CFML execution.',
		hasClosing: true,
		snippet: 'cftry>\n\t$1\n\t<cfcatch type="${2:any}">\n\t\t$0\n\t</cfcatch>\n</cftry>'
	},
	{
		name: 'cfcatch',
		detail: 'Catch Exception',
		documentation: 'Handles exceptions caught within a cftry block.',
		hasClosing: true,
		snippet: 'cfcatch type="${1:any}">\n\t$0\n</cfcatch>'
	},
	{
		name: 'cftransaction',
		detail: 'Database Transaction',
		documentation: 'Ensures database transaction integrity across multiple SQL operations with commit/rollback.',
		hasClosing: true,
		snippet: 'cftransaction action="${1:begin}">\n\t$0\n</cftransaction>'
	},
	{
		name: 'cfqueryparam',
		detail: 'Query Parameter',
		documentation: 'Secures SQL queries by sanitizing and binding query parameters to prevent SQL injection.',
		hasClosing: false,
		snippet: 'cfqueryparam value="${1:#value#}" cfsqltype="${2:cf_sql_varchar}" />'
	},
	{
		name: 'cfparam',
		detail: 'Parameter Definition',
		documentation: 'Tests for a parameter\'s existence and assigns a default value if missing.',
		hasClosing: false,
		snippet: 'cfparam name="${1:name}" default="${2:defaultValue}" />'
	},
	{
		name: 'cfproperty',
		detail: 'Component Property',
		documentation: 'Defines a property in a ColdFusion Component (CFC) or ORM entity.',
		hasClosing: false,
		snippet: 'cfproperty name="${1:propertyName}" type="${2:string}" />'
	},
	{
		name: 'cfdump',
		detail: 'Dump Variable',
		documentation: 'Outputs the contents of a simple or complex variable for debugging.',
		hasClosing: false,
		snippet: 'cfdump var="${1:#variable#}" abort="${2:false}" />'
	},
	{
		name: 'cfabort',
		detail: 'Abort Processing',
		documentation: 'Stops page processing immediately at the current line.',
		hasClosing: false,
		snippet: 'cfabort showerror="${1:error}" />'
	},
	{
		name: 'cflocation',
		detail: 'Page Redirect',
		documentation: 'Redirects the client browser to a different URL or template.',
		hasClosing: false,
		snippet: 'cflocation url="${1:url}" addtoken="${2:false}" />'
	},
	{
		name: 'cfswitch',
		detail: 'Switch Statement',
		documentation: 'Evaluates an expression and passes control to a matching cfcase block.',
		hasClosing: true,
		snippet: 'cfswitch expression="${1:#expression#}">\n\t<cfcase value="${2:val}">\n\t\t$0\n\t</cfcase>\n\t<cfdefaultcase>\n\t</cfdefaultcase>\n</cfswitch>'
	},
	{
		name: 'cfcase',
		detail: 'Case Statement',
		documentation: 'Defines a case block within a cfswitch statement.',
		hasClosing: true,
		snippet: 'cfcase value="${1:val}">\n\t$0\n</cfcase>'
	},
	{
		name: 'cfdefaultcase',
		detail: 'Default Case',
		documentation: 'Defines the default block within a cfswitch statement when no cfcase matches.',
		hasClosing: true,
		snippet: 'cfdefaultcase>\n\t$0\n</cfdefaultcase>'
	},
	{
		name: 'cfscript',
		detail: 'Script Block',
		documentation: 'Encloses a block of procedural CFScript code.',
		hasClosing: true,
		snippet: 'cfscript>\n\t$0\n</cfscript>'
	}
];

export const TAG_ATTRIBUTES: Record<string, string[]> = {
	cfquery: ['name', 'datasource', 'dbtype', 'result', 'cachedwithin', 'cachedafter', 'timeout', 'maxrows', 'username', 'password'],
	cfoutput: ['query', 'group', 'groupcasesensitive', 'startrow', 'maxrows'],
	cfloop: ['index', 'from', 'to', 'step', 'condition', 'query', 'array', 'list', 'item', 'characters', 'delimiters', 'file'],
	cfif: [],
	cfelse: [],
	cfelseif: [],
	cfset: [],
	cfinclude: ['template', 'runOnce'],
	cfinvoke: ['component', 'method', 'returnvariable', 'argumentcollection'],
	cfcomponent: ['displayname', 'output', 'extends', 'implements', 'accessors', 'persistent', 'initmethod'],
	cffunction: ['name', 'access', 'returntype', 'output', 'description', 'hint', 'roles'],
	cfargument: ['name', 'type', 'required', 'default', 'displayname', 'hint'],
	cfreturn: [],
	cftry: [],
	cfcatch: ['type'],
	cftransaction: ['action', 'isolation', 'nested'],
	cfqueryparam: ['value', 'cfsqltype', 'maxlength', 'null', 'list', 'scale', 'separator'],
	cfparam: ['name', 'type', 'default', 'min', 'max'],
	cfproperty: ['name', 'type', 'default', 'fieldtype', 'ormtype', 'getter', 'setter', 'column'],
	cfdump: ['var', 'expand', 'format', 'label', 'output', 'top', 'abort'],
	cfabort: ['showerror'],
	cflocation: ['url', 'addtoken', 'statuscode'],
	cfhttp: ['method', 'url', 'result', 'timeout', 'charset', 'username', 'password'],
	cfmail: ['to', 'from', 'subject', 'server', 'type', 'port', 'useSSL', 'useTLS'],
	cfswitch: ['expression'],
	cfcase: ['value', 'delimiters'],
	cfdefaultcase: []
};

export const COLDBOX_EVENT_METHODS: CompletionItem[] = [
	{
		label: 'getValue',
		kind: CompletionItemKind.Method,
		detail: 'event.getValue(name, [default])',
		documentation: 'Gets a value from the Request Collection (RC). Returns the default value if key is not found.',
		insertText: 'getValue("${1:name}", ${2:defaultValue})',
		insertTextFormat: InsertTextFormat.Snippet
	},
	{
		label: 'getPrivateValue',
		kind: CompletionItemKind.Method,
		detail: 'event.getPrivateValue(name, [default])',
		documentation: 'Gets a value from the Private Request Collection (PRC). Returns the default value if key is not found.',
		insertText: 'getPrivateValue("${1:name}", ${2:defaultValue})',
		insertTextFormat: InsertTextFormat.Snippet
	},
	{
		label: 'setValue',
		kind: CompletionItemKind.Method,
		detail: 'event.setValue(name, value)',
		documentation: 'Sets a value in the Request Collection (RC).',
		insertText: 'setValue("${1:name}", ${2:value})',
		insertTextFormat: InsertTextFormat.Snippet
	},
	{
		label: 'setPrivateValue',
		kind: CompletionItemKind.Method,
		detail: 'event.setPrivateValue(name, value)',
		documentation: 'Sets a value in the Private Request Collection (PRC).',
		insertText: 'setPrivateValue("${1:name}", ${2:value})',
		insertTextFormat: InsertTextFormat.Snippet
	},
	{
		label: 'paramValue',
		kind: CompletionItemKind.Method,
		detail: 'event.paramValue(name, defaultValue)',
		documentation: 'Params a value in the Request Collection if it does not exist.',
		insertText: 'paramValue("${1:name}", ${2:defaultValue})',
		insertTextFormat: InsertTextFormat.Snippet
	},
	{
		label: 'getCollection',
		kind: CompletionItemKind.Method,
		detail: 'event.getCollection()',
		documentation: 'Returns a reference to the entire Request Collection struct (rc).',
		insertText: 'getCollection()',
		insertTextFormat: InsertTextFormat.PlainText
	},
	{
		label: 'getPrivateCollection',
		kind: CompletionItemKind.Method,
		detail: 'event.getPrivateCollection()',
		documentation: 'Returns a reference to the Private Request Collection struct (prc).',
		insertText: 'getPrivateCollection()',
		insertTextFormat: InsertTextFormat.PlainText
	},
	{
		label: 'buildLink',
		kind: CompletionItemKind.Method,
		detail: 'event.buildLink(to, [queryString])',
		documentation: 'Builds a ColdBox SES or non-SES link.',
		insertText: 'buildLink("${1:handler.action}")',
		insertTextFormat: InsertTextFormat.Snippet
	},
	{
		label: 'setView',
		kind: CompletionItemKind.Method,
		detail: 'event.setView(view, [layout])',
		documentation: 'Sets the view and optional layout to render.',
		insertText: 'setView("${1:viewName}")',
		insertTextFormat: InsertTextFormat.Snippet
	},
	{
		label: 'setLayout',
		kind: CompletionItemKind.Method,
		detail: 'event.setLayout(layout)',
		documentation: 'Sets the layout to render for the current request.',
		insertText: 'setLayout("${1:layoutName}")',
		insertTextFormat: InsertTextFormat.Snippet
	},
	{
		label: 'noRender',
		kind: CompletionItemKind.Method,
		detail: 'event.noRender()',
		documentation: 'Tells ColdBox not to render any view or layout.',
		insertText: 'noRender()',
		insertTextFormat: InsertTextFormat.PlainText
	},
	{
		label: 'getCurrentEvent',
		kind: CompletionItemKind.Method,
		detail: 'event.getCurrentEvent()',
		documentation: 'Returns the currently executing event string.',
		insertText: 'getCurrentEvent()',
		insertTextFormat: InsertTextFormat.PlainText
	},
	{
		label: 'getCurrentHandler',
		kind: CompletionItemKind.Method,
		detail: 'event.getCurrentHandler()',
		documentation: 'Returns the currently executing handler name.',
		insertText: 'getCurrentHandler()',
		insertTextFormat: InsertTextFormat.PlainText
	},
	{
		label: 'getCurrentAction',
		kind: CompletionItemKind.Method,
		detail: 'event.getCurrentAction()',
		documentation: 'Returns the currently executing action name.',
		insertText: 'getCurrentAction()',
		insertTextFormat: InsertTextFormat.PlainText
	}
];

export const COLDBOX_GLOBAL_ITEMS: CompletionItem[] = [
	{
		label: 'rc',
		kind: CompletionItemKind.Variable,
		detail: 'Request Collection (ColdBox)',
		documentation: 'Struct containing user and URL/form request parameters.'
	},
	{
		label: 'prc',
		kind: CompletionItemKind.Variable,
		detail: 'Private Request Collection (ColdBox)',
		documentation: 'Struct for private variables shared across handlers, plugins, and views for the current request.'
	},
	{
		label: 'event',
		kind: CompletionItemKind.Variable,
		detail: 'RequestContext Object (ColdBox)',
		documentation: 'Main ColdBox RequestContext object used to manipulate the execution flow, collections, and views.'
	},
	{
		label: 'controller',
		kind: CompletionItemKind.Variable,
		detail: 'ColdBox Controller',
		documentation: 'The main ColdBox application controller managing configuration, cache, and services.'
	},
	{
		label: 'event.getValue',
		kind: CompletionItemKind.Method,
		detail: 'ColdBox RequestContext.getValue',
		documentation: 'Retrieve a value from the Request Collection (RC).',
		insertText: 'event.getValue("${1:name}", ${2:defaultValue})',
		insertTextFormat: InsertTextFormat.Snippet
	},
	{
		label: 'event.getPrivateValue',
		kind: CompletionItemKind.Method,
		detail: 'ColdBox RequestContext.getPrivateValue',
		documentation: 'Retrieve a value from the Private Request Collection (PRC).',
		insertText: 'event.getPrivateValue("${1:name}", ${2:defaultValue})',
		insertTextFormat: InsertTextFormat.Snippet
	},
	{
		label: 'event.setValue',
		kind: CompletionItemKind.Method,
		detail: 'ColdBox RequestContext.setValue',
		documentation: 'Store a value into the Request Collection (RC).',
		insertText: 'event.setValue("${1:name}", ${2:value})',
		insertTextFormat: InsertTextFormat.Snippet
	},
	{
		label: 'handler',
		kind: CompletionItemKind.Class,
		detail: 'ColdBox Event Handler',
		documentation: 'Defines an action controller component in the ColdBox MVC framework.'
	},
	{
		label: 'view',
		kind: CompletionItemKind.Function,
		detail: 'Render View (ColdBox)',
		documentation: 'Renders a ColdBox view template.',
		insertText: 'view("${1:viewName}")',
		insertTextFormat: InsertTextFormat.Snippet
	},
	{
		label: 'layout',
		kind: CompletionItemKind.Function,
		detail: 'Render Layout (ColdBox)',
		documentation: 'Renders a ColdBox layout template.',
		insertText: 'layout("${1:layoutName}")',
		insertTextFormat: InsertTextFormat.Snippet
	}
];

/**
 * Computes autocomplete completions based on the cursor position and preceding text.
 */
export function computeCompletions(textBefore: string, envVariables: string[]): CompletionItem[] {
	// 1. .env autocomplete: getSystemSetting(" or getSystemSetting('
	const envRegex = /getSystemSetting\s*\(\s*["']([^"']*)$/i;
	if (envRegex.test(textBefore)) {
		return envVariables.map(key => ({
			label: key,
			kind: CompletionItemKind.Constant,
			detail: 'Environment Variable (.env)',
			documentation: 'Loaded from workspace .env file (value protected)',
			insertText: key
		}));
	}

	// 2. Closing tag: </ or </cf...
	const closingTagRegex = /<\/([a-zA-Z0-9_-]*)$/;
	const closingMatch = closingTagRegex.exec(textBefore);
	if (closingMatch) {
		return CFML_TAGS
			.filter(t => t.hasClosing)
			.map(t => ({
				label: `${t.name}>`,
				kind: CompletionItemKind.Property,
				detail: `Closing tag: </${t.name}>`,
				documentation: `Close </${t.name}>`,
				insertText: `${t.name}>`
			}));
	}

	// 3. Tag attributes: inside <cftag ...>
	const openTagAttrRegex = /<([a-zA-Z0-9_]+)\s+([^>]*)$/;
	const tagAttrMatch = openTagAttrRegex.exec(textBefore);
	if (tagAttrMatch) {
		const tagName = tagAttrMatch[1].toLowerCase();
		const attributes = TAG_ATTRIBUTES[tagName];
		if (attributes && attributes.length > 0) {
			const existingText = tagAttrMatch[2];
			return attributes
				.filter(attr => !new RegExp(`\\b${attr}\\s*=`, 'i').test(existingText))
				.map(attr => ({
					label: attr,
					kind: CompletionItemKind.Field,
					detail: `Attribute: ${tagName} ${attr}`,
					documentation: `Attribute for <${tagName}> tag.`,
					insertText: `${attr}="$1"`,
					insertTextFormat: InsertTextFormat.Snippet
				}));
		}
	}

	// 4. ColdBox event. methods: typing "event."
	const eventMethodRegex = /\bevent\.\s*([a-zA-Z0-9_]*)$/i;
	if (eventMethodRegex.test(textBefore)) {
		return COLDBOX_EVENT_METHODS;
	}

	// 5. Open tag suggestions: user typed < or <cf...
	const tagStartRegex = /<([a-zA-Z0-9_-]*)$/;
	const tagStartMatch = tagStartRegex.exec(textBefore);
	if (tagStartMatch) {
		return CFML_TAGS.map(tag => ({
			label: tag.name,
			kind: CompletionItemKind.Keyword,
			detail: tag.detail,
			documentation: tag.documentation,
			insertText: tag.name,
			insertTextFormat: InsertTextFormat.PlainText
		}));
	}

	// 6. Default general context: CFML tags + ColdBox intelligence
	const defaultCompletions: CompletionItem[] = [
		...CFML_TAGS.map(tag => ({
			label: tag.name,
			kind: CompletionItemKind.Keyword,
			detail: tag.detail,
			documentation: tag.documentation,
			insertText: tag.name,
			insertTextFormat: InsertTextFormat.PlainText
		})),
		...COLDBOX_GLOBAL_ITEMS
	];

	return defaultCompletions;
}
