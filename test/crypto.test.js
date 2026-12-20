const assert = require("node:assert/strict");
const {createPublicKey} = require("node:crypto");
const {test} = require("node:test");
const {validateMnemonic} = require("@scure/bip39");
const {wordlist} = require("@scure/bip39/wordlists/english.js");

const {
    generateKey, generateMnemonicKey, mnemonicToPrivateKey, rawPrivateKey, rawToPrivateKey,
    signFingerprint, verifyFingerprintSignature
} = require("moeralib/crypto");

test("generateMnemonicKey returns a 24-word English mnemonic and a secp256k1 private key", async () => {
    const [mnemonic, privateKey] = await generateMnemonicKey();

    assert.equal(mnemonic.split(" ").length, 24);
    assert.ok(validateMnemonic(mnemonic, wordlist));
    assert.equal(privateKey.type, "private");
    assert.equal(privateKey.asymmetricKeyDetails.namedCurve, "secp256k1");
});

test("mnemonicToPrivateKey restores the same key as python-moeralib", async () => {
    const mnemonic = "abandon ".repeat(23) + "art";
    const privateKey = await mnemonicToPrivateKey(mnemonic);

    assert.equal(rawPrivateKey(privateKey).toString("hex"),
        "b9d7045e4fad745543f4046dd56cbaae220c473c162106e921f54c293f3264a2");
});

test("a restored key signs fingerprints for the original public key", async () => {
    const [mnemonic, privateKey] = await generateMnemonicKey();
    const restored = await mnemonicToPrivateKey(mnemonic);
    const fingerprint = Buffer.from("Moera");

    assert.deepEqual(rawPrivateKey(restored), rawPrivateKey(privateKey));
    const signature = signFingerprint(fingerprint, restored);
    assert.ok(verifyFingerprintSignature(fingerprint, signature, createPublicKey(privateKey)));
});

test("rawToPrivateKey restores the public component of a private key", async () => {
    const {privateKey, publicKey} = await generateKey();
    const restored = rawToPrivateKey(rawPrivateKey(privateKey));

    assert.ok(createPublicKey(restored).equals(publicKey));
});
