import { expect } from 'chai';

describe('Server Basic Test', () => {
    it('should pass a basic truthy test', () => {
        expect(true).to.be.true;
    });

    it('should be able to perform basic arithmetic', () => {
        expect(1 + 1).to.equal(2);
    });
});
