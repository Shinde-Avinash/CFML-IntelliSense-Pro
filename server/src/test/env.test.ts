import { expect } from 'chai';
import { EnvManager } from '../env';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';

describe('.env Manager & Security Tests', () => {
	let tempDir: string;

	beforeEach(() => {
		tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cfml-test-env-'));
	});

	afterEach(() => {
		if (fs.existsSync(tempDir)) {
			fs.rmSync(tempDir, { recursive: true, force: true });
		}
	});

	it('should load environment variable names from .env file', () => {
		const envPath = path.join(tempDir, '.env');
		fs.writeFileSync(envPath, 'DB_HOST=localhost\nDB_USER=root\nAPI_KEY=secret_key_123\n');

		const manager = new EnvManager();
		manager.setWorkspaceFolders([tempDir]);

		const vars = manager.getVariableNames();
		expect(vars).to.include('DB_HOST');
		expect(vars).to.include('DB_USER');
		expect(vars).to.include('API_KEY');
		expect(vars).to.have.lengthOf(3);
	});

	it('should not leak variable values into variable name list', () => {
		const envPath = path.join(tempDir, '.env');
		fs.writeFileSync(envPath, 'PASSWORD=ultra_secret_value\nTOKEN=token_abc_xyz\n');

		const manager = new EnvManager();
		manager.setWorkspaceFolders([tempDir]);

		const vars = manager.getVariableNames();
		expect(vars).to.not.include('ultra_secret_value');
		expect(vars).to.not.include('token_abc_xyz');
		expect(vars).to.include('PASSWORD');
		expect(vars).to.include('TOKEN');
	});

	it('should handle missing .env files gracefully without crashing', () => {
		const manager = new EnvManager();
		expect(() => {
			manager.setWorkspaceFolders([tempDir]);
		}).to.not.throw();

		expect(manager.getVariableNames()).to.deep.equal([]);
	});

	it('should handle malformed .env entries gracefully', () => {
		const envPath = path.join(tempDir, '.env');
		fs.writeFileSync(envPath, 'VALID_VAR=hello\nMALFORMED LINE WITHOUT EQUALS\nANOTHER_VAR=world\n');

		const manager = new EnvManager();
		expect(() => {
			manager.setWorkspaceFolders([tempDir]);
		}).to.not.throw();

		const vars = manager.getVariableNames();
		expect(vars).to.include('VALID_VAR');
		expect(vars).to.include('ANOTHER_VAR');
	});

	it('should merge variables across multiple workspace folders', () => {
		const folder2 = fs.mkdtempSync(path.join(os.tmpdir(), 'cfml-test-env2-'));
		try {
			fs.writeFileSync(path.join(tempDir, '.env'), 'PROJECT_A=1\nSHARED_VAR=from_a\n');
			fs.writeFileSync(path.join(folder2, '.env'), 'PROJECT_B=2\nSHARED_VAR=from_b\n');

			const manager = new EnvManager();
			manager.setWorkspaceFolders([tempDir, folder2]);

			const vars = manager.getVariableNames();
			expect(vars).to.include('PROJECT_A');
			expect(vars).to.include('PROJECT_B');
			expect(vars).to.include('SHARED_VAR');
			expect(vars).to.have.lengthOf(3);
		} finally {
			fs.rmSync(folder2, { recursive: true, force: true });
		}
	});
});
