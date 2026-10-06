const fs = require('fs');
const { ClientSecretCredential } = require('@azure/identity');

const envPath = './.env';
const env = {};
for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
  if (!line || line.startsWith('#')) continue;
  const idx = line.indexOf('=');
  if (idx < 0) continue;
  const key = line.slice(0, idx).trim();
  const value = line.slice(idx + 1).trim().replace(/^\"|\"$/g, '');
  env[key] = value;
}

(async () => {
  const tenantId = env.MICROSOFT_TENANT_ID;
  const clientId = env.MICROSOFT_CLIENT_ID;
  const clientSecret = env.MICROSOFT_CLIENT_SECRET;
  const mailbox = env.MICROSOFT_MAILBOX;

  if (!tenantId || !clientId || !clientSecret || !mailbox) {
    console.log('CONFIG_MISSING');
    process.exit(1);
  }

  const credential = new ClientSecretCredential(tenantId, clientId, clientSecret);
  const token = await credential.getToken('https://graph.microsoft.com/.default');
  console.log('TOKEN_OK');

  const res = await fetch(`https://graph.microsoft.com/v1.0/users/${encodeURIComponent(mailbox)}/messages?$select=id,subject,receivedDateTime&$top=5`, {
    headers: {
      Authorization: `Bearer ${token.token}`,
      Accept: 'application/json',
    },
  });

  console.log('HTTP_STATUS', res.status, res.statusText);
  const text = await res.text();
  console.log(text.slice(0, 800));
})().catch((error) => {
  console.error('GRAPH_ERROR');
  console.error(error.message || String(error));
  process.exit(1);
});
