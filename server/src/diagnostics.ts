import {
	Diagnostic,
	DiagnosticSeverity
} from 'vscode-languageserver/node';
import { TextDocument } from 'vscode-languageserver-textdocument';

export interface DiagnosticSettings {
	maxNumberOfProblems?: number;
}

interface IgnoredRange {
	start: number;
	end: number;
}

/**
 * Validates a CFML TextDocument and produces diagnostics for security vulnerabilities
 * such as SQL injection in <cfquery> tags.
 */
export function computeDiagnostics(document: TextDocument, settings?: DiagnosticSettings): Diagnostic[] {
	const text = document.getText();
	const maxProblems = (settings && typeof settings.maxNumberOfProblems === 'number' && settings.maxNumberOfProblems > 0)
		? settings.maxNumberOfProblems
		: 100;

	const diagnostics: Diagnostic[] = [];

	// Match all <cfquery ...> ... </cfquery> blocks (case-insensitive)
	const cfQueryRegex = /<cfquery\b[^>]*>([\s\S]*?)<\/cfquery>/gi;
	let queryMatch: RegExpExecArray | null;

	while ((queryMatch = cfQueryRegex.exec(text)) !== null) {
		if (diagnostics.length >= maxProblems) {
			break;
		}

		const fullMatch = queryMatch[0];
		const queryContent = queryMatch[1];
		// Absolute index where queryContent begins inside text
		const queryContentStartOffset = queryMatch.index + fullMatch.indexOf(queryContent);

		// Identify ignored ranges within queryContent:
		// 1. <cfqueryparam ...> tags (parameterized values are safe)
		// 2. CFML comments <!--- ... --->
		// 3. SQL block comments /* ... */
		// 4. SQL line comments -- ...
		const ignoredRanges: IgnoredRange[] = [];

		// 1. <cfqueryparam\b[^>]*> (parameterized queries are safe)
		const queryParamRegex = /<cfqueryparam\b[^>]*>/gi;
		let qpMatch: RegExpExecArray | null;
		while ((qpMatch = queryParamRegex.exec(queryContent)) !== null) {
			ignoredRanges.push({
				start: qpMatch.index,
				end: qpMatch.index + qpMatch[0].length
			});
		}

		// 2. CFML comments <!--- ... --->
		const cfmlCommentRegex = /<!---(?:[\s\S]*?)--->/g;
		let cfcMatch: RegExpExecArray | null;
		while ((cfcMatch = cfmlCommentRegex.exec(queryContent)) !== null) {
			ignoredRanges.push({
				start: cfcMatch.index,
				end: cfcMatch.index + cfcMatch[0].length
			});
		}

		// 3. SQL block comments /* ... */
		const blockCommentRegex = /\/\*[\s\S]*?\*\//g;
		let bcMatch: RegExpExecArray | null;
		while ((bcMatch = blockCommentRegex.exec(queryContent)) !== null) {
			ignoredRanges.push({
				start: bcMatch.index,
				end: bcMatch.index + bcMatch[0].length
			});
		}

		// 4. SQL line comments -- ...
		const lineCommentRegex = /--[^\r\n]*/g;
		let lcMatch: RegExpExecArray | null;
		while ((lcMatch = lineCommentRegex.exec(queryContent)) !== null) {
			ignoredRanges.push({
				start: lcMatch.index,
				end: lcMatch.index + lcMatch[0].length
			});
		}

		// Search for unparameterized risky variable interpolation:
		// Catches #url.var#, #form.var#, #rc.var#, #prc.var#, #cgi.var#, #cookie.var#
		const riskyVarRegex = /#\s*(?:url|form|rc|prc|cgi|cookie)\.[a-zA-Z0-9_.]+\s*#/gi;
		let varMatch: RegExpExecArray | null;

		while ((varMatch = riskyVarRegex.exec(queryContent)) !== null) {
			if (diagnostics.length >= maxProblems) {
				break;
			}

			const varStartInContent = varMatch.index;
			const varEndInContent = varStartInContent + varMatch[0].length;

			// Check if this occurrence falls inside an ignored range (comment or cfqueryparam)
			const isIgnored = ignoredRanges.some(
				r => varStartInContent >= r.start && varEndInContent <= r.end
			);

			if (!isIgnored) {
				const absoluteStart = queryContentStartOffset + varStartInContent;
				const absoluteEnd = queryContentStartOffset + varEndInContent;

				diagnostics.push({
					severity: DiagnosticSeverity.Warning,
					range: {
						start: document.positionAt(absoluteStart),
						end: document.positionAt(absoluteEnd)
					},
					message: `Potential SQL Injection: Use <cfqueryparam value="${varMatch[0]}"> instead of raw variable.`,
					source: 'cfml-pro'
				});
			}
		}
	}

	return diagnostics;
}
