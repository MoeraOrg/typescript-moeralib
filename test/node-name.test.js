const assert = require("node:assert/strict");
const {test} = require("node:test");

const {NAME_MAX_LENGTH, NAME_WITH_GENERATION_MAX_LENGTH, isNodeNameLengthValid} = require("moeralib/naming");

test("checks both the base name and the full name including the generation", () => {
    const name = "a".repeat(NAME_MAX_LENGTH);
    const fullName = name + "_" + "1".repeat(NAME_WITH_GENERATION_MAX_LENGTH - name.length - 1);

    assert.equal(isNodeNameLengthValid(""), true);
    assert.equal(isNodeNameLengthValid(name), true);
    assert.equal(isNodeNameLengthValid(name + "a"), false);
    assert.equal(isNodeNameLengthValid(name + "a_0"), false);
    assert.equal(isNodeNameLengthValid(fullName), true);
    assert.equal(isNodeNameLengthValid(fullName + "1"), false);
    assert.equal(isNodeNameLengthValid(name + "_1_2"), true);
});

test("counts UTF-16 code units", () => {
    const name = "😀".repeat(63) + "a";

    assert.equal(isNodeNameLengthValid(name), true);
    assert.equal(isNodeNameLengthValid(name + "a"), false);
    assert.equal(isNodeNameLengthValid(name + "_1234567"), true);
    assert.equal(isNodeNameLengthValid(name + "_123456😀"), false);
    assert.equal(isNodeNameLengthValid("😀".repeat(63) + "\ud800"), true);
});
