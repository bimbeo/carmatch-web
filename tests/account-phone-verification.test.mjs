import test from 'node:test';
import assert from 'node:assert/strict';

test('phone verification closes only its temporary session and returns no tokens', async () => {
  const { verifyPhoneChange } = await import('../src/app/account/phoneVerification.ts');
  const user = { id: 'test' };
  const calls = [];
  const verifier = {
    async verifyOtp(input) {
      calls.push(input);
      return { data: { user, session: {} }, error: null };
    },
    async signOut(options) {
      calls.push(options);
      return { error: null };
    },
  };
  assert.deepEqual(await verifyPhoneChange(verifier, 'test-phone', 'test-code'), { user, error: null });
  assert.deepEqual(calls, [{ phone: 'test-phone', token: 'test-code', type: 'phone_change' }, { scope: 'local' }]);
  verifier.signOut = async () => ({ error: new Error('offline') });
  await assert.rejects(verifyPhoneChange(verifier, 'test-phone', 'test-code'), /offline/);
});

test('wrong phone code returns the Auth error without signing out Google', async () => {
  const { verifyPhoneChange } = await import('../src/app/account/phoneVerification.ts');
  const error = { status: 429 };
  const verifier = {
    async verifyOtp() { return { data: { user: null, session: null }, error }; },
    async signOut() { assert.fail('no session to close'); },
  };
  assert.deepEqual(await verifyPhoneChange(verifier, 'test-phone', 'invalid'), { user: null, error });
});
