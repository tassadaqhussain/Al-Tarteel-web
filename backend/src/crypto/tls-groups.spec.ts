/**
 * Handshakes against a local TLS server using the group list shipped to nginx:
 * hybrid clients negotiate X25519MLKEM768, classical clients still connect.
 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import * as tls from 'node:tls';

const [major, minor] = process.versions.openssl.split('.').map(Number);
const hybridCapable = major > 3 || (major === 3 && minor >= 5);

(hybridCapable ? describe : describe.skip)('nginx TLS group list', () => {
  const groups = /ssl_ecdh_curve\s+([^;]+);/.exec(readFileSync(join(__dirname, '../../../deploy/nginx/pqc-tls.conf'), 'utf8'))![1];
  let dir: string;
  let pem: { key: Buffer; cert: Buffer };

  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), 'qp-tls-'));
    execFileSync('openssl', ['req', '-x509', '-newkey', 'ec', '-pkeyopt', 'ec_paramgen_curve:prime256v1', '-nodes', '-days', '1',
      '-subj', '/CN=localhost', '-keyout', join(dir, 'key.pem'), '-out', join(dir, 'cert.pem')], { stdio: 'ignore' });
    pem = { key: readFileSync(join(dir, 'key.pem')), cert: readFileSync(join(dir, 'cert.pem')) };
  });
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  async function handshake(serverGroups: string, clientGroups?: string) {
    const server = tls.createServer({ ...pem, ecdhCurve: serverGroups }, (socket) => socket.end());
    server.on('tlsClientError', () => {});
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    const { port } = server.address() as { port: number };
    try {
      return await new Promise<{ protocol: string | null; classicalGroup?: string }>((resolve, reject) => {
        const socket = tls.connect({ host: '127.0.0.1', port, rejectUnauthorized: false, ecdhCurve: clientGroups }, () => {
          // OpenSSL reports no ephemeral key info for the hybrid KEM group.
          const info = socket.getEphemeralKeyInfo() as { name?: string };
          resolve({ protocol: socket.getProtocol(), classicalGroup: info?.name });
          socket.destroy();
        });
        socket.on('error', reject);
      });
    } finally {
      server.close();
    }
  }

  it('negotiates hybrid with a client that only offers it', async () => {
    await expect(handshake(groups, 'X25519MLKEM768')).resolves.toEqual({ protocol: 'TLSv1.3', classicalGroup: undefined });
  });

  it('prefers hybrid with default Node client settings', async () => {
    await expect(handshake(groups)).resolves.toEqual({ protocol: 'TLSv1.3', classicalGroup: undefined });
  });

  it.each(['X25519', 'prime256v1', 'secp384r1'])('falls back to %s for classical clients', async (curve) => {
    const result = await handshake(groups, curve);
    expect(result.protocol).toBe('TLSv1.3');
    expect(result.classicalGroup).toBeDefined();
  });

  it('control: a classical-only server refuses a hybrid-only client', async () => {
    await expect(handshake('X25519', 'X25519MLKEM768')).rejects.toThrow();
  });
});
