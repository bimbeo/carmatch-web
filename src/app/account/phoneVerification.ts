// Use the isolated verifier only. A phone_change may issue a second session,
// even though all subsequent CRM calls use the original Google session.
export async function verifyPhoneChange(
  verifier: Pick<InstanceType<typeof import('@supabase/supabase-js').AuthClient>, 'verifyOtp' | 'signOut'>,
  phone: string,
  token: string,
) {
  const { data, error } = await verifier.verifyOtp({ phone, token, type: 'phone_change' })
  if (data.session) {
    const closed = await verifier.signOut({ scope: 'local' })
    if (closed.error) throw closed.error
  }
  return { user: data.user, error }
}
