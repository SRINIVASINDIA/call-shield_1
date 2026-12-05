import test from 'node:test';
import assert from 'node:assert/strict';
import { checkRules, maskDigits, worse } from './rules.js';
import { SAMPLES } from './samples.js';

test('digital arrest sample is RED', () => assert.equal(checkRules(SAMPLES.scam).verdict, 'red'));
test('genuine delivery call is GREEN', () => assert.equal(checkRules(SAMPLES.genuine).verdict, 'green'));
test('bank KYC call is AMBER', () => assert.equal(checkRules(SAMPLES.unsure).verdict, 'amber'));
test('a warning not to share an OTP is not a request', () => assert.equal(checkRules('Never share your OTP with anyone. This is your bank.').verdict, 'green'));
test('asking for an OTP counts', () => assert.equal(checkRules('Please tell me the OTP you just received.').verdict, 'amber'));
test('secrecy plus a safe account is RED', () => assert.equal(checkRules('Do not tell anyone. Send money to the safe account.').verdict, 'red'));
test('long numbers are masked', () => assert.equal(maskDigits('OTP 123456 card 4111111111111111'), 'OTP #### card ####'));
test('worse picks the more severe verdict', () => assert.equal(worse('amber', 'red'), 'red'));
