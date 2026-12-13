import { pki } from 'node-forge';
import workerScript from 'node-forge/dist/prime.worker.min?url';

export { generateKeyPair };

export const keySizes = [2048, 3072, 4096];

function generateRawPairs({ bits = 2048 }) {
  return new Promise<pki.rsa.KeyPair>((resolve, reject) =>
    pki.rsa.generateKeyPair({ bits, workerScript }, (err, keyPair) => {
      if (err) {
        reject(err);
        return;
      }

      resolve(keyPair);
    }),
  );
}

async function generateKeyPair(config: { bits?: number } = {}) {
  const bits = config.bits ?? 2048;
  if (!keySizes.includes(bits)) {
    throw new RangeError('Unsupported RSA key size');
  }
  const { privateKey, publicKey } = await generateRawPairs({ bits });

  return {
    publicKeyPem: pki.publicKeyToPem(publicKey),
    publicKeyPkcs1: pki.publicKeyToRSAPublicKeyPem(publicKey),
    privateKeyPem: pki.privateKeyToPem(privateKey),
    privateKeyPkcs8: pki.privateKeyInfoToPem(pki.wrapRsaPrivateKey(pki.privateKeyToAsn1(privateKey))),
  };
}
