import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const { action, key, encrypted } = body;

    // Simple XOR-based obfuscation with a salt (not true encryption, but keeps keys out of plain DB text)
    const SALT = 'NX9#kL2@mP5$qR8!';
    
    const xorString = (str: string, salt: string): string => {
      let result = '';
      for (let i = 0; i < str.length; i++) {
        result += String.fromCharCode(str.charCodeAt(i) ^ salt.charCodeAt(i % salt.length));
      }
      return result;
    };

    const toBase64 = (str: string): string => btoa(unescape(encodeURIComponent(str)));
    const fromBase64 = (str: string): string => decodeURIComponent(escape(atob(str)));

    if (action === 'encrypt' && key) {
      const encrypted_key = toBase64(xorString(key, SALT));
      return Response.json({ encrypted_key });
    }

    if (action === 'decrypt' && encrypted) {
      const decrypted_key = xorString(fromBase64(encrypted), SALT);
      return Response.json({ decrypted_key });
    }

    return Response.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});
