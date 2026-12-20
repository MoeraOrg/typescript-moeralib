const assert = require("node:assert/strict");
const {test} = require("node:test");

test("moeralib/naming/fingerprints exports createPutCallFingerprint0 with all call fields", () => {
    const {createPutCallFingerprint0} = require("moeralib/naming/fingerprints");

    const fingerprint = createPutCallFingerprint0(
        "alice", 1, Buffer.from([1, 2]), "https://example.org", Buffer.from([3]), 123, Buffer.from([4, 5])
    );

    // Reference bytes from python-moeralib's create_put_call_fingerprint0.
    assert.deepEqual(fingerprint, Buffer.from(
        "0005616c696365010201021368747470733a2f2f6578616d706c652e6f726701037b020405", "hex"
    ));
});
