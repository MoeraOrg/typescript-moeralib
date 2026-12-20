import { FingerprintSchema } from "../crypto/fingerprint";
import { fingerprintBytes } from "../crypto/crypto";

const PUT_CALL_FINGERPRINT0_SCHEMA: FingerprintSchema = [
    ["version", "number"],
    ["name", "string"],
    ["generation", "number"],
    ["updatingKey", "bytes"],
    ["nodeUri", "string"],
    ["signingKey", "bytes"],
    ["validFrom", "number"],
    ["previousDigest", "bytes"],
];

export function createPutCallFingerprint0(
    name: string, generation: number, updatingKey: Buffer, nodeUri: string, signingKey: Buffer, validFrom: number,
    previousDigest: Buffer | null
): Buffer {
    return fingerprintBytes(
        {"version": 0, name, generation, updatingKey, nodeUri, signingKey, validFrom, previousDigest},
        PUT_CALL_FINGERPRINT0_SCHEMA
    );
}
