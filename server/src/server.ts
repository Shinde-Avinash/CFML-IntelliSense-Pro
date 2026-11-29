import {
	createConnection,
	TextDocuments,
	Diagnostic,
	ProposedFeatures,
	InitializeParams,
	DidChangeConfigurationNotification,
	CompletionItem,
	TextDocumentPositionParams,
	TextDocumentSyncKind,
	InitializeResult
} from 'vscode-languageserver/node';

import { TextDocument } from 'vscode-languageserver-textdocument';
import { computeDiagnostics, DiagnosticSettings } from './diagnostics';
import { computeCompletions } from './completions';
import { EnvManager } from './env';

// Create a connection for the server, using Node's IPC as a transport.
const connection = createConnection(ProposedFeatures.all);

// Create a simple text document manager.
const documents: TextDocuments<TextDocument> = new TextDocuments(TextDocument);

// Environment manager for .env variables
const envManager = new EnvManager();

let hasConfigurationCapability = false;
let hasWorkspaceFolderCapability = false;

connection.onInitialize((params: InitializeParams) => {
	const capabilities = params.capabilities;

	hasConfigurationCapability = !!(
		capabilities.workspace && !!capabilities.workspace.configuration
	);
	hasWorkspaceFolderCapability = !!(
		capabilities.workspace && !!capabilities.workspace.workspaceFolders
	);

	// Load workspace roots from initialize parameters
	if (params.workspaceFolders && params.workspaceFolders.length > 0) {
		envManager.setWorkspaceFolderUris(params.workspaceFolders.map(f => f.uri));
	} else if (params.rootUri) {
		envManager.setWorkspaceFolderUris([params.rootUri]);
	}

	const result: InitializeResult = {
		capabilities: {
			textDocumentSync: TextDocumentSyncKind.Incremental,
			completionProvider: {
				resolveProvider: true,
				triggerCharacters: ['<', '/', '.', '"', "'", ' ']
			}
		}
	};

	if (hasWorkspaceFolderCapability) {
		result.capabilities.workspace = {
			workspaceFolders: {
				supported: true
			}
		};
	}

	return result;
});

connection.onInitialized(async () => {
	if (hasConfigurationCapability) {
		// Register for all configuration changes.
		connection.client.register(DidChangeConfigurationNotification.type, undefined);
	}

	if (hasWorkspaceFolderCapability) {
		connection.workspace.onDidChangeWorkspaceFolders(async event => {
			for (const added of event.added) {
				envManager.addWorkspaceFolderUri(added.uri);
			}
			for (const removed of event.removed) {
				envManager.removeWorkspaceFolderUri(removed.uri);
			}
		});

		// Fetch workspace folders if not already populated
		const folders = await connection.workspace.getWorkspaceFolders();
		if (folders && folders.length > 0) {
			envManager.setWorkspaceFolderUris(folders.map(f => f.uri));
		}
	} else {
		envManager.reload();
	}
});

const defaultSettings: DiagnosticSettings = { maxNumberOfProblems: 100 };
let globalSettings: DiagnosticSettings = defaultSettings;

// Cache document settings
const documentSettings: Map<string, Thenable<DiagnosticSettings>> = new Map();

connection.onDidChangeConfiguration(change => {
	if (hasConfigurationCapability) {
		documentSettings.clear();
	} else {
		globalSettings = <DiagnosticSettings>(
			(change.settings.cfml || defaultSettings)
		);
	}

	// Revalidate all open text documents
	documents.all().forEach(validateTextDocument);
});

function getDocumentSettings(resource: string): Thenable<DiagnosticSettings> {
	if (!hasConfigurationCapability) {
		return Promise.resolve(globalSettings);
	}
	let result = documentSettings.get(resource);
	if (!result) {
		result = connection.workspace.getConfiguration({
			scopeUri: resource,
			section: 'cfml'
		});
		documentSettings.set(resource, result);
	}
	return result;
}

documents.onDidClose(e => {
	documentSettings.delete(e.document.uri);
});

documents.onDidChangeContent(change => {
	validateTextDocument(change.document);

	// If a .env file was modified directly in the editor, parse its content
	if (change.document.uri.endsWith('.env')) {
		envManager.parseAndMergeContent(change.document.getText());
	}
});

async function validateTextDocument(textDocument: TextDocument): Promise<void> {
	const settings = await getDocumentSettings(textDocument.uri);
	const diagnostics: Diagnostic[] = computeDiagnostics(textDocument, settings);
	connection.sendDiagnostics({ uri: textDocument.uri, diagnostics });
}

// Watch for external file changes (e.g. .env modified externally)
connection.onDidChangeWatchedFiles(_change => {
	envManager.reload();
});

// Autocomplete handler
connection.onCompletion(
	async (textDocumentPosition: TextDocumentPositionParams): Promise<CompletionItem[]> => {
		const doc = documents.get(textDocumentPosition.textDocument.uri);
		if (!doc) {
			return [];
		}

		const text = doc.getText();
		const offset = doc.offsetAt(textDocumentPosition.position);
		const textBefore = text.substring(0, offset);

		const envVars = envManager.getVariableNames();
		return computeCompletions(textBefore, envVars);
	}
);

connection.onCompletionResolve((item: CompletionItem): CompletionItem => {
	return item;
});

// Document manager listening
documents.listen(connection);

// Connection listening
connection.listen();
