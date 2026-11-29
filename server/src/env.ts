import * as fs from 'fs';
import * as path from 'path';
import * as dotenv from 'dotenv';
import { fileURLToPath } from 'url';

/**
 * Manages loading and caching of environment variables from .env files
 * across all workspace folders.
 * 
 * SECURITY: Values from .env files are never retained, logged, or exposed in completions.
 * Only variable keys/names are stored.
 */
export class EnvManager {
	private workspaceFolders: string[] = [];
	private variableNames: Set<string> = new Set();

	public setWorkspaceFolders(folders: string[]): void {
		this.workspaceFolders = folders;
		this.reload();
	}

	public setWorkspaceFolderUris(uris: string[]): void {
		const paths: string[] = [];
		for (const uri of uris) {
			try {
				if (uri.startsWith('file://')) {
					paths.push(fileURLToPath(uri));
				} else if (path.isAbsolute(uri)) {
					paths.push(uri);
				}
			} catch {
				// Ignore malformed URI
			}
		}
		this.setWorkspaceFolders(paths);
	}

	public addWorkspaceFolderUri(uri: string): void {
		try {
			const folderPath = uri.startsWith('file://') ? fileURLToPath(uri) : uri;
			if (!this.workspaceFolders.includes(folderPath)) {
				this.workspaceFolders.push(folderPath);
				this.reload();
			}
		} catch {
			// Ignore invalid URI
		}
	}

	public removeWorkspaceFolderUri(uri: string): void {
		try {
			const folderPath = uri.startsWith('file://') ? fileURLToPath(uri) : uri;
			this.workspaceFolders = this.workspaceFolders.filter(f => f !== folderPath);
			this.reload();
		} catch {
			// Ignore invalid URI
		}
	}

	public reload(): void {
		const loadedKeys = new Set<string>();

		for (const folder of this.workspaceFolders) {
			const envPath = path.join(folder, '.env');
			if (fs.existsSync(envPath)) {
				try {
					const content = fs.readFileSync(envPath, 'utf8');
					const parsed = dotenv.parse(content);
					for (const key of Object.keys(parsed)) {
						const trimmed = key.trim();
						if (trimmed) {
							loadedKeys.add(trimmed);
						}
					}
				} catch {
					// Gracefully ignore parse error without crashing
				}
			}
		}

		this.variableNames = loadedKeys;
	}

	public parseAndMergeContent(content: string): void {
		try {
			const parsed = dotenv.parse(content);
			for (const key of Object.keys(parsed)) {
				const trimmed = key.trim();
				if (trimmed) {
					this.variableNames.add(trimmed);
				}
			}
		} catch {
			// Ignore invalid syntax
		}
	}

	public getVariableNames(): string[] {
		return Array.from(this.variableNames).sort();
	}
}
