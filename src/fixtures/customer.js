// Single source of truth for the demo customer used by the mock backend.
// Routes look values up from here; no route file should contain a literal
// credential or token.
//
// Values are pinned by the project brief v1.3 §5.1/§3: username/password are
// the login credentials; customerId/firstName/token are echoed back by
// POST /api/login. lastName/phoneNumber/authProvider are carried here too
// since they describe the same single demo customer record, even though the
// login endpoint itself only reads username/password/customerId/firstName/
// token.
module.exports = {
  username: 'bankuser.one@acmebank.com',
  password: 'Password123',
  customerId: 'cust-1002',
  firstName: 'Bankuser',
  lastName: 'One',
  phoneNumber: '+1-647-555-0198',
  authProvider: 'Okta',
  token: 'mock-token-cust-1002',
};
